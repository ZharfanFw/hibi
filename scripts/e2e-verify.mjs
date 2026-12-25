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
      "/learn/sounds-rhythm",
      "/learn/stage-0-review",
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

    // 8. Phased Unit flow: core progress math, Bonus Vocabulary exclusion, prerequisites, Scaffolding Decay, mini-check, streak & wrong bank
    await navigate(cdp, `${BASE_URL}/id/learn/s1-self-intro`);
    await new Promise((r) => setTimeout(r, 300));
    const unit1Check = await evalJs(
      cdp,
      `(async () => {
        const aside = document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
        const outlineNav = aside?.querySelector('nav[aria-label="Navigasi Unit Phase"]');
        const phaseButtons = outlineNav ? Array.from(outlineNav.querySelectorAll('button')) : [];
        const phaseCount = phaseButtons.length;
        const siblingLinks = aside ? Array.from(aside.querySelectorAll('a[href^="/id/learn/"]')) : [];
        const hasNo34UnitWall = document.querySelectorAll('main a[href^="/id/learn/"]').length <= 6;

        // Prerequisite title must be readable & clickable (no raw slug/id leak or double "Review Unit:" prefix)
        const prereqLink = Array.from(document.querySelectorAll('main a[href="/id/learn/stage-0-review"]'))[0];
        const prereqReadable = Boolean(
          prereqLink &&
            !/n5-s0-r01-script-check/i.test(prereqLink.innerText) &&
            !/Review Unit:\\s*Review/i.test(prereqLink.innerText),
        );

        // Breadcrumb uses human-readable unit title instead of raw slug
        const breadcrumbText = document.querySelector('header nav[aria-label="Lokasi halaman"]')?.innerText || '';
        const breadcrumbReadable = /Perkenalan Diri/i.test(breadcrumbText) && !/s1-self-intro/i.test(breadcrumbText);

        // Core progress denominator must exclude Bonus Vocabulary (6 kanji + 20 core + 2 grammar + 1 dokkai + 1 choukai = 30)
        const mainText = document.querySelector('main')?.innerText || '';
        const denominatorMatch = mainText.match(/\\b(\\d+)\\/(\\d+)\\s+item/i);
        const totalCoreItems = denominatorMatch ? Number(denominatorMatch[2]) : -1;

        // Bonus Vocabulary collapsed by default and expands on click
        const bonusBtn = Array.from(document.querySelectorAll('main button[aria-expanded]')).find(b => /bonus vocabulary/i.test(b.innerText));
        const bonusInitiallyCollapsed = bonusBtn?.getAttribute('aria-expanded') === 'false';
        if (bonusBtn) bonusBtn.click();
        await new Promise(r => setTimeout(r, 100));
        const bonusExpanded = bonusBtn?.getAttribute('aria-expanded') === 'true';

        // Scaffolding Decay rule & manual override + reset inside desktop unit outline
        const scaffoldingText = aside?.innerText || '';
        const hasScaffoldingRule = /Stage 1.*Romaji OFF.*Furigana ON/i.test(scaffoldingText);
        const romajiBtn = aside ? Array.from(aside.querySelectorAll('button')).find(b => /^romaji:/i.test((b.innerText || '').trim())) : null;
        let scaffoldingOverrideOk = false;
        if (romajiBtn) {
          const initialPressed = romajiBtn.getAttribute('aria-pressed');
          romajiBtn.click();
          await new Promise(r => setTimeout(r, 100));
          const afterPressed = romajiBtn.getAttribute('aria-pressed');
          const hasOverrideTag = /diubah manual/i.test(aside.innerText || '');
          const resetBtn = Array.from(aside.querySelectorAll('button')).find(b => /kembalikan ke default stage/i.test(b.innerText));
          if (resetBtn) {
            resetBtn.click();
            await new Promise(r => setTimeout(r, 100));
          }
          const restoredPressed = romajiBtn.getAttribute('aria-pressed');
          scaffoldingOverrideOk = initialPressed !== afterPressed && hasOverrideTag && restoredPressed === initialPressed;
        }

        // Phase-level completion advances cleanly from Phase 1 -> Phase 2 (?phase=grammar)
        const bar = document.querySelector('main [role="progressbar"]');
        const beforeVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);
        const completePhaseBtn = Array.from(document.querySelectorAll('main button')).find(b => /tandai bagian selesai/i.test(b.innerText) && !b.disabled);
        if (!completePhaseBtn) return { ok: false, reason: 'no complete phase btn', phaseCount, totalCoreItems };
        completePhaseBtn.click();
        await new Promise(r => setTimeout(r, 200));
        const afterPhaseVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);
        const urlAfterAdvance = window.location.search;
        const activeStepAfterAdvance = outlineNav?.querySelector('button[aria-current="step"]')?.getAttribute('aria-label') || '';

        return {
          ok:
            phaseCount === 4 &&
            siblingLinks.length > 0 &&
            siblingLinks.length <= 6 &&
            hasNo34UnitWall &&
            prereqReadable &&
            breadcrumbReadable &&
            totalCoreItems === 30 &&
            bonusInitiallyCollapsed &&
            bonusExpanded &&
            hasScaffoldingRule &&
            scaffoldingOverrideOk &&
            afterPhaseVal > beforeVal &&
            urlAfterAdvance.includes('phase=grammar'),
          phaseCount,
          siblingCount: siblingLinks.length,
          hasNo34UnitWall,
          prereqReadable,
          breadcrumbReadable,
          totalCoreItems,
          bonusInitiallyCollapsed,
          bonusExpanded,
          hasScaffoldingRule,
          scaffoldingOverrideOk,
          beforeVal,
          afterPhaseVal,
          urlAfterAdvance,
          activeStepAfterAdvance,
        };
      })()`,
    );

    // URL query reload retention (?phase=grammar) and invalid query fallback (?phase=invalid)
    await navigate(cdp, `${BASE_URL}/id/learn/s1-self-intro?phase=grammar`);
    await new Promise((r) => setTimeout(r, 200));
    const phaseReloadOk = await evalJs(
      cdp,
      `(() => {
        const current = document.querySelector('aside nav[aria-label="Navigasi Unit Phase"] button[aria-current="step"]');
        return Boolean(current && /2\\.\\s*Tata Bahasa/i.test(current.getAttribute('aria-label') || ''));
      })()`,
    );
    await navigate(cdp, `${BASE_URL}/id/learn/s1-self-intro?phase=invalid`);
    await new Promise((r) => setTimeout(r, 200));
    const phaseInvalidFallbackOk = await evalJs(
      cdp,
      `(() => {
        const current = document.querySelector('aside nav[aria-label="Navigasi Unit Phase"] button[aria-current="step"]');
        // Phase 1 was just completed, so first incomplete phase is Phase 2 (Tata Bahasa)
        return Boolean(current && /2\\.\\s*Tata Bahasa/i.test(current.getAttribute('aria-label') || ''));
      })()`,
    );

    // Navigate directly to Mini-Check phase and submit with Q1 wrong
    await navigate(cdp, `${BASE_URL}/id/learn/s1-self-intro?phase=mini-check`);
    await new Promise((r) => setTimeout(r, 250));
    const miniCheckSubmit = await evalJs(
      cdp,
      `(async () => {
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
        return {
          ok: statusText.length > 0 && /bank soal salah/i.test(statusText),
          questionCount: questionCards.length,
          mentionsWrongBank: /bank soal salah/i.test(statusText),
        };
      })()`,
    );

    // Empty-phase omission (sounds-rhythm has no grammar/kanji -> 3 phases) & Review Unit Phase 1 pattern map (stage-0-review)
    await navigate(cdp, `${BASE_URL}/id/learn/sounds-rhythm`);
    await new Promise((r) => setTimeout(r, 200));
    const emptyPhaseCheck = await evalJs(
      cdp,
      `(() => {
        const buttons = Array.from(document.querySelectorAll('aside nav[aria-label="Navigasi Unit Phase"] button'));
        const labels = buttons.map(b => b.getAttribute('aria-label') || '');
        return {
          count: buttons.length,
          hasNoGrammar: !labels.some(l => /tata bahasa|grammar/i.test(l)),
        };
      })()`,
    );
    await navigate(cdp, `${BASE_URL}/id/learn/stage-0-review`);
    await new Promise((r) => setTimeout(r, 200));
    const reviewUnitCheck = await evalJs(
      cdp,
      `(() => {
        const mainText = document.querySelector('main')?.innerText || '';
        const current = document.querySelector('aside nav[aria-label="Navigasi Unit Phase"] button[aria-current="step"]');
        return {
          hasPatternMapInPhase1: /peta pola/i.test(mainText),
          onPhase1: Boolean(current && /^1\\./.test(current.getAttribute('aria-label') || '')),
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
        const raw = localStorage.getItem('hibi.progress.v2') || '';
        const text = document.body.innerText;
        let streakCount = 0;
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch {}
        if (Array.isArray(parsed?.streak?.activeDates)) {
          streakCount = parsed.streak.activeDates.length;
        }
        return {
          streakCount,
          hasBackupControls: /export|ekspor/i.test(text) && /import|impor/i.test(text),
          hasDailyGoalSelector: /target harian|daily goal/i.test(text),
          hasFreezeInfo: /freeze|beku/i.test(text),
          hasBadgesSection: /lencana|badge/i.test(text),
          hasStreakUi: /streak|hari/i.test(text),
          rawLen: raw.length,
        };
      })()`,
    );

    // Check Units 2 & 3 render and allow phase-level completion
    const otherUnitsOk = [];
    for (const slug of ["n5-s2-u02-daily-verbs", "n5-s3-u01-i-na-adjectives"]) {
      await navigate(cdp, `${BASE_URL}/id/learn/${slug}`);
      await new Promise((r) => setTimeout(r, 200));
      const res = await evalJs(
        cdp,
        `(async () => {
          const bar = document.querySelector('main [role="progressbar"]');
          const beforeVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);
          const btn = Array.from(document.querySelectorAll('main button')).find(b => /tandai bagian selesai/i.test(b.innerText) && !b.disabled);
          if (btn) btn.click();
          await new Promise(r => setTimeout(r, 150));
          const afterVal = Number(bar?.getAttribute('aria-valuenow') ?? -1);
          return { beforeVal, afterVal, hasH1: !!document.querySelector('h1') };
        })()`,
      );
      otherUnitsOk.push({ slug, ...res });
    }

    record(
      "phased-unit-flow-and-wrong-bank",
      Boolean(
        unit1Check.ok &&
          phaseReloadOk &&
          phaseInvalidFallbackOk &&
          miniCheckSubmit.ok &&
          emptyPhaseCheck.count === 3 &&
          emptyPhaseCheck.hasNoGrammar &&
          reviewUnitCheck.hasPatternMapInPhase1 &&
          reviewUnitCheck.onPhase1 &&
          wrongPopulatedCheck.hasUnitWrongItem &&
          streakCheck.streakCount >= 1 &&
          streakCheck.rawLen > 0 &&
          otherUnitsOk.every((u) => u.hasH1 && u.afterVal > u.beforeVal),
      ),
      JSON.stringify({
        unit1Check,
        phaseReloadOk,
        phaseInvalidFallbackOk,
        miniCheckSubmit,
        emptyPhaseCheck,
        reviewUnitCheck,
        wrongPopulatedCheck,
        streakCount: streakCheck.streakCount,
        otherUnitsOk,
      }),
    );

    record(
      "progress-detail-and-backup-controls",
      Boolean(
        streakCheck.hasBackupControls &&
          streakCheck.hasDailyGoalSelector &&
          streakCheck.hasFreezeInfo &&
          streakCheck.hasBadgesSection,
      ),
      JSON.stringify(streakCheck),
    );

    // 8b. Desktop sidebar persistence, keyboard shortcuts, tooltips, live badges & nested active routes
    await setViewport(cdp, 1280, 720, false);
    await navigate(cdp, `${BASE_URL}/id?intro=1`);
    const landingNoSidebar = await evalJs(
      cdp,
      `!document.querySelector('aside[aria-label="Navigasi ruang belajar"]')`,
    );

    // Seed 2 due SRS cards + 2 unresolved wrong answers and clear sidebar collapsed preference
    await evalJs(
      cdp,
      `(() => {
        const raw = localStorage.getItem('hibi.progress.v2');
        const snap = raw ? JSON.parse(raw) : { schemaVersion: 2 };
        const past = '2025-01-01T00:00:00.000Z';
        snap.srsCards = {
          'kanji-n5-hito': { repetitions: 1, intervalDays: 1, easeFactor: 2.5, dueAt: past, lapses: 0 },
          'vocab-n5-watashi': { repetitions: 1, intervalDays: 1, easeFactor: 2.5, dueAt: past, lapses: 0 },
        };
        snap.wrongAnswers = {
          'e2e-w1': { questionId: 'e2e-w1', source: 'unit', wrongCount: 1, lastWrongAt: past, resolved: false },
          'e2e-w2': { questionId: 'e2e-w2', source: 'unit', wrongCount: 2, lastWrongAt: past, resolved: false },
        };
        localStorage.setItem('hibi.progress.v2', JSON.stringify(snap));
        localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '0');
        return true;
      })()`,
    );
    await navigate(cdp, `${BASE_URL}/id/learn`);
    await new Promise((r) => setTimeout(r, 250));
    const sidebarCheck = await evalJs(
      cdp,
      `(async () => {
        const aside = document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
        if (!aside) return { ok: false, reason: 'missing aside' };
        const expandedW = Math.round(aside.getBoundingClientRect().width);
        const reviewLink = aside.querySelector('a[href="/id/review"]');
        const wrongLink = aside.querySelector('a[href="/id/wrong-answers"]');
        const reviewBadgeOk = /2\\s+kartu jatuh tempo/i.test(reviewLink?.getAttribute('aria-label') || '');
        const wrongBadgeOk = /2\\s+soal belum selesai/i.test(wrongLink?.getAttribute('aria-label') || '');

        // Collapse via button
        const toggleBtn = aside.querySelector('button[aria-expanded]');
        toggleBtn?.click();
        await new Promise(r => setTimeout(r, 250));
        const collapsedW = Math.round(aside.getBoundingClientRect().width);
        const collapsedKey = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');
        const collapsedAria = toggleBtn?.getAttribute('aria-expanded');

        const kanaLink = aside.querySelector('a[href="/id/kana"]');
        const kanaRect = kanaLink?.getBoundingClientRect();
        const hasKanaAria = ((kanaLink?.getAttribute('aria-label') || '').trim()).length > 0;
        const navFitsWithoutScroll = (() => {
          const nav = aside.querySelector('nav');
          return nav ? nav.scrollHeight <= nav.clientHeight + 2 : false;
        })();

        return {
          expandedW,
          collapsedW,
          collapsedKey,
          collapsedAria,
          reviewBadgeOk,
          wrongBadgeOk,
          hasKanaAria,
          navFitsWithoutScroll,
          kanaCenter: kanaRect
            ? { x: Math.round(kanaRect.left + kanaRect.width / 2), y: Math.round(kanaRect.top + kanaRect.height / 2) }
            : null,
        };
      })()`,
    );

    // Real pointer hover via CDP verifies collapsed rail floating tooltip renders
    let tooltipShown = false;
    if (sidebarCheck.kanaCenter) {
      await cdp.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: sidebarCheck.kanaCenter.x,
        y: sidebarCheck.kanaCenter.y,
      });
      await new Promise((r) => setTimeout(r, 120));
      tooltipShown = Boolean(
        await evalJs(cdp, `Boolean(document.querySelector('[role="tooltip"]'))`),
      );
      await cdp.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: 600,
        y: 300,
      });
    }
    sidebarCheck.tooltipShown = tooltipShown;

    // Reload preserves collapsed rail
    await navigate(cdp, `${BASE_URL}/id/learn`);
    await new Promise((r) => setTimeout(r, 250));
    const sidebarReloadAndKeys = await evalJs(
      cdp,
      `(async () => {
        const aside = document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
        const reloadedCollapsedW = Math.round(aside?.getBoundingClientRect().width || 0);

        // '[' expands
        window.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
        await new Promise(r => setTimeout(r, 250));
        const afterBracketW = Math.round(aside?.getBoundingClientRect().width || 0);
        const afterBracketKey = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');

        // '[' inside an editable input must NOT toggle
        const inp = document.createElement('input');
        document.body.appendChild(inp);
        inp.focus();
        inp.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
        await new Promise(r => setTimeout(r, 150));
        const afterInputW = Math.round(aside?.getBoundingClientRect().width || 0);
        inp.remove();

        // Ctrl+\\ collapses
        window.dispatchEvent(new KeyboardEvent('keydown', { key: '\\\\', ctrlKey: true, bubbles: true }));
        await new Promise(r => setTimeout(r, 250));
        const afterCtrlBackslashW = Math.round(aside?.getBoundingClientRect().width || 0);
        const afterCtrlBackslashKey = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');

        // Restore expanded for subsequent checks
        localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '0');

        return {
          reloadedCollapsedW,
          afterBracketW,
          afterBracketKey,
          afterInputW,
          afterCtrlBackslashW,
          afterCtrlBackslashKey,
        };
      })()`,
    );

    // Nested route active highlight (/id/kanji/nichi -> Kanji)
    await navigate(cdp, `${BASE_URL}/id/kanji/nichi`);
    await new Promise((r) => setTimeout(r, 200));
    const nestedActiveOk = await evalJs(
      cdp,
      `document.querySelector('aside a[href="/id/kanji"]')?.getAttribute('aria-current') === 'page'`,
    );

    record(
      "desktop-sidebar-persistence-keys-badges",
      Boolean(
        landingNoSidebar &&
          sidebarCheck.expandedW >= 220 &&
          sidebarCheck.collapsedW <= 80 &&
          sidebarCheck.collapsedKey === "1" &&
          sidebarCheck.collapsedAria === "false" &&
          sidebarCheck.reviewBadgeOk &&
          sidebarCheck.wrongBadgeOk &&
          sidebarCheck.tooltipShown &&
          sidebarCheck.hasKanaAria &&
          sidebarCheck.navFitsWithoutScroll &&
          sidebarReloadAndKeys.reloadedCollapsedW <= 80 &&
          sidebarReloadAndKeys.afterBracketW >= 220 &&
          sidebarReloadAndKeys.afterBracketKey === "0" &&
          sidebarReloadAndKeys.afterInputW >= 220 &&
          sidebarReloadAndKeys.afterCtrlBackslashW <= 80 &&
          sidebarReloadAndKeys.afterCtrlBackslashKey === "1" &&
          nestedActiveOk,
      ),
      JSON.stringify({ landingNoSidebar, sidebarCheck, sidebarReloadAndKeys, nestedActiveOk }),
    );

    // 8c. Learning Home, Curriculum Accordion, skip Stage 0 & Kana Reference Bank (id & en)
    await navigate(cdp, `${BASE_URL}/id/learn`);
    await new Promise((r) => setTimeout(r, 250));
    const learnHomeId = await evalJs(
      cdp,
      `(() => {
        const mainText = document.querySelector('main')?.innerText || '';
        const unitLinks = document.querySelectorAll('main a[href^="/id/learn/"]').length;
        const hasWrongShortcut = /bank soal salah|perbaiki jawaban salah/i.test(mainText);
        const hasSummaryStrip = /streak/i.test(mainText) && /progres/i.test(mainText);
        const no34UnitWall = unitLinks <= 10;
        const noWrapperStageCollision = !/Tahap 1:\\s*Kana|Stage 1:\\s*Kana/i.test(mainText);
        return { unitLinks, hasWrongShortcut, hasSummaryStrip, no34UnitWall, noWrapperStageCollision };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/en/learn`);
    await new Promise((r) => setTimeout(r, 200));
    const learnHomeEn = await evalJs(
      cdp,
      `(() => {
        const mainText = document.querySelector('main')?.innerText || '';
        const unitLinks = document.querySelectorAll('main a[href^="/en/learn/"]').length;
        return {
          hasActiveStage: /active stage/i.test(mainText),
          hasWrongShortcut: /wrong-answer bank|review wrong/i.test(mainText),
          hasSummaryStrip: /streak/i.test(mainText) && /progress/i.test(mainText),
          no34UnitWall: unitLinks <= 10,
          noWrapperStageCollision: !/Stage 1:\\s*Kana/i.test(mainText),
        };
      })()`,
    );

    // Reset unit progress temporarily to verify Stage 0 default expansion + skip Stage 0 CTA on /id/n5 & /en/n5
    const savedProgressBackup = await evalJs(cdp, `localStorage.getItem('hibi.progress.v2')`);
    await evalJs(
      cdp,
      `(() => {
        const snap = JSON.parse(localStorage.getItem('hibi.progress.v2') || '{}');
        snap.unitProgress = {};
        localStorage.setItem('hibi.progress.v2', JSON.stringify(snap));
        return true;
      })()`,
    );
    await navigate(cdp, `${BASE_URL}/id/n5`);
    await new Promise((r) => setTimeout(r, 250));
    const curriculumId = await evalJs(
      cdp,
      `(async () => {
        const stages = Array.from(document.querySelectorAll('[data-stage-id]'));
        const triggers = stages.map(s => s.querySelector('button[aria-expanded]'));
        const expandedBefore = triggers.map(t => t?.getAttribute('aria-expanded'));
        const skipLink = Array.from(document.querySelectorAll('main a')).find(a => /lewati stage 0/i.test(a.innerText));
        if (skipLink) skipLink.click();
        await new Promise(r => setTimeout(r, 200));
        const stage1ExpandedAfter = triggers[1]?.getAttribute('aria-expanded') === 'true';
        const refCardWallAbsent = document.querySelectorAll('main a[href="/id/kanji"], main a[href="/id/vocab"], main a[href="/id/bunpou"]').length <= 1;
        return {
          stageCount: stages.length,
          onlyStage0Initially: expandedBefore[0] === 'true' && expandedBefore.slice(1).every(v => v === 'false'),
          hasSkipLink: Boolean(skipLink),
          stage1ExpandedAfter,
          refCardWallAbsent,
        };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/en/n5`);
    await new Promise((r) => setTimeout(r, 200));
    const curriculumEn = await evalJs(
      cdp,
      `(async () => {
        const stages = Array.from(document.querySelectorAll('[data-stage-id]'));
        const triggers = stages.map(s => s.querySelector('button[aria-expanded]'));
        const expandedBefore = triggers.map(t => t?.getAttribute('aria-expanded'));
        const skipLink = Array.from(document.querySelectorAll('main a')).find(a => /skip stage 0/i.test(a.innerText));
        if (skipLink) skipLink.click();
        await new Promise(r => setTimeout(r, 180));
        const stage1ExpandedAfter = triggers[1]?.getAttribute('aria-expanded') === 'true';
        const refCardWallAbsent = document.querySelectorAll('main a[href="/en/kanji"], main a[href="/en/vocab"], main a[href="/en/bunpou"]').length <= 1;
        return {
          hasStages: stages.length === 7,
          onlyStage0Initially: expandedBefore[0] === 'true' && expandedBefore.slice(1).every(v => v === 'false'),
          hasSkipEn: Boolean(skipLink),
          stage1ExpandedAfter,
          refCardWallAbsent,
        };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/id/kana`);
    await new Promise((r) => setTimeout(r, 200));
    const kanaId = await evalJs(
      cdp,
      `(() => {
        const text = document.body.innerText;
        const bars = document.querySelectorAll('main [role="progressbar"]');
        return {
          hasRefBank: /bank referensi/i.test(text),
          hasStage0Link: Boolean(document.querySelector('main a[href^="/id/learn/"]')),
          barCount: bars.length,
        };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/en/kana`);
    await new Promise((r) => setTimeout(r, 200));
    const kanaEn = await evalJs(
      cdp,
      `(() => {
        const text = document.body.innerText;
        return {
          hasRefBank: /reference bank/i.test(text),
          hasStage0Link: Boolean(document.querySelector('main a[href^="/en/learn/"]')),
          barCount: document.querySelectorAll('main [role="progressbar"]').length,
        };
      })()`,
    );

    // Restore progress snapshot
    if (savedProgressBackup) {
      await evalJs(cdp, `localStorage.setItem('hibi.progress.v2', ${JSON.stringify(savedProgressBackup)})`);
    }

    record(
      "learning-home-curriculum-kana-bilingual",
      Boolean(
        learnHomeId.hasWrongShortcut &&
          learnHomeId.hasSummaryStrip &&
          learnHomeId.no34UnitWall &&
          learnHomeId.noWrapperStageCollision &&
          learnHomeEn.hasActiveStage &&
          learnHomeEn.hasWrongShortcut &&
          learnHomeEn.hasSummaryStrip &&
          learnHomeEn.no34UnitWall &&
          learnHomeEn.noWrapperStageCollision &&
          curriculumId.stageCount === 7 &&
          curriculumId.onlyStage0Initially &&
          curriculumId.hasSkipLink &&
          curriculumId.stage1ExpandedAfter &&
          curriculumId.refCardWallAbsent &&
          curriculumEn.hasStages &&
          curriculumEn.onlyStage0Initially &&
          curriculumEn.hasSkipEn &&
          curriculumEn.stage1ExpandedAfter &&
          curriculumEn.refCardWallAbsent &&
          kanaId.hasRefBank &&
          kanaId.hasStage0Link &&
          kanaId.barCount >= 2 &&
          kanaEn.hasRefBank &&
          kanaEn.hasStage0Link &&
          kanaEn.barCount >= 2,
      ),
      JSON.stringify({ learnHomeId, learnHomeEn, curriculumId, curriculumEn, kanaId, kanaEn }),
    );

    // 8d. Focus Mode: mock exam (hidden during running, restored on intro & results) and SRS review (auto-collapse on active queue, restored on empty)
    await setViewport(cdp, 1280, 720, false);
    await evalJs(cdp, `localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '0')`);
    await navigate(cdp, `${BASE_URL}/id/exams/jlpt-n5-mini`);
    await new Promise((r) => setTimeout(r, 250));
    const examFocusCheck = await evalJs(
      cdp,
      `(async () => {
        const hasSidebarOnIntro = Boolean(document.querySelector('aside[aria-label="Navigasi ruang belajar"]'));
        const startBtn = Array.from(document.querySelectorAll('main button')).find(b => /mulai sekarang/i.test(b.innerText));
        if (!startBtn) return { ok: false, reason: 'no start button' };
        startBtn.click();
        await new Promise(r => setTimeout(r, 250));

        const sidebarHiddenWhileRunning = !document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
        const hasExitToExams = Boolean(document.querySelector('header a[href="/id/exams"]'));
        const searchHiddenWhileRunning = !Array.from(document.querySelectorAll('header button')).some(b => /cari|search/i.test(b.getAttribute('aria-label') || b.innerText || ''));
        const showNavBtn = Array.from(document.querySelectorAll('header button')).find(b => /tampilkan navigasi/i.test(b.innerText));
        const prefWhileRunning = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');

        // Temporarily show navigation, then hide again — persisted preference must remain '0'
        let tempRestoreOk = false;
        if (showNavBtn) {
          showNavBtn.click();
          await new Promise(r => setTimeout(r, 150));
          const tempAside = document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
          tempRestoreOk = Boolean(tempAside && tempAside.getBoundingClientRect().width >= 220);
          window.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true }));
          await new Promise(r => setTimeout(r, 150));
        }

        // Advance through sections by jumping to last question -> Tinjau Sesi -> next/submit
        let submitted = false;
        for (let step = 0; step < 16; step += 1) {
          const submitBtn = Array.from(document.querySelectorAll('main button')).find(b => /kirim & lihat hasil/i.test(b.innerText));
          if (submitBtn) {
            submitBtn.click();
            await new Promise(r => setTimeout(r, 250));
            submitted = true;
            break;
          }
          const nextSecBtn = Array.from(document.querySelectorAll('main button')).find(b => /lanjut ke sesi berikutnya/i.test(b.innerText));
          if (nextSecBtn) {
            nextSecBtn.click();
            await new Promise(r => setTimeout(r, 150));
            continue;
          }
          const reviewSecBtn = Array.from(document.querySelectorAll('main button')).find(b => /tinjau sesi/i.test(b.innerText));
          if (reviewSecBtn) {
            reviewSecBtn.click();
            await new Promise(r => setTimeout(r, 150));
            continue;
          }
          const jumper = document.querySelector('main [aria-label="Lompat ke nomor soal"]');
          const jumpButtons = jumper ? Array.from(jumper.querySelectorAll('button')) : [];
          if (jumpButtons.length > 0) {
            jumpButtons[jumpButtons.length - 1].click();
            await new Promise(r => setTimeout(r, 120));
            continue;
          }
          break;
        }

        const restoredAside = document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
        const restoredW = Math.round(restoredAside?.getBoundingClientRect().width || 0);
        const prefAfterSubmit = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');
        try { sessionStorage.clear(); } catch {}

        return {
          hasSidebarOnIntro,
          sidebarHiddenWhileRunning,
          hasExitToExams,
          searchHiddenWhileRunning,
          tempRestoreOk,
          submitted,
          restoredW,
          prefWhileRunning,
          prefAfterSubmit,
        };
      })()`,
    );

    // Active SRS review auto-collapses without corrupting persisted '0', restores when queue completes
    await evalJs(
      cdp,
      `(() => {
        const snap = JSON.parse(localStorage.getItem('hibi.progress.v2') || '{}');
        const past = '2025-01-01T00:00:00.000Z';
        snap.srsCards = {
          'kanji-n5-hito': { repetitions: 1, intervalDays: 1, easeFactor: 2.5, dueAt: past, lapses: 0 },
        };
        localStorage.setItem('hibi.progress.v2', JSON.stringify(snap));
        localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '0');
        return true;
      })()`,
    );
    await navigate(cdp, `${BASE_URL}/id/review`);
    await new Promise((r) => setTimeout(r, 250));
    const reviewFocusCheck = await evalJs(
      cdp,
      `(async () => {
        const aside = document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
        const activeW = Math.round(aside?.getBoundingClientRect().width || 0);
        const hasBackHome = Boolean(document.querySelector('header a[href="/id/learn"]'));
        const showNavBtn = Array.from(document.querySelectorAll('header button')).find(b => /tampilkan navigasi/i.test(b.innerText));
        const prefDuringReview = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');

        // Reveal and rate card Good to empty queue
        const revealBtn = Array.from(document.querySelectorAll('main button')).find(b => /tampilkan jawaban|lihat jawaban/i.test(b.innerText));
        if (revealBtn) revealBtn.click();
        await new Promise(r => setTimeout(r, 150));
        const goodBtn = Array.from(document.querySelectorAll('main button')).find(b => /baik|good/i.test(b.innerText));
        if (goodBtn) goodBtn.click();
        await new Promise(r => setTimeout(r, 250));

        const afterEmptyW = Math.round(aside?.getBoundingClientRect().width || 0);
        const prefAfterEmpty = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');

        return {
          activeW,
          hasBackHome,
          hasShowNavBtn: Boolean(showNavBtn),
          prefDuringReview,
          afterEmptyW,
          prefAfterEmpty,
        };
      })()`,
    );

    // Verify exam Focus Mode preserves persisted collapsed ('1') preference
    await evalJs(cdp, `localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '1')`);
    await navigate(cdp, `${BASE_URL}/id/exams/jlpt-n5-mini`);
    await new Promise((r) => setTimeout(r, 200));
    const examCollapsedPrefCheck = await evalJs(
      cdp,
      `(async () => {
        const introW = Math.round(document.querySelector('aside[aria-label="Navigasi ruang belajar"]')?.getBoundingClientRect().width || 0);
        const startBtn = Array.from(document.querySelectorAll('main button')).find(b => /mulai sekarang/i.test(b.innerText));
        startBtn?.click();
        await new Promise(r => setTimeout(r, 200));
        const hiddenWhileRunning = !document.querySelector('aside[aria-label="Navigasi ruang belajar"]');
        const prefDuring = localStorage.getItem('hibi.ui.sidebarCollapsed.v1');
        try { sessionStorage.clear(); } catch {}
        return { introW, hiddenWhileRunning, prefDuring };
      })()`,
    );
    await navigate(cdp, `${BASE_URL}/id/exams/jlpt-n5-mini`);
    await new Promise((r) => setTimeout(r, 200));
    const examCollapsedAfterReloadW = await evalJs(
      cdp,
      `Math.round(document.querySelector('aside[aria-label="Navigasi ruang belajar"]')?.getBoundingClientRect().width || 0)`,
    );
    await evalJs(cdp, `localStorage.setItem('hibi.ui.sidebarCollapsed.v1', '0')`);

    record(
      "focus-mode-exam-and-review",
      Boolean(
        examFocusCheck.hasSidebarOnIntro &&
          examFocusCheck.sidebarHiddenWhileRunning &&
          examFocusCheck.hasExitToExams &&
          examFocusCheck.searchHiddenWhileRunning &&
          examFocusCheck.tempRestoreOk &&
          examFocusCheck.submitted &&
          examFocusCheck.restoredW >= 220 &&
          examFocusCheck.prefWhileRunning === "0" &&
          examFocusCheck.prefAfterSubmit === "0" &&
          examCollapsedPrefCheck.introW <= 80 &&
          examCollapsedPrefCheck.hiddenWhileRunning &&
          examCollapsedPrefCheck.prefDuring === "1" &&
          examCollapsedAfterReloadW <= 80 &&
          reviewFocusCheck.activeW <= 80 &&
          reviewFocusCheck.hasBackHome &&
          reviewFocusCheck.hasShowNavBtn &&
          reviewFocusCheck.prefDuringReview === "0" &&
          reviewFocusCheck.afterEmptyW >= 220 &&
          reviewFocusCheck.prefAfterEmpty === "0",
      ),
      JSON.stringify({ examFocusCheck, examCollapsedPrefCheck, examCollapsedAfterReloadW, reviewFocusCheck }),
    );

    // 9. Desktop (1280x720, 1440x900) & Mobile (390x844, 320x568) layout, 5-slot bottom bar, More drawer, overflow & >=44px touch targets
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
      { label: "desktop-1280", width: 1280, height: 720, mobile: false },
      { label: "desktop-1440", width: 1440, height: 900, mobile: false },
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
                const moreBtn = nav.querySelector('button[aria-haspopup="dialog"]');
                const slots = [...links, ...(moreBtn ? [moreBtn] : [])];
                const clipped = slots.some(el => {
                  const r = el.getBoundingClientRect();
                  return r.left < -1 || r.right > window.innerWidth + 1 || r.height < 44;
                });
                const labelClipped = slots.some(el => {
                  const spans = Array.from(el.querySelectorAll('span'));
                  const labelSpan = spans[spans.length - 1];
                  return labelSpan ? labelSpan.scrollWidth > labelSpan.clientWidth + 1 : false;
                });
                const hasSafeAreaClass = (nav.className || '').includes('safe-area-inset-bottom');
                bottomNav = {
                  ok: links.length === 4 && Boolean(moreBtn) && slots.length === 5 && nr.height > 0 && !clipped && !labelClipped && hasSafeAreaClass,
                  count: slots.length,
                  linkCount: links.length,
                  hasMore: Boolean(moreBtn),
                  hasSafeAreaClass,
                  navHeight: Math.round(nr.height),
                  clipped,
                  labelClipped,
                  minLinkH: Math.round(Math.min(...slots.map(el => el.getBoundingClientRect().height))),
                };
              }
            }

            const smallTargets = [];
            if (${vp.mobile}) {
              const els = document.querySelectorAll('main button, main a[href], header button, header a[href], nav[aria-label="Navigasi seluler"] a[href], nav[aria-label="Navigasi seluler"] button');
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
        ? `${auditRoutes.length} routes x 4 viewports (1280/1440/390/320)`
        : overflowIssues.join("; "),
    );
    record(
      "basic-accessibility-audit",
      a11yIssues.length === 0,
      a11yIssues.length === 0
        ? `${auditRoutes.length} routes x 4 viewports`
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

    // 9b. Mobile More drawer & Mobile Unit Outline Sheet (390x844)
    await setViewport(cdp, 390, 844, true);
    await navigate(cdp, `${BASE_URL}/id/learn`);
    await new Promise((r) => setTimeout(r, 250));
    const mobileDrawerCheck = await evalJs(
      cdp,
      `(async () => {
        const moreBtn = document.querySelector('nav[aria-label="Navigasi seluler"] button[aria-haspopup="dialog"]');
        if (!moreBtn) return { ok: false, reason: 'missing More trigger' };
        moreBtn.click();
        await new Promise(r => setTimeout(r, 200));
        const dialog = document.querySelector('[role="dialog"]');
        if (!dialog) return { ok: false, reason: 'More dialog did not open' };
        const requiredHrefs = [
          '/id/kana',
          '/id/wrong-answers',
          '/id/kanji',
          '/id/vocab',
          '/id/bunpou',
          '/id/dokkai',
          '/id/choukai',
          '/id/progress',
        ];
        const missingHrefs = requiredHrefs.filter(h => !dialog.querySelector(\`a[href="\${h}"]\`));
        const overflowInside = dialog.scrollWidth > dialog.clientWidth + 1;
        const smallControls = Array.from(dialog.querySelectorAll('a[href], button')).filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.height < 44;
        }).length;
        const hasScopeNote = /scaffolding decay/i.test(dialog.innerText);
        const hasPreferencesControls =
          /bantuan baca/i.test(dialog.innerText) &&
          /bahasa/i.test(dialog.innerText) &&
          /akun/i.test(dialog.innerText);

        // Close button closes & restores focus to More trigger
        const closeBtn = dialog.querySelector('button[aria-label*="Tutup"]');
        closeBtn?.click();
        await new Promise(r => setTimeout(r, 150));
        const closedOnCloseBtn = !document.querySelector('[role="dialog"]');
        const focusRestoredOnCloseBtn = document.activeElement === moreBtn;

        // Re-open, then Escape restores focus to More trigger
        moreBtn.click();
        await new Promise(r => setTimeout(r, 150));
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await new Promise(r => setTimeout(r, 150));
        const closedOnEsc = !document.querySelector('[role="dialog"]');
        const focusRestoredOnEsc = document.activeElement === moreBtn;

        // Backdrop click closes & restores focus
        moreBtn.click();
        await new Promise(r => setTimeout(r, 150));
        const dialog2 = document.querySelector('[role="dialog"]');
        const backdrop = dialog2?.parentElement;
        if (backdrop) {
          backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }
        await new Promise(r => setTimeout(r, 150));
        const closedOnBackdrop = !document.querySelector('[role="dialog"]');
        const focusRestoredOnBackdrop = document.activeElement === moreBtn;

        // Open again and tap Kana destination
        moreBtn.click();
        await new Promise(r => setTimeout(r, 150));
        const kanaLink = document.querySelector('[role="dialog"] a[href="/id/kana"]');
        kanaLink?.click();
        await new Promise(r => setTimeout(r, 350));

        return {
          missingHrefs,
          overflowInside,
          smallControls,
          hasScopeNote,
          hasPreferencesControls,
          closedOnCloseBtn,
          focusRestoredOnCloseBtn,
          closedOnEsc,
          focusRestoredOnEsc,
          closedOnBackdrop,
          focusRestoredOnBackdrop,
          navigatedPath: window.location.pathname,
          closedAfterNav: !document.querySelector('[role="dialog"]'),
        };
      })()`,
    );

    await navigate(cdp, `${BASE_URL}/id/learn/s1-self-intro`);
    await new Promise((r) => setTimeout(r, 250));
    const mobileUnitCheck = await evalJs(
      cdp,
      `(async () => {
        const stepper = document.querySelector('main nav[aria-label="Tahapan belajar unit"]');
        const stepCount = stepper ? stepper.querySelectorAll('button').length : 0;
        const outlineBtn = Array.from(document.querySelectorAll('main button[aria-haspopup="dialog"]')).find(b => /tahap & bantuan/i.test(b.innerText));
        if (!outlineBtn) return { stepCount, outlineOpened: false };
        outlineBtn.click();
        await new Promise(r => setTimeout(r, 180));
        const dialog = document.querySelector('[role="dialog"]');
        const hasScaffoldingInSheet = Boolean(dialog && /scaffolding decay/i.test(dialog.innerText));
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await new Promise(r => setTimeout(r, 120));
        return {
          stepCount,
          outlineOpened: Boolean(dialog),
          hasScaffoldingInSheet,
          closedOnEsc: !document.querySelector('[role="dialog"]'),
          focusRestored: document.activeElement === outlineBtn,
        };
      })()`,
    );

    record(
      "mobile-more-drawer-and-unit-sheet",
      Boolean(
        mobileDrawerCheck.missingHrefs?.length === 0 &&
          !mobileDrawerCheck.overflowInside &&
          mobileDrawerCheck.smallControls === 0 &&
          mobileDrawerCheck.hasScopeNote &&
          mobileDrawerCheck.hasPreferencesControls &&
          mobileDrawerCheck.closedOnCloseBtn &&
          mobileDrawerCheck.focusRestoredOnCloseBtn &&
          mobileDrawerCheck.closedOnEsc &&
          mobileDrawerCheck.focusRestoredOnEsc &&
          mobileDrawerCheck.closedOnBackdrop &&
          mobileDrawerCheck.focusRestoredOnBackdrop &&
          mobileDrawerCheck.navigatedPath === "/id/kana" &&
          mobileDrawerCheck.closedAfterNav &&
          mobileUnitCheck.stepCount === 4 &&
          mobileUnitCheck.outlineOpened &&
          mobileUnitCheck.hasScaffoldingInSheet &&
          mobileUnitCheck.closedOnEsc &&
          mobileUnitCheck.focusRestored,
      ),
      JSON.stringify({ mobileDrawerCheck, mobileUnitCheck }),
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
