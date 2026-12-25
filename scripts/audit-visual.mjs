import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const PORT = Number(process.env.AUDIT_PORT ?? 4185);
const BASE_URL = process.env.AUDIT_BASE_URL ?? `http://127.0.0.1:${PORT}`;
const CDP_PORT = Number(process.env.AUDIT_CDP_PORT ?? 9235);
const SCREENSHOT_DIR = process.env.AUDIT_SCREENSHOT_DIR ?? "";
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
  await new Promise((r) => setTimeout(r, 180));
}

async function applyMode(cdp, mode) {
  if (mode !== "dark" && mode !== "light") {
    throw new Error(`Invalid theme mode: ${mode}`);
  }
  await evalJs(
    cdp,
    `(() => {
      let style = document.getElementById('__hibi_audit_freeze');
      if (!style) {
        style = document.createElement('style');
        style.id = '__hibi_audit_freeze';
        style.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
        document.head.appendChild(style);
      }
      if ('${mode}' === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      void document.body.offsetHeight;
      return true;
    })()`,
  );
}

async function captureScreenshot(cdp, filename) {
  if (!SCREENSHOT_DIR) return;
  const { data } = await cdp.send("Page.captureScreenshot", {
    format: "png",
  });
  writeFileSync(join(SCREENSHOT_DIR, filename), Buffer.from(data, "base64"));
}

const ROUTES = [
  "/id?intro=1",
  "/id/learn",
  "/en/learn",
  "/id/n5",
  "/en/n5",
  "/id/learn/s1-self-intro",
  "/id/learn/sounds-rhythm",
  "/id/learn/stage-0-review",
  "/id/review",
  "/id/exams",
  "/id/exams/jlpt-n5-mini",
  "/id/wrong-answers",
  "/id/progress",
  "/id/kana",
  "/id/kanji",
  "/id/vocab",
  "/id/bunpou",
  "/id/dokkai",
  "/id/dokkai/asa-seikatsu",
  "/id/choukai",
  "/id/licenses",
];

const VIEWPORTS = [
  { label: "desktop-1280", width: 1280, height: 720, mobile: false },
  { label: "desktop-1440", width: 1440, height: 900, mobile: false },
  { label: "mobile-390", width: 390, height: 844, mobile: true },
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

  const roots = [
    document.querySelector('aside'),
    document.querySelector('header'),
    document.querySelector('main'),
    document.querySelector('nav[aria-label="Navigasi seluler"], nav[aria-label="Mobile navigation"]'),
    document.querySelector('[role="dialog"]'),
  ].filter(Boolean);

  const visited = new Set();
  const lowContrast = [];
  const bigRadius = [];
  const shadows = [];
  const nestedBorders = [];

  for (const root of roots) {
    const candidates = [root, ...root.querySelectorAll('*')];
    for (const el of candidates) {
      if (visited.has(el)) continue;
      visited.add(el);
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
              root: root.tagName,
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

      if (!el.closest('[role="dialog"], [role="listbox"], [role="tooltip"]') && hasVisibleBoxShadow(cs.boxShadow)) {
        shadows.push({ tag: el.tagName, shadow: cs.boxShadow.slice(0, 60), cls: String(el.className || '').slice(0, 60) });
      }

      if (hasVisibleBorder(el) && r.width > 120 && r.height > 60) {
        const tag = el.tagName;
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'TABLE') continue;
        if (typeof el.className === 'string' && el.className.includes('aspect-square')) continue;
        let depth = 0;
        let p = el.parentElement;
        while (p && p !== root) {
          const pr = p.getBoundingClientRect();
          if (hasVisibleBorder(p) && pr.width > 120 && pr.height > 60 && !['BUTTON', 'INPUT', 'SELECT'].includes(p.tagName)) {
            depth += 1;
          }
          p = p.parentElement;
        }
        if (depth >= 1) {
          nestedBorders.push({
            root: root.tagName,
            tag,
            depth: depth + 1,
            w: Math.round(r.width),
            h: Math.round(r.height),
            cls: String(el.className || '').slice(0, 70),
          });
        }
      }
    }
  }

  const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
  return {
    isDark: isDarkMode(),
    overflow,
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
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

const SCREENSHOT_TARGETS = new Set([
  "desktop-1280|light|/id/learn",
  "desktop-1280|dark|/id/learn",
  "desktop-1280|light|/id/n5",
  "desktop-1280|dark|/id/n5",
  "desktop-1280|light|/id/learn/s1-self-intro",
  "desktop-1280|dark|/id/learn/s1-self-intro",
  "desktop-1280|light|/id/kana",
  "desktop-1280|dark|/id/progress",
  "desktop-1440|light|/id/learn",
  "desktop-1440|dark|/id/learn/stage-0-review",
  "mobile-390|light|/id/learn",
  "mobile-390|dark|/id/learn",
  "mobile-390|light|/id/n5",
  "mobile-390|light|/id/learn/s1-self-intro",
  "mobile-390|dark|/id/learn/s1-self-intro",
]);

function hasFailure(res) {
  return (
    res.overflow ||
    res.lowContrastCount > 0 ||
    res.bigRadiusCount > 0 ||
    res.shadowCount > 0 ||
    res.nestedBorderCount > 0
  );
}

function slugifyFile(vp, mode, label) {
  return `${vp}_${mode}_${label.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}.png`;
}

async function main() {
  let serverProc = null;
  let chromeProc = null;
  let cdp = null;
  try {
    if (SCREENSHOT_DIR) {
      mkdirSync(SCREENSHOT_DIR, { recursive: true });
    }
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

    const failures = [];
    let totalChecks = 0;

    for (const vp of VIEWPORTS) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.mobile ? 2 : 1,
        mobile: vp.mobile,
      });
      for (const mode of ["light", "dark"]) {
        for (const route of ROUTES) {
          totalChecks += 1;
          await navigate(cdp, `${BASE_URL}${route}`);
          await applyMode(cdp, mode);
          const res = await evalJs(cdp, AUDIT_FN);
          if (hasFailure(res)) {
            failures.push({ vp: vp.label, mode, route, ...res });
          }
          if (SCREENSHOT_TARGETS.has(`${vp.label}|${mode}|${route}`)) {
            await captureScreenshot(cdp, slugifyFile(vp.label, mode, route));
          }
        }
      }
    }

    // Interactive shell states (collapsed rail, Focus Mode exam, Focus Mode review, mobile More drawer, mobile unit outline sheet)
    for (const mode of ["light", "dark"]) {
      // Desktop 1280x720 collapsed sidebar rail
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 1280,
        height: 720,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await navigate(cdp, `${BASE_URL}/id/learn`);
      await evalJs(cdp, `localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '1')`);
      await navigate(cdp, `${BASE_URL}/id/learn`);
      await applyMode(cdp, mode);
      const railRes = await evalJs(cdp, AUDIT_FN);
      totalChecks += 1;
      if (hasFailure(railRes)) {
        failures.push({ vp: "desktop-1280", mode, route: "/id/learn [collapsed-rail]", ...railRes });
      }
      await captureScreenshot(cdp, slugifyFile("desktop-1280", mode, "learn-collapsed-rail"));
      await evalJs(cdp, `localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '0')`);

      // Running mock exam Focus Mode
      await navigate(cdp, `${BASE_URL}/id/exams/jlpt-n5-mini`);
      await evalJs(cdp, `try { sessionStorage.clear(); } catch {}`);
      await navigate(cdp, `${BASE_URL}/id/exams/jlpt-n5-mini`);
      await evalJs(
        cdp,
        `(() => {
          const btn = Array.from(document.querySelectorAll('main button')).find(b => /mulai sekarang/i.test(b.innerText));
          if (btn) btn.click();
          return true;
        })()`,
      );
      await new Promise((r) => setTimeout(r, 200));
      await applyMode(cdp, mode);
      const examRes = await evalJs(cdp, AUDIT_FN);
      totalChecks += 1;
      if (hasFailure(examRes)) {
        failures.push({ vp: "desktop-1280", mode, route: "/id/exams/jlpt-n5-mini [running-focus]", ...examRes });
      }
      await captureScreenshot(cdp, slugifyFile("desktop-1280", mode, "exam-running-focus"));

      // Active SRS review Focus Mode
      await evalJs(
        cdp,
        `(() => {
          const past = '2025-01-01T00:00:00.000Z';
          const snap = JSON.parse(localStorage.getItem('hibi.progress.v2') || '{"schemaVersion":2}');
          snap.srsCards = { 'kanji-n5-hito': { repetitions: 1, intervalDays: 1, easeFactor: 2.5, dueAt: past, lapses: 0 } };
          localStorage.setItem('hibi.progress.v2', JSON.stringify(snap));
          return true;
        })()`,
      );
      await navigate(cdp, `${BASE_URL}/id/review`);
      await applyMode(cdp, mode);
      const reviewRes = await evalJs(cdp, AUDIT_FN);
      totalChecks += 1;
      if (hasFailure(reviewRes)) {
        failures.push({ vp: "desktop-1280", mode, route: "/id/review [active-focus]", ...reviewRes });
      }
      await captureScreenshot(cdp, slugifyFile("desktop-1280", mode, "review-active-focus"));

      // Mobile 390x844 More drawer open
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 390,
        height: 844,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await navigate(cdp, `${BASE_URL}/id/learn`);
      await evalJs(
        cdp,
        `(() => {
          const btn = document.querySelector('nav[aria-label="Navigasi seluler"] button[aria-haspopup="dialog"]');
          if (btn) btn.click();
          return true;
        })()`,
      );
      await new Promise((r) => setTimeout(r, 200));
      await applyMode(cdp, mode);
      const drawerRes = await evalJs(cdp, AUDIT_FN);
      totalChecks += 1;
      if (hasFailure(drawerRes)) {
        failures.push({ vp: "mobile-390", mode, route: "/id/learn [more-drawer]", ...drawerRes });
      }
      await captureScreenshot(cdp, slugifyFile("mobile-390", mode, "learn-more-drawer"));

      // Mobile 390x844 Unit outline sheet open
      await navigate(cdp, `${BASE_URL}/id/learn/s1-self-intro`);
      await evalJs(
        cdp,
        `(() => {
          const btn = Array.from(document.querySelectorAll('main button[aria-haspopup="dialog"]')).find(b => /tahap & bantuan/i.test(b.innerText));
          if (btn) btn.click();
          return true;
        })()`,
      );
      await new Promise((r) => setTimeout(r, 200));
      await applyMode(cdp, mode);
      const sheetRes = await evalJs(cdp, AUDIT_FN);
      totalChecks += 1;
      if (hasFailure(sheetRes)) {
        failures.push({ vp: "mobile-390", mode, route: "/id/learn/s1-self-intro [outline-sheet]", ...sheetRes });
      }
      await captureScreenshot(cdp, slugifyFile("mobile-390", mode, "unit-outline-sheet"));
      await evalJs(cdp, `try { localStorage.clear(); sessionStorage.clear(); } catch {}`);
    }

    if (failures.length > 0) {
      console.error(
        `[FAIL] visual audit flagged ${failures.length}/${totalChecks} viewport-theme-route checks:`,
      );
      console.error(JSON.stringify(failures, null, 2));
      process.exitCode = 1;
    } else {
      console.log(
        `[PASS] visual audit: ${ROUTES.length} routes x ${VIEWPORTS.length} viewports x 2 themes + interactive shell states (${totalChecks}/${totalChecks} clean — 0 overflow, 0 nested borders, 0 big radii, 0 visible static shadows, 0 low-contrast text)`,
      );
      if (SCREENSHOT_DIR) {
        console.log(`[INFO] screenshots written to ${SCREENSHOT_DIR}`);
      }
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
