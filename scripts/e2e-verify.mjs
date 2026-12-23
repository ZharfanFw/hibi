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

function buildGuestEnv() {
  const env = { ...process.env };
  delete env.NEXT_PUBLIC_SUPABASE_URL;
  delete env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  delete env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  delete env.SUPABASE_URL;
  delete env.SUPABASE_SERVICE_ROLE_KEY;
  delete env.SUPABASE_ANON_KEY;
  return env;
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
  for (let i = 0; i < 60; i += 1) {
    const state = await evalJs(cdp, "document.readyState").catch(() => "");
    if (state === "complete") break;
    await new Promise((r) => setTimeout(r, 100));
  }
  await new Promise((r) => setTimeout(r, 250));
}

async function waitForUrl(cdp, predicate, timeoutMs = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const href = await evalJs(cdp, "window.location.href").catch(() => "");
    if (predicate(href)) return href;
    await new Promise((r) => setTimeout(r, 150));
  }
  return evalJs(cdp, "window.location.href").catch(() => "");
}

async function setViewport(cdp, width, height, mobile = false) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: mobile ? 2 : 1,
    mobile,
  });
}

async function clearStorage(cdp) {
  await evalJs(
    cdp,
    `(() => {
      try { localStorage.clear(); } catch {}
      try { sessionStorage.clear(); } catch {}
      return true;
    })()`,
  );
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
        { stdio: "pipe", env: buildGuestEnv() },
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

    // 2. Bilingual SEO, no default analytics & full SSR landing HTML
    for (const loc of ["id", "en"]) {
      const html = await (await fetch(`${BASE_URL}/${loc}`)).text();
      assert.ok(!html.includes("plausible.io"), `${loc} leaked plausible`);
      assert.ok(!html.includes("umami.is"), `${loc} leaked umami`);
      assert.ok(html.includes('rel="canonical"'), `${loc} missing canonical`);
      assert.ok(html.includes('property="og:title"'), `${loc} missing og:title`);
      assert.ok(html.includes('hrefLang="id"'), `${loc} missing hrefLang id`);
      assert.ok(html.includes('hrefLang="en"'), `${loc} missing hrefLang en`);
      assert.ok(html.includes('id="sandbox"'), `${loc} SSR missing sandbox`);
      assert.ok(
        html.includes(loc === "id" ? "Coba Sekarang (Tamu)" : "Try Now (Guest)"),
        `${loc} SSR missing guest CTA`,
      );
    }
    record("bilingual-seo-and-ssr-landing", true);

    // 3. All legacy & core routes return HTTP 200 in both id and en
    const bilingualRoutes = [
      "",
      "/learn",
      "/learn/s1-self-intro",
      "/learn/n5-s2-u02-daily-verbs",
      "/learn/n5-s3-u01-i-na-adjectives",
      "/kana",
      "/n5",
      "/kanji",
      "/vocab",
      "/bunpou",
      "/dokkai",
      "/choukai",
      "/review",
      "/wrong-answers",
      "/exams",
      "/progress",
      "/licenses",
    ];
    const routeFailures = [];
    for (const loc of ["id", "en"]) {
      for (const path of bilingualRoutes) {
        const res = await fetch(`${BASE_URL}/${loc}${path}`);
        if (res.status !== 200) {
          routeFailures.push(`/${loc}${path}: ${res.status}`);
        }
      }
    }
    record(
      "legacy-routes-200-bilingual",
      routeFailures.length === 0,
      routeFailures.length === 0
        ? `${bilingualRoutes.length} routes x 2 locales = ${bilingualRoutes.length * 2} HTTP 200`
        : routeFailures.join("; "),
    );

    // 4. Launch headless Chromium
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
    cdp.events = [];

    // 5. Landing page & 3 interactive previews with empty storage (id & en)
    await setViewport(cdp, 1280, 800, false);
    await navigate(cdp, `${BASE_URL}/id`);
    await clearStorage(cdp);
    await navigate(cdp, `${BASE_URL}/id`);

    const landingIdCheck = await evalJs(
      cdp,
      `(async () => {
        const sandbox = document.querySelector('#sandbox');
        if (!sandbox) return { ok: false, reason: 'missing #sandbox' };

        // Demo 1: Furigana & Romaji toggles
        const furiganaBtn = Array.from(sandbox.querySelectorAll('button')).find(b => /furigana/i.test(b.innerText));
        const romajiBtn = Array.from(sandbox.querySelectorAll('button')).find(b => /romaji/i.test(b.innerText));
        const rtBefore = sandbox.querySelectorAll('ruby rt').length;
        const romajiBefore = /mainichi/i.test(sandbox.innerText);
        if (furiganaBtn) furiganaBtn.click();
        if (romajiBtn) romajiBtn.click();
        await new Promise(r => setTimeout(r, 80));
        const rtAfterOff = sandbox.querySelectorAll('ruby rt').length;
        const romajiAfterOff = /mainichi/i.test(sandbox.innerText);
        if (furiganaBtn) furiganaBtn.click();
        if (romajiBtn) romajiBtn.click();
        await new Promise(r => setTimeout(r, 80));
        const rtAfterOn = sandbox.querySelectorAll('ruby rt').length;

        // Demo 2: KanjiVG stroke order viewer (lazy SVG load + Play)
        await new Promise(r => setTimeout(r, 450));
        const strokePaths = sandbox.querySelectorAll('svg path').length;
        const playBtn = Array.from(sandbox.querySelectorAll('button')).find(b => /^(putar|play|ulangi|replay)$/i.test((b.innerText || '').trim()));
        let playToggled = false;
        if (playBtn && !playBtn.disabled) {
          playBtn.click();
          await new Promise(r => setTimeout(r, 150));
          playToggled = Array.from(sandbox.querySelectorAll('button')).some(b => /jeda|pause/i.test((b.innerText || '').trim()));
        }

        // Demo 3: Flashcard reveal + SRS rating
        const revealBtn = Array.from(sandbox.querySelectorAll('button')).find(b => /tampilkan jawaban|lihat jawaban|show answer|reveal/i.test(b.innerText));
        let revealedOk = false;
        let ratedOk = false;
        if (revealBtn) {
          revealBtn.click();
          await new Promise(r => setTimeout(r, 100));
          revealedOk = sandbox.innerText.includes('たべる') && /makan/i.test(sandbox.innerText);
          const goodBtn = Array.from(sandbox.querySelectorAll('button')).find(b => /baik|good/i.test(b.innerText));
          if (goodBtn) {
            goodBtn.click();
            await new Promise(r => setTimeout(r, 100));
            ratedOk = Array.from(sandbox.querySelectorAll('button')).some(b => /coba ulang|coba lagi|try again|ulangi|reset/i.test(b.innerText));
          }
        }

        return {
          rtBefore,
          rtAfterOff,
          rtAfterOn,
          romajiBefore,
          romajiAfterOff,
          strokePaths,
          playToggled,
          revealedOk,
          ratedOk,
          hasGuestCta: /coba sekarang/i.test(document.body.innerText),
        };
      })()`,
    );
    record(
      "landing-id-3-interactive-demos",
      Boolean(
        landingIdCheck.rtBefore > 0 &&
          landingIdCheck.rtAfterOff === 0 &&
          landingIdCheck.rtAfterOn > 0 &&
          landingIdCheck.romajiBefore &&
          !landingIdCheck.romajiAfterOff &&
          landingIdCheck.strokePaths > 0 &&
          landingIdCheck.playToggled &&
          landingIdCheck.revealedOk &&
          landingIdCheck.ratedOk &&
          landingIdCheck.hasGuestCta,
      ),
      JSON.stringify(landingIdCheck),
    );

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

    await navigate(cdp, `${BASE_URL}/en`);
    const landingEnCheck = await evalJs(
      cdp,
      `(() => ({
        hasSandbox: !!document.querySelector('#sandbox'),
        hasGuestCta: /try now/i.test(document.body.innerText),
        hasH1: !!document.querySelector('h1'),
        staysOnEn: window.location.pathname === '/en',
      }))()`,
    );
    record(
      "landing-en-empty-storage",
      Boolean(
        landingEnCheck.hasSandbox &&
          landingEnCheck.hasGuestCta &&
          landingEnCheck.hasH1 &&
          landingEnCheck.staysOnEn,
      ),
      JSON.stringify(landingEnCheck),
    );

    // 6. Guest CTA -> /id/learn, onboarding persisted, auto-route, ?intro=1 bypass
    await navigate(cdp, `${BASE_URL}/id`);
    await evalJs(
      cdp,
      `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => /coba sekarang/i.test(b.innerText));
        if (btn) btn.click();
        return Boolean(btn);
      })()`,
    );
    const afterCtaUrl = await waitForUrl(cdp, (u) => u.includes("/id/learn"));
    const onboardingStored = await evalJs(
      cdp,
      `(() => {
        const keys = Object.keys(localStorage);
        for (const k of keys) {
          const v = localStorage.getItem(k) || '';
          if (v.includes('onboarding') || v.includes('lastVisitedPath')) return { key: k, ok: true };
        }
        return { keys, ok: false };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/id`);
    const autoRoutedUrl = await waitForUrl(cdp, (u) => u.includes("/id/learn"));

    await navigate(cdp, `${BASE_URL}/id?intro=1`);
    await new Promise((r) => setTimeout(r, 350));
    const introBypassCheck = await evalJs(
      cdp,
      `(() => ({
        url: window.location.pathname + window.location.search,
        hasSandbox: !!document.querySelector('#sandbox'),
        hasGuestCta: /coba sekarang/i.test(document.body.innerText),
      }))()`,
    );
    record(
      "guest-cta-onboarding-and-autoroute",
      Boolean(
        afterCtaUrl.includes("/id/learn") &&
          onboardingStored.ok &&
          autoRoutedUrl.includes("/id/learn") &&
          introBypassCheck.url.includes("/id?intro=1") &&
          introBypassCheck.hasSandbox &&
          introBypassCheck.hasGuestCta,
      ),
      JSON.stringify({
        afterCta: afterCtaUrl.replace(BASE_URL, ""),
        onboardingKey: onboardingStored.key ?? null,
        autoRouted: autoRoutedUrl.replace(BASE_URL, ""),
        introBypass: introBypassCheck,
      }),
    );

    // 7. Wrong answer bank empty state before unit mini-check
    await navigate(cdp, `${BASE_URL}/id/wrong-answers`);
    const wrongEmptyOk = await evalJs(
      cdp,
      `/bank soal salah|wrong/i.test(document.body.innerText) && /belum ada|kosong|empty/i.test(document.body.innerText)`,
    );
    record("wrong-answer-bank-empty-state", Boolean(wrongEmptyOk));

    // 8. Units 1-3 learning flow: mark item complete, submit mini-check, streak & wrong bank
    await navigate(cdp, `${BASE_URL}/id/learn/s1-self-intro`);
    await new Promise((r) => setTimeout(r, 300));
    const unit1Check = await evalJs(
      cdp,
      `(async () => {
        const bar = document.querySelector('[role="progressbar"]');
        const beforeVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);

        // Mark first item complete
        const completeBtn = Array.from(document.querySelectorAll('main button')).find(b => /tandai selesai/i.test(b.innerText) && !b.disabled);
        if (!completeBtn) return { ok: false, reason: 'no complete btn' };
        completeBtn.click();
        await new Promise(r => setTimeout(r, 150));
        const afterItemVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);

        // Answer all mini-check questions: choose option 2 on Q1 (guaranteed wrong for UNIT_1_MINI_CHECK)
        const miniSection = Array.from(document.querySelectorAll('main section')).find(s => /mini-check/i.test(s.innerText));
        if (!miniSection) return { ok: false, reason: 'no mini-check section' };
        const questionCards = Array.from(miniSection.querySelectorAll('article'));
        questionCards.forEach((card, idx) => {
          const opts = Array.from(card.querySelectorAll('button'));
          const pick = idx === 0 && opts.length > 1 ? opts[1] : opts[0];
          if (pick) pick.click();
        });
        await new Promise(r => setTimeout(r, 150));

        const submitBtn = Array.from(miniSection.querySelectorAll('button')).find(b => /kirim mini-check/i.test(b.innerText));
        if (!submitBtn || submitBtn.disabled) return { ok: false, reason: 'submit disabled' };
        submitBtn.click();
        await new Promise(r => setTimeout(r, 250));

        const statusText = (miniSection.querySelector('[role="status"]')?.innerText || '').trim();
        const afterSubmitVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);
        return {
          ok: afterItemVal > beforeVal && statusText.length > 0,
          beforeVal,
          afterItemVal,
          afterSubmitVal,
          questionCount: questionCards.length,
          mentionsWrongBank: /bank soal salah/i.test(statusText),
        };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/id/wrong-answers`);
    await new Promise((r) => setTimeout(r, 250));
    const wrongPopulatedCheck = await evalJs(
      cdp,
      `(() => {
        const text = document.body.innerText;
        return {
          notEmpty: !/belum ada jawaban salah|belum ada soal salah/i.test(text),
          hasUnitWrongItem: text.includes('ラカ'),
        };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/id/progress`);
    await new Promise((r) => setTimeout(r, 250));
    const streakCheck = await evalJs(
      cdp,
      `(() => {
        const raw = localStorage.getItem('hibi:progress:v1') || localStorage.getItem('hibi:progress:v2') || '';
        const text = document.body.innerText;
        let streakCount = 0;
        for (let i = 0; i < localStorage.length; i += 1) {
          const val = localStorage.getItem(localStorage.key(i)) || '';
          try {
            const parsed = JSON.parse(val);
            if (Array.isArray(parsed?.streak?.activeDates) && parsed.streak.activeDates.length >= 1) {
              streakCount = parsed.streak.activeDates.length;
            }
          } catch {}
        }
        return {
          streakCount,
          hasBackupControls: /export|ekspor/i.test(text) && /import|impor/i.test(text),
          hasStreakUi: /streak|hari/i.test(text),
          rawLen: raw.length,
        };
      })()`,
    );

    // Check Units 2 & 3 render and allow marking item complete
    const otherUnitsOk = [];
    for (const slug of ["n5-s2-u02-daily-verbs", "n5-s3-u01-i-na-adjectives"]) {
      await navigate(cdp, `${BASE_URL}/id/learn/${slug}`);
      await new Promise((r) => setTimeout(r, 200));
      const res = await evalJs(
        cdp,
        `(async () => {
          const bar = document.querySelector('[role="progressbar"]');
          const beforeVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);
          const btn = Array.from(document.querySelectorAll('main button')).find(b => /tandai selesai/i.test(b.innerText) && !b.disabled);
          if (btn) btn.click();
          await new Promise(r => setTimeout(r, 120));
          const afterVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);
          return { beforeVal, afterVal, hasH1: !!document.querySelector('h1') };
        })()`,
      );
      otherUnitsOk.push({ slug, ...res });
    }

    record(
      "units-1-to-3-minicheck-streak-and-wrong-bank",
      Boolean(
        unit1Check.ok &&
          unit1Check.mentionsWrongBank &&
          wrongPopulatedCheck.hasUnitWrongItem &&
          streakCheck.streakCount >= 1 &&
          otherUnitsOk.every((u) => u.hasH1 && u.afterVal > u.beforeVal),
      ),
      JSON.stringify({
        unit1Check,
        wrongPopulatedCheck,
        streakCount: streakCheck.streakCount,
        otherUnitsOk,
      }),
    );

    record("progress-backup-controls", Boolean(streakCheck.hasBackupControls));

    // 9. Desktop & Mobile (390px & 320px) layout, bottom tab bar, overflow & >=44px touch targets
    const auditRoutes = [
      "/id?intro=1",
      "/en?intro=1",
      "/id/learn",
      "/id/learn/s1-self-intro",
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
    const bottomNavCheckRoutes = new Set([
      "/id/learn",
      "/id/learn/s1-self-intro",
      "/id/n5",
      "/id/review",
      "/id/exams",
    ]);

    const viewports = [
      { label: "desktop-1280", width: 1280, height: 800, mobile: false },
      { label: "mobile-390", width: 390, height: 844, mobile: true },
      { label: "mobile-320", width: 320, height: 568, mobile: true },
    ];

    const overflowIssues = [];
    const a11yIssues = [];
    const bottomNavIssues = [];
    const smallTouchTargets = [];

    for (const vp of viewports) {
      await setViewport(cdp, vp.width, vp.height, vp.mobile);
      for (const route of auditRoutes) {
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

            let bottomNav = null;
            if (${vp.mobile} && ${bottomNavCheckRoutes.has(route)}) {
              const nav = document.querySelector('nav[aria-label="Navigasi seluler"]');
              if (!nav) {
                bottomNav = { ok: false, reason: 'missing bottom nav' };
              } else {
                const nr = nav.getBoundingClientRect();
                const links = Array.from(nav.querySelectorAll('a[href]'));
                const clipped = links.some(a => {
                  const r = a.getBoundingClientRect();
                  return r.left < -1 || r.right > window.innerWidth + 1 || r.height < 44;
                });
                const labelClipped = links.some(a => {
                  const span = a.querySelector('span');
                  return span ? span.scrollWidth > span.clientWidth + 1 : false;
                });
                bottomNav = {
                  ok: links.length === 4 && nr.height > 0 && !clipped && !labelClipped,
                  count: links.length,
                  navHeight: Math.round(nr.height),
                  clipped,
                  labelClipped,
                  minLinkH: Math.round(Math.min(...links.map(a => a.getBoundingClientRect().height))),
                };
              }
            }

            const smallTargets = [];
            if (${vp.mobile}) {
              const els = document.querySelectorAll('main button, main a[href], header button, header a[href], nav[aria-label="Navigasi seluler"] a[href]');
              for (const el of els) {
                const r = el.getBoundingClientRect();
                const style = window.getComputedStyle(el);
                if (r.width === 0 || r.height === 0 || style.display === 'none' || style.visibility === 'hidden') continue;
                if ((el.tagName === 'A' || el.tagName === 'BUTTON') && el.closest('p, li.prose, td')) continue;
                if (el.getAttribute('data-inline-link') === 'true') continue;
                if (r.height < 44) {
                  smallTargets.push({
                    tag: el.tagName,
                    text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30),
                    h: Math.round(r.height),
                    w: Math.round(r.width),
                  });
                }
              }
            }

            return {
              overflow,
              scrollW: document.documentElement.scrollWidth,
              innerW: window.innerWidth,
              hasMain,
              hasH1,
              imgsMissingAlt,
              unnamedButtons,
              bottomNav,
              smallTargets,
            };
          })()`,
        );

        if (check.overflow) {
          overflowIssues.push(
            `${vp.label} ${route} (${check.scrollW}px > ${check.innerW}px)`,
          );
        }
        if (
          !check.hasMain ||
          !check.hasH1 ||
          check.imgsMissingAlt > 0 ||
          check.unnamedButtons > 0
        ) {
          a11yIssues.push(
            `${vp.label} ${route}: main=${check.hasMain} h1=${check.hasH1} imgNoAlt=${check.imgsMissingAlt} unnamedBtn=${check.unnamedButtons}`,
          );
        }
        if (check.bottomNav && !check.bottomNav.ok) {
          bottomNavIssues.push(
            `${vp.label} ${route}: ${JSON.stringify(check.bottomNav)}`,
          );
        }
        if (check.smallTargets.length > 0) {
          smallTouchTargets.push({
            vp: vp.label,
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
        ? `${auditRoutes.length} routes x 3 viewports (1280/390/320)`
        : overflowIssues.join("; "),
    );
    record(
      "basic-accessibility-audit",
      a11yIssues.length === 0,
      a11yIssues.length === 0
        ? `${auditRoutes.length} routes x 3 viewports`
        : a11yIssues.join("; "),
    );
    record(
      "mobile-bottom-tab-bar-no-clipping",
      bottomNavIssues.length === 0,
      bottomNavIssues.length === 0
        ? `${bottomNavCheckRoutes.size} routes x 2 mobile viewports (390/320)`
        : bottomNavIssues.join("; "),
    );
    record(
      "mobile-touch-targets-44px",
      smallTouchTargets.length === 0,
      smallTouchTargets.length === 0
        ? "all sampled primary targets >=44px"
        : JSON.stringify(smallTouchTargets.slice(0, 6)),
    );

    // 10. Desktop interactive regressions
    await setViewport(cdp, 1280, 800, false);

    await navigate(cdp, `${BASE_URL}/id/licenses`);
    const licenseOk = await evalJs(
      cdp,
      `document.body.innerText.includes("KanjiVG") && document.body.innerText.includes("CC BY-SA 3.0")`,
    );
    record("licenses-kanjivg-attribution", Boolean(licenseOk));

    // Theme toggle persistence across reload (explicitly turn dark ON)
    await navigate(cdp, `${BASE_URL}/id?intro=1`);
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
    await navigate(cdp, `${BASE_URL}/id?intro=1`);
    const darkAfterReload = await evalJs(
      cdp,
      `document.documentElement.classList.contains('dark')`,
    );
    record(
      "theme-toggle-persists",
      Boolean(themeToggleRes.found && themeToggleRes.darkAfterToggle && darkAfterReload),
      JSON.stringify({ ...themeToggleRes, darkAfterReload }),
    );

    // Kana stroke order lazy SVG load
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

    // Global search lazy-load index inside app shell (/id/learn)
    await navigate(cdp, `${BASE_URL}/id/learn`);
    const searchCheck = await evalJs(
      cdp,
      `(async () => {
        const btn = Array.from(document.querySelectorAll('header button')).find(b => /cari|search/i.test(b.getAttribute('aria-label') || b.innerText || ''));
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

    // Dokkai cross-link popover & quiz section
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

    // Exams: JLPT, JFT-Basic (Indonesian labels), SSW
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
    const jftCheck = await evalJs(
      cdp,
      `(() => {
        const t = document.body.innerText;
        const requiredIdLabels = [
          'Aksara & Kosakata',
          'Percakapan & Ungkapan',
          'Listening (Audio Ditunda)',
          'Pemahaman Bacaan',
        ];
        const leakedEnLabels = [
          'Script & Vocab',
          'Conversation & Expression',
          'Listening (Audio Deferred)',
        ];
        return {
          hasJft: t.includes('JFT'),
          hasScale250: /250/.test(t),
          missingId: requiredIdLabels.filter(l => !t.includes(l)),
          leakedEn: leakedEnLabels.filter(l => t.includes(l)),
        };
      })()`,
    );
    record(
      "exam-jft-basic-id-labels",
      Boolean(
        jftCheck.hasJft &&
          jftCheck.hasScale250 &&
          jftCheck.missingId.length === 0 &&
          jftCheck.leakedEn.length === 0,
      ),
      JSON.stringify(jftCheck),
    );

    await navigate(cdp, `${BASE_URL}/id/exams/ssw-food-processing-mini`);
    const sswOk = await evalJs(
      cdp,
      `document.body.innerText.includes('SSW') && /makanan|food/i.test(document.body.innerText)`,
    );
    record("exam-ssw-food-processing-page", Boolean(sswOk));

    // SRS review page loads
    await navigate(cdp, `${BASE_URL}/id/review`);
    const reviewOk = await evalJs(
      cdp,
      `/review|ulasan|flashcard/i.test(document.body.innerText)`,
    );
    record("srs-review-page", Boolean(reviewOk));

    // Collect runtime exceptions & console.error events
    const runtimeExceptions = [];
    const consoleErrors = [];
    for (const ev of cdp.events) {
      if (ev.method === "Runtime.exceptionThrown") {
        runtimeExceptions.push(ev.params?.exceptionDetails?.text ?? "exception");
      } else if (
        ev.method === "Runtime.consoleAPICalled" &&
        ev.params?.type === "error"
      ) {
        const msg = (ev.params.args ?? [])
          .map((a) => a.value ?? a.description ?? "")
          .join(" ")
          .trim();
        consoleErrors.push(msg || "console.error");
      }
    }
    record(
      "zero-runtime-exceptions",
      runtimeExceptions.length === 0,
      runtimeExceptions.join("; "),
    );
    record(
      "zero-console-errors",
      consoleErrors.length === 0,
      consoleErrors.slice(0, 5).join(" | "),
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
