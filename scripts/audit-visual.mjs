import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const PORT = Number(process.env.AUDIT_PORT ?? 4185);
const BASE_URL = process.env.AUDIT_BASE_URL ?? `http://127.0.0.1:${PORT}`;
const CDP_PORT = Number(process.env.AUDIT_CDP_PORT ?? 9235);
const REPO_DIR = process.cwd();

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    join(
      homedir(),
      ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    ),
    join(
      homedir(),
      ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell",
    ),
  ].filter(Boolean);
  for (const bin of candidates) {
    if (existsSync(bin)) return bin;
  }
  throw new Error(
    `No Chromium binary found. Checked: ${candidates.join(", ")}`,
  );
}

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async close() {
    this.ws.close();
  }
}

async function evalJs(cdp, expression) {
  const result = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(`JS error: ${result.exceptionDetails.text}`);
  }
  return result.result?.value;
}

async function navigate(cdp, url) {
  await cdp.send("Page.navigate", { url });
  for (let i = 0; i < 60; i += 1) {
    const state = await evalJs(cdp, "document.readyState").catch(() => "");
    if (state === "complete") break;
    await new Promise((r) => setTimeout(r, 80));
  }
  await new Promise((r) => setTimeout(r, 150));
}

const ROUTES = [
  "/id?intro=1",
  "/id/learn",
  "/id/learn/perkenalan-harian",
  "/id/review",
  "/id/exams",
  "/id/exams/jlpt-n5-mini",
  "/id/wrong-answers",
  "/id/progress",
  "/id/n5",
  "/id/kana",
  "/id/kanji",
  "/id/vocab",
  "/id/bunpou",
  "/id/dokkai",
  "/id/dokkai/asa-seikatsu",
  "/id/choukai",
  "/id/licenses",
];

const AUDIT_FN = `(() => {
  function parseRgba(str) {
    if (!str) return null;
    const m = str.match(/rgba?\\((\\d+(?:\\.\\d+)?),\\s*(\\d+(?:\\.\\d+)?),\\s*(\\d+(?:\\.\\d+)?)(?:,\\s*(\\d+(?:\\.\\d+)?))?\\)/);
    if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
    return null;
  }
  function blend(fg, bg) {
    const a = fg.a;
    return {
      r: Math.round(fg.r * a + bg.r * (1 - a)),
      g: Math.round(fg.g * a + bg.g * (1 - a)),
      b: Math.round(fg.b * a + bg.b * (1 - a)),
      a: 1,
    };
  }
  function lum({ r, g, b }) {
    const toLin = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }
  function contrast(c1, c2) {
    const l1 = lum(c1);
    const l2 = lum(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function isDarkMode() {
    return document.documentElement.classList.contains('dark');
  }
  function effectiveBg(el) {
    let cur = el;
    const layers = [];
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      const bg = parseRgba(cs.backgroundColor);
      if (bg && bg.a > 0) {
        layers.push(bg);
        if (bg.a >= 0.999) break;
      }
      cur = cur.parentElement;
    }
    let base = isDarkMode()
      ? { r: 16, g: 20, b: 25, a: 1 }
      : { r: 247, g: 245, b: 240, a: 1 };
    for (let i = layers.length - 1; i >= 0; i -= 1) {
      base = blend(layers[i], base);
    }
    return base;
  }
  function hasVisibleBorder(el) {
    const cs = getComputedStyle(el);
    const widths = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(parseFloat);
    if (!widths.every(w => w >= 0.5)) return false;
    const col = parseRgba(cs.borderTopColor);
    if (!col || col.a <= 0.05) return false;
    return cs.borderTopStyle !== 'none';
  }
  function hasVisibleBoxShadow(shadowStr) {
    if (!shadowStr || shadowStr === 'none') return false;
    const parts = shadowStr.split(/,(?![^(]*\\))/);
    return parts.some((part) => {
      const trimmed = part.trim();
      if (!trimmed || trimmed === 'none') return false;
      const rgbaMatch = trimmed.match(/rgba\\([^)]*,\\s*([0-9.]+)\\)/);
      if (rgbaMatch && parseFloat(rgbaMatch[1]) === 0) return false;
      if (trimmed.includes('0px 0px 0px 0px')) return false;
      return true;
    });
  }
  function isVisible(el) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    return true;
  }

  const main = document.querySelector('main') || document.body;
  const lowContrast = [];
  const bigRadius = [];
  const shadows = [];
  const nestedBorders = [];

  for (const el of main.querySelectorAll('*')) {
    if (!isVisible(el)) continue;
    const cs = getComputedStyle(el);
    const text = Array.from(el.childNodes)
      .filter(n => n.nodeType === 3 && n.textContent.trim().length > 0)
      .map(n => n.textContent.trim())
      .join(' ');

    if (text && !el.closest('button:disabled, [aria-disabled="true"]')) {
      const fg = parseRgba(cs.color);
      if (fg && fg.a > 0) {
        const bg = effectiveBg(el);
        const effFg = fg.a < 1 ? blend(fg, bg) : fg;
        const ratio = contrast(effFg, bg);
        const fs = parseFloat(cs.fontSize);
        const fw = parseInt(cs.fontWeight, 10) || 400;
        const isLarge = fs >= 24 || (fs >= 18.66 && fw >= 700);
        const threshold = isLarge ? 3.0 : 4.5;
        if (ratio < threshold) {
          lowContrast.push({
            text: text.slice(0, 40),
            ratio: Number(ratio.toFixed(2)),
            fs,
            fg: cs.color,
            bg: 'rgb(' + bg.r + ',' + bg.g + ',' + bg.b + ')',
            cls: String(el.className || '').slice(0, 70),
          });
        }
      }
    }

    const r = el.getBoundingClientRect();
    const br = parseFloat(cs.borderTopLeftRadius) || 0;
    const isCircleOrPill = typeof el.className === 'string' && el.className.includes('rounded-full');
    if (br >= 20 && !isCircleOrPill && r.width > 80 && r.height > 40) {
      bigRadius.push({ tag: el.tagName, br, w: Math.round(r.width), h: Math.round(r.height), cls: String(el.className).slice(0, 60) });
    }

    if (!el.closest('[role="dialog"], [role="listbox"]') && hasVisibleBoxShadow(cs.boxShadow)) {
      shadows.push({ tag: el.tagName, shadow: cs.boxShadow.slice(0, 60), cls: String(el.className || '').slice(0, 60) });
    }

    if (hasVisibleBorder(el) && r.width > 120 && r.height > 60) {
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'TABLE') continue;
      if (typeof el.className === 'string' && el.className.includes('aspect-square')) continue;
      let depth = 0;
      let p = el.parentElement;
      while (p && p !== main) {
        const pr = p.getBoundingClientRect();
        if (hasVisibleBorder(p) && pr.width > 120 && pr.height > 60 && !['BUTTON', 'INPUT', 'SELECT'].includes(p.tagName)) {
          depth += 1;
        }
        p = p.parentElement;
      }
      if (depth >= 1) {
        nestedBorders.push({
          tag,
          depth: depth + 1,
          w: Math.round(r.width),
          h: Math.round(r.height),
          cls: String(el.className || '').slice(0, 70),
        });
      }
    }
  }

  return {
    isDark: isDarkMode(),
    lowContrastCount: lowContrast.length,
    lowContrast: lowContrast.slice(0, 4),
    bigRadiusCount: bigRadius.length,
    bigRadius: bigRadius.slice(0, 4),
    shadowCount: shadows.length,
    shadows: shadows.slice(0, 4),
    nestedBorderCount: nestedBorders.length,
    nestedBorders: nestedBorders.slice(0, 4),
  };
})()`;

async function main() {
  let serverProc = null;
  let chromeProc = null;
  let cdp = null;
  try {
    if (!process.env.AUDIT_BASE_URL) {
      serverProc = spawn(
        "npx",
        ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"],
        { cwd: REPO_DIR, stdio: "pipe", env: { ...process.env } },
      );
      await waitForHttp(`${BASE_URL}/id`);
    }

    chromeProc = spawn(
      findChromeBinary(),
      [
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        `--remote-debugging-port=${CDP_PORT}`,
        "about:blank",
      ],
      { stdio: "pipe" },
    );
    await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/version`);
    const targetRes = await fetch(
      `http://127.0.0.1:${CDP_PORT}/json/new?about:blank`,
      { method: "PUT" },
    );
    const target = await targetRes.json();
    cdp = new CdpClient(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const failures = [];
    for (const mode of ["light", "dark"]) {
      for (const route of ROUTES) {
        await navigate(cdp, `${BASE_URL}${route}`);
        await evalJs(
          cdp,
          `(async () => {
            let style = document.getElementById('__hibi_audit_freeze');
            if (!style) {
              style = document.createElement('style');
              style.id = '__hibi_audit_freeze';
              style.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
              document.head.appendChild(style);
            }
            if ('${mode}' === 'dark') document.documentElement.classList.add('dark');
            else document.documentElement.classList.remove('dark');
            // Force reflow so computed colors reflect target theme immediately
            void document.body.offsetHeight;
            return true;
          })()`,
        );
        const res = await evalJs(cdp, AUDIT_FN);
        if (
          res.lowContrastCount > 0 ||
          res.bigRadiusCount > 0 ||
          res.shadowCount > 0 ||
          res.nestedBorderCount > 0
        ) {
          failures.push({ mode, route, ...res });
        }
      }
    }

    const totalChecks = ROUTES.length * 2;
    if (failures.length > 0) {
      console.error(
        `[FAIL] visual audit flagged ${failures.length}/${totalChecks} route-theme checks:`,
      );
      console.error(JSON.stringify(failures, null, 2));
      process.exitCode = 1;
    } else {
      console.log(
        `[PASS] visual audit: ${ROUTES.length} routes x 2 themes (${totalChecks}/${totalChecks} clean — 0 nested borders, 0 big radii, 0 visible static shadows, 0 low-contrast text)`,
      );
    }
  } finally {
    if (cdp) await cdp.close().catch(() => {});
    if (chromeProc) chromeProc.kill("SIGTERM");
    if (serverProc) serverProc.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
