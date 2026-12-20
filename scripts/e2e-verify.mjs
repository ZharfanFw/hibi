import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const PORT = Number(process.env.E2E_PORT ?? 4179);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${PORT}`;
const CDP_PORT = Number(process.env.E2E_CDP_PORT ?? 9229);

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
    this.events = [];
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
      } else if (msg.method) {
        this.events.push(msg);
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
    throw new Error(
      `JS error: ${result.exceptionDetails.text} ${JSON.stringify(result.exceptionDetails.exception?.description ?? "")}`,
    );
  }
  return result.result?.value;
}

async function navigate(cdp, url) {
  await cdp.send("Page.navigate", { url });
  // Wait for load + hydration tick
  for (let i = 0; i < 60; i += 1) {
    const state = await evalJs(cdp, "document.readyState").catch(() => "");
    if (state === "complete") break;
    await new Promise((r) => setTimeout(r, 100));
  }
  await new Promise((r) => setTimeout(r, 250));
}

async function setViewport(cdp, width, height, mobile = false) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: mobile ? 2 : 1,
    mobile,
  });
}

async function main() {
  const results = [];
  const record = (name, ok, detail = "") => {
    results.push({ name, ok, detail });
    const badge = ok ? "PASS" : "FAIL";
    console.log(`[${badge}] ${name}${detail ? ` — ${detail}` : ""}`);
  };

  let serverProc = null;
  let chromeProc = null;
  let cdp = null;

  try {
    if (!process.env.E2E_BASE_URL) {
      serverProc = spawn(
        "npx",
        ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"],
        { stdio: "pipe" },
      );
      await waitForHttp(`${BASE_URL}/id`);
    }

    // 1. Static SEO & PWA asset endpoint checks
    const assetChecks = [
      ["/robots.txt", "text/plain", "sitemap.xml"],
      ["/sitemap.xml", "xml", "/id"],
      ["/manifest.webmanifest", "manifest", "Hibi"],
      ["/icon.svg", "svg", "<svg"],
      ["/icons/icon-192.png", "image/png", null],
      ["/icons/icon-512.png", "image/png", null],
      ["/icons/icon-maskable-512.png", "image/png", null],
      ["/icons/apple-touch-icon.png", "image/png", null],
    ];
    for (const [path, mimeHint, bodyHint] of assetChecks) {
      const res = await fetch(`${BASE_URL}${path}`);
      assert.equal(res.status, 200, `${path} status ${res.status}`);
      const ct = res.headers.get("content-type") ?? "";
      assert.ok(ct.includes(mimeHint), `${path} content-type ${ct}`);
      if (bodyHint) {
        const text = await res.text();
        assert.ok(text.includes(bodyHint), `${path} missing ${bodyHint}`);
      }
    }
    record("seo-and-pwa-assets", true, `${assetChecks.length} endpoints 200 OK`);

    // 2. Verify no external analytics scripts by default on /id and /en
    for (const loc of ["id", "en"]) {
      const html = await (await fetch(`${BASE_URL}/${loc}`)).text();
      assert.ok(!html.includes("plausible.io"), `${loc} leaked plausible`);
      assert.ok(!html.includes("umami.is"), `${loc} leaked umami`);
      assert.ok(html.includes('rel="canonical"'), `${loc} missing canonical`);
      assert.ok(html.includes('property="og:title"'), `${loc} missing og:title`);
      assert.ok(html.includes('hrefLang="id"'), `${loc} missing hrefLang id`);
      assert.ok(html.includes('hrefLang="en"'), `${loc} missing hrefLang en`);
    }
    record("bilingual-seo-and-no-default-analytics", true);

    // 3. Launch headless Chromium
    const chromeBin = findChromeBinary();
    chromeProc = spawn(
      chromeBin,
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

    const consoleErrors = [];
    cdp.events = [];

    // 4. Desktop & mobile layout, overflow, and basic a11y audit
    const coreRoutes = [
      "/id",
      "/en",
      "/id/kana",
      "/id/kana/hira-a",
      "/id/n5",
      "/id/kanji",
      "/id/vocab",
      "/id/bunpou",
      "/id/dokkai",
      "/id/dokkai/asa-seikatsu",
      "/id/choukai",
      "/id/exams",
      "/id/exams/jlpt-n5-mini",
      "/id/exams/jft-basic-mini",
      "/id/exams/ssw-food-processing-mini",
      "/id/review",
      "/id/progress",
      "/id/wrong-answers",
      "/id/licenses",
    ];

    const viewports = [
      { label: "desktop", width: 1280, height: 800, mobile: false },
      { label: "mobile", width: 390, height: 844, mobile: true },
    ];

    const overflowIssues = [];
    const a11yIssues = [];
    const smallTouchTargets = [];

    for (const vp of viewports) {
      await setViewport(cdp, vp.width, vp.height, vp.mobile);
      for (const route of coreRoutes) {
        await navigate(cdp, `${BASE_URL}${route}`);
        const check = await evalJs(
          cdp,
          `(() => {
            const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
            const hasMain = !!document.querySelector('main');
            const hasH1 = !!document.querySelector('h1');
            const imgsMissingAlt = Array.from(document.querySelectorAll('img')).filter(i => !i.hasAttribute('alt')).length;
            const unnamedButtons = Array.from(document.querySelectorAll('button')).filter(b => {
              const style = window.getComputedStyle(b);
              if (style.display === 'none' || style.visibility === 'hidden') return false;
              const txt = (b.innerText || '').trim();
              return !txt && !b.getAttribute('aria-label') && !b.getAttribute('title');
            }).length;
            const smallTargets = [];
            if (${vp.mobile}) {
              const els = document.querySelectorAll('main button, main a[href], header button, header a[href]');
              for (const el of els) {
                const r = el.getBoundingClientRect();
                const style = window.getComputedStyle(el);
                if (r.width === 0 || r.height === 0 || style.display === 'none' || style.visibility === 'hidden') continue;
                // Skip inline text links/buttons inside paragraphs or ruby annotations
                if ((el.tagName === 'A' || el.tagName === 'BUTTON') && el.closest('p, li.prose, td')) continue;
                if (el.getAttribute('data-inline-link') === 'true') continue;
                if (r.height < 40) {
                  smallTargets.push({
                    tag: el.tagName,
                    text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30),
                    h: Math.round(r.height),
                    w: Math.round(r.width),
                  });
                }
              }
            }
            return { overflow, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, hasMain, hasH1, imgsMissingAlt, unnamedButtons, smallTargets };
          })()`,
        );

        if (check.overflow) {
          overflowIssues.push(
            `${vp.label} ${route} (${check.scrollW}px > ${check.innerW}px)`,
          );
        }
        if (!check.hasMain || !check.hasH1 || check.imgsMissingAlt > 0 || check.unnamedButtons > 0) {
          a11yIssues.push(
            `${vp.label} ${route}: main=${check.hasMain} h1=${check.hasH1} imgNoAlt=${check.imgsMissingAlt} unnamedBtn=${check.unnamedButtons}`,
          );
        }
        if (check.smallTargets.length > 0) {
          smallTouchTargets.push({
            route,
            count: check.smallTargets.length,
            samples: check.smallTargets.slice(0, 3),
          });
        }
      }
    }

    record(
      "no-horizontal-overflow",
      overflowIssues.length === 0,
      overflowIssues.length === 0
        ? `${coreRoutes.length} routes x 2 viewports`
        : overflowIssues.join("; "),
    );
    record(
      "basic-accessibility-audit",
      a11yIssues.length === 0,
      a11yIssues.length === 0
        ? `${coreRoutes.length} routes x 2 viewports`
        : a11yIssues.join("; "),
    );
    record(
      "mobile-touch-targets-info",
      smallTouchTargets.length === 0,
      smallTouchTargets.length === 0
        ? "all sampled targets >=40px"
        : JSON.stringify(smallTouchTargets.slice(0, 6)),
    );

    // 5. Interactive flows (desktop viewport)
    await setViewport(cdp, 1280, 800, false);

    // 5a. Locale switch + honest N4/N3 + Licenses page
    await navigate(cdp, `${BASE_URL}/id`);
    const homeCheck = await evalJs(
      cdp,
      `(() => {
        const text = document.body.innerText;
        return {
          hasN4: text.includes("JLPT N4"),
          hasN3: text.includes("JLPT N3"),
          hasComingSoon: text.toLowerCase().includes("segera hadir"),
        };
      })()`,
    );
    record(
      "home-honest-roadmap-counts",
      homeCheck.hasN4 && homeCheck.hasN3 && homeCheck.hasComingSoon,
      JSON.stringify(homeCheck),
    );

    await navigate(cdp, `${BASE_URL}/id/licenses`);
    const licenseOk = await evalJs(
      cdp,
      `document.body.innerText.includes("KanjiVG") && document.body.innerText.includes("CC BY-SA 3.0")`,
    );
    record("licenses-kanjivg-attribution", Boolean(licenseOk));

    // 5b. Theme toggle persistence across reload (explicitly turn dark ON)
    await navigate(cdp, `${BASE_URL}/id`);
    const themeToggleRes = await evalJs(
      cdp,
      `(async () => {
        const initialDark = document.documentElement.classList.contains('dark');
        const btn = Array.from(document.querySelectorAll('button')).find(b => /gelap|dark|tema|theme/i.test(b.getAttribute('aria-label') || b.innerText || ''));
        if (!btn) return { found: false };
        let darkNow = initialDark;
        for (let i = 0; i < 3 && !darkNow; i += 1) {
          btn.click();
          await new Promise(r => setTimeout(r, 80));
          darkNow = document.documentElement.classList.contains('dark');
        }
        return { found: true, initialDark, darkAfterToggle: darkNow };
      })()`,
    );
    await navigate(cdp, `${BASE_URL}/id`);
    const darkAfterReload = await evalJs(
      cdp,
      `document.documentElement.classList.contains('dark')`,
    );
    record(
      "theme-toggle-persists",
      Boolean(themeToggleRes.found && themeToggleRes.darkAfterToggle && darkAfterReload),
      JSON.stringify({ ...themeToggleRes, darkAfterReload }),
    );

    // 5c. Kana stroke order lazy SVG load
    await navigate(cdp, `${BASE_URL}/id/kana/hira-a`);
    await new Promise((r) => setTimeout(r, 600));
    const strokeCheck = await evalJs(
      cdp,
      `(() => {
        const svgs = document.querySelectorAll('svg path');
        return { pathCount: svgs.length, hasControls: /putar|play|langkah|step/i.test(document.body.innerText) };
      })()`,
    );
    record(
      "kana-stroke-order-viewer",
      strokeCheck.pathCount > 0 && strokeCheck.hasControls,
      JSON.stringify(strokeCheck),
    );

    // 5d. Global search lazy-load index
    await navigate(cdp, `${BASE_URL}/id`);
    const searchCheck = await evalJs(
      cdp,
      `(async () => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => /cari|search/i.test(b.getAttribute('aria-label') || b.innerText || ''));
        if (!btn) return { opened: false };
        btn.click();
        await new Promise(r => setTimeout(r, 300));
        const input = document.querySelector('input[type="search"], input[placeholder*="Cari"], input[placeholder*="Search"]');
        if (!input) return { opened: false, reason: 'no input' };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'taberu');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 500));
        return { opened: true, hasResult: document.body.innerText.includes('食べ') || document.body.innerText.toLowerCase().includes('makan') };
      })()`,
    );
    record(
      "global-search-lazy-index",
      Boolean(searchCheck.opened && searchCheck.hasResult),
      JSON.stringify(searchCheck),
    );

    // 5e. Dokkai cross-link popover & quiz section
    await navigate(cdp, `${BASE_URL}/id/dokkai/asa-seikatsu`);
    const dokkaiCheck = await evalJs(
      cdp,
      `(async () => {
        const trigger = document.querySelector('main p button[aria-haspopup="dialog"]');
        let popoverOpened = false;
        if (trigger) {
          trigger.click();
          await new Promise(r => setTimeout(r, 100));
          popoverOpened = !!document.querySelector('[role="dialog"]');
        }
        return {
          rubyCount: document.querySelectorAll('ruby').length,
          hasCrossLinkTrigger: !!trigger,
          popoverOpened,
          hasQuiz: /pemahaman|pertanyaan|kuis|question|quiz/i.test(document.body.innerText),
        };
      })()`,
    );
    record(
      "dokkai-crosslink-and-quiz",
      Boolean(dokkaiCheck.hasCrossLinkTrigger && dokkaiCheck.popoverOpened && dokkaiCheck.hasQuiz),
      JSON.stringify(dokkaiCheck),
    );

    // 5f. Exams: JLPT, JFT-Basic, SSW
    await navigate(cdp, `${BASE_URL}/id/exams/jlpt-n5-mini`);
    const jlptOk = await evalJs(
      cdp,
      `(() => {
        const t = document.body.innerText;
        return t.includes('JLPT') && /mode ujian|exam mode/i.test(t) && /mode latihan|practice mode/i.test(t);
      })()`,
    );
    record("exam-jlpt-n5-mini-page", Boolean(jlptOk));

    await navigate(cdp, `${BASE_URL}/id/exams/jft-basic-mini`);
    const jftOk = await evalJs(
      cdp,
      `document.body.innerText.includes('JFT') && /250/.test(document.body.innerText)`,
    );
    record("exam-jft-basic-mini-page", Boolean(jftOk));

    await navigate(cdp, `${BASE_URL}/id/exams/ssw-food-processing-mini`);
    const sswOk = await evalJs(
      cdp,
      `document.body.innerText.includes('SSW') && /makanan|food/i.test(document.body.innerText)`,
    );
    record("exam-ssw-food-processing-page", Boolean(sswOk));

    // 5g. Progress backup page & Wrong Answer Bank empty state
    await navigate(cdp, `${BASE_URL}/id/progress`);
    const progressOk = await evalJs(
      cdp,
      `/export|ekspor/i.test(document.body.innerText) && /import|impor/i.test(document.body.innerText)`,
    );
    record("progress-backup-controls", Boolean(progressOk));

    await navigate(cdp, `${BASE_URL}/id/wrong-answers`);
    const wrongAnswersOk = await evalJs(
      cdp,
      `/bank soal salah|wrong/i.test(document.body.innerText) && /belum ada|kosong|empty/i.test(document.body.innerText)`,
    );
    record("wrong-answer-bank-empty-state", Boolean(wrongAnswersOk));

    // 5h. SRS review page loads
    await navigate(cdp, `${BASE_URL}/id/review`);
    const reviewOk = await evalJs(
      cdp,
      `/review|ulasan|flashcard/i.test(document.body.innerText)`,
    );
    record("srs-review-page", Boolean(reviewOk));

    // Collect runtime exceptions
    for (const ev of cdp.events) {
      if (ev.method === "Runtime.exceptionThrown") {
        consoleErrors.push(ev.params?.exceptionDetails?.text ?? "exception");
      }
    }
    record(
      "zero-runtime-exceptions",
      consoleErrors.length === 0,
      consoleErrors.join("; "),
    );

    const failed = results.filter((r) => !r.ok);
    console.log(
      `\nSummary: ${results.length - failed.length}/${results.length} checks passed.`,
    );
    if (failed.length > 0) {
      process.exitCode = 1;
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
