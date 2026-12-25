import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";

const ROOT = process.cwd();
const SRC_ROOT = path.join(ROOT, "src");
const CACHE_DIR = path.join(ROOT, ".cache", "edrdg");
const KANJIVG_DIR = path.join(ROOT, "public", "kanjivg");
const MANIFEST_DIR = path.join(ROOT, "scripts", "data");

const DEFAULT_KANJI_MANIFEST = path.join(MANIFEST_DIR, "n4-s1-kanji-manifest.json");
const DEFAULT_VOCAB_MANIFEST = path.join(MANIFEST_DIR, "n4-s1-vocab-manifest.json");
const DEFAULT_REPORT_PATH = path.join(MANIFEST_DIR, "n4-s1-import-report.json");
const DEFAULT_KANJI_OUT = path.join(ROOT, "src/data/kanji-n4-s1-imported.ts");
const DEFAULT_VOCAB_OUT = path.join(ROOT, "src/data/vocab-n4-s1-imported.ts");

function readArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return path.resolve(ROOT, process.argv[idx + 1]);
  }
  return fallback;
}

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function slugify(romaji, fallbackIdx) {
  const clean = romaji
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || `item-${fallbackIdx}`;
}

function inspectSvgOnDisk(char) {
  const hex = char.codePointAt(0).toString(16).padStart(5, "0");
  const svgPath = path.join(KANJIVG_DIR, `${hex}.svg`);
  if (!existsSync(svgPath)) return { hex, exists: false, strokeCount: null };
  const raw = readFileSync(svgPath, "utf8");
  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, "");
  const pathTags = withoutComments.match(/<path\b[^>]*>/g) ?? [];
  return { hex, exists: true, strokeCount: pathTags.length };
}

function resolveTsTarget(basePath) {
  for (const candidate of [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    path.join(basePath, "index.ts"),
  ]) {
    if (existsSync(candidate) && candidate.endsWith(".ts")) {
      return candidate;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = resolveTsTarget(path.join(SRC_ROOT, specifier.slice(2)));
      if (target) {
        return { url: pathToFileURL(target).href, shortCircuit: true };
      }
    }
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const target = resolveTsTarget(path.resolve(parentDir, specifier));
      if (target) {
        return { url: pathToFileURL(target).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".ts")) {
      const source = readFileSync(fileURLToPath(url), "utf8");
      const transpiled = stripTypeScriptTypes(source, { mode: "strip" });
      return { format: "module", source: transpiled, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

async function loadExistingN5Inventory() {
  const { KANJI_N5 } = await import("@/data/kanji-n5");
  const { VOCAB_N5 } = await import("@/data/vocab-n5");
  const { getKanjiSlug, getVocabSlug } = await import("@/lib/content/routes");

  return {
    n5KanjiChars: new Set(KANJI_N5.map((entry) => entry.char)),
    n5KanjiSlugs: new Set(KANJI_N5.map((entry) => getKanjiSlug(entry))),
    n5VocabWords: new Set(VOCAB_N5.map((entry) => entry.word)),
    n5VocabSlugs: new Set(VOCAB_N5.map((entry) => getVocabSlug(entry))),
  };
}

function parseKanjidic2(xmlText, targetChars) {
  if (!xmlText.includes("kanjidic2") || !xmlText.includes("KANJIDIC")) {
    throw new Error("KANJIDIC2 XML is missing expected KANJIDIC2 header.");
  }
  const map = new Map();
  const charBlockRe = /<character>([\s\S]*?)<\/character>/g;
  let match;
  while ((match = charBlockRe.exec(xmlText)) !== null) {
    const block = match[1];
    const litMatch = block.match(/<literal>([\s\S]*?)<\/literal>/);
    if (!litMatch) continue;
    const literal = litMatch[1].trim();
    if (!targetChars.has(literal)) continue;

    const ucsMatch = block.match(/<cp_value cp_type="ucs">([0-9a-fA-F]+)<\/cp_value>/);
    const strokeMatch = block.match(/<stroke_count>(\d+)<\/stroke_count>/);
    const onyomi = [...block.matchAll(/<reading r_type="ja_on">([^<]+)<\/reading>/g)].map((m) => m[1].trim());
    const kunyomi = [...block.matchAll(/<reading r_type="ja_kun">([^<]+)<\/reading>/g)].map((m) => m[1].trim());
    const meaningsEn = [...block.matchAll(/<meaning>([^<]+)<\/meaning>/g)].map((m) =>
      decodeXmlEntities(m[1].trim()),
    );

    map.set(literal, {
      char: literal,
      codepoint: ucsMatch
        ? ucsMatch[1].toLowerCase().padStart(5, "0")
        : literal.codePointAt(0).toString(16).padStart(5, "0"),
      strokeCount: strokeMatch ? Number.parseInt(strokeMatch[1], 10) : 0,
      onyomi,
      kunyomi,
      meaningsEn,
    });
  }
  return map;
}

function normalizeVocabRows(vocabManifest) {
  const rows = [];
  for (const [unitId, group] of Object.entries(vocabManifest)) {
    const buckets = Array.isArray(group)
      ? { core: group, bonus: [] }
      : { core: group.core ?? [], bonus: group.bonus ?? [] };
    for (const bucket of ["core", "bonus"]) {
      for (const row of buckets[bucket]) {
        const [word, reading, romaji, partOfSpeech, meaningId, meaningEnFallback, slugOverride, jmdictLookupWord] = row;
        rows.push({
          unitId,
          bucket,
          word,
          reading,
          romaji,
          partOfSpeech,
          meaningId,
          meaningEnFallback,
          slugOverride,
          jmdictLookupWord,
        });
      }
    }
  }
  return rows;
}

function parseJmdict(xmlText, neededWords, neededReadings) {
  if (!xmlText.includes("JMdict") || !xmlText.includes("<entry>")) {
    throw new Error("JMdict XML is missing expected JMdict header.");
  }
  const byWordReading = new Map();
  const byWord = new Map();
  const byReading = new Map();
  const entryRe = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = entryRe.exec(xmlText)) !== null) {
    const block = match[1];
    const kebs = [...block.matchAll(/<keb>([^<]+)<\/keb>/g)].map((m) => decodeXmlEntities(m[1].trim()));
    const rebs = [...block.matchAll(/<reb>([^<]+)<\/reb>/g)].map((m) => decodeXmlEntities(m[1].trim()));

    const wordHit = kebs.some((k) => neededWords.has(k));
    const rebHit = kebs.length === 0 && rebs.some((r) => neededReadings.has(r));
    const anyRebHit = rebs.some((r) => neededReadings.has(r));
    if (!wordHit && !rebHit && !anyRebHit) continue;

    const seqMatch = block.match(/<ent_seq>(\d+)<\/ent_seq>/);
    const entSeq = seqMatch ? seqMatch[1] : "";

    const glosses = [...block.matchAll(/<gloss>([^<]+)<\/gloss>/g)]
      .map((m) => decodeXmlEntities(m[1].trim()))
      .filter((g) => g.length > 0 && g.length <= 42);
    const meaningEn = Array.from(new Set(glosses)).slice(0, 3).join(", ");
    if (!meaningEn) continue;

    const isKanaOnly = kebs.length === 0;
    const info = { entSeq, kebs, rebs, meaningEn, isKanaOnly };
    for (const k of kebs) {
      if (!byWord.has(k)) byWord.set(k, info);
      for (const r of rebs) {
        const key = `${k}::${r}`;
        if (!byWordReading.has(key)) byWordReading.set(key, info);
      }
    }
    for (const r of rebs) {
      // Prefer kana-only dictionary entries when indexing by reading alone.
      if (!byReading.has(r) || (isKanaOnly && !byReading.get(r).isKanaOnly)) {
        byReading.set(r, info);
      }
    }
  }
  return { byWordReading, byWord, byReading };
}

function makeDraftExample(word, reading, romaji, meaningEn) {
  return {
    segments: [
      { surface: word, reading, romaji },
      { surface: "。", romaji: "." },
    ],
    translation: {
      id: `[DRAFT] ${word} — lengkapi contoh kontekstual pada file overlay unit.`,
      en: `[DRAFT] ${meaningEn}.`,
    },
  };
}

async function main() {
  const kanjiManifestPath = readArg("--kanji-manifest", DEFAULT_KANJI_MANIFEST);
  const vocabManifestPath = readArg("--vocab-manifest", DEFAULT_VOCAB_MANIFEST);
  const reportPath = readArg("--report", DEFAULT_REPORT_PATH);
  const kanjiOutPath = readArg("--kanji-out", DEFAULT_KANJI_OUT);
  const vocabOutPath = readArg("--vocab-out", DEFAULT_VOCAB_OUT);
  const importedAt = new Date().toISOString().slice(0, 10);

  const kanjidicGz = path.join(CACHE_DIR, "kanjidic2.xml.gz");
  const jmdictGz = path.join(CACHE_DIR, "JMdict_e.gz");
  if (!existsSync(kanjidicGz) || !existsSync(jmdictGz)) {
    throw new Error(
      `Missing local EDRDG cache in ${CACHE_DIR}. Expected both kanjidic2.xml.gz and JMdict_e.gz.`,
    );
  }

  const kanjiManifest = JSON.parse(readFileSync(kanjiManifestPath, "utf8"));
  const vocabManifest = JSON.parse(readFileSync(vocabManifestPath, "utf8"));
  const flatVocab = normalizeVocabRows(vocabManifest);
  const { n5KanjiChars, n5KanjiSlugs, n5VocabWords, n5VocabSlugs } = await loadExistingN5Inventory();

  // Validate vocab uniqueness and core-kanji anchoring before emitting anything.
  const seenWords = new Set();
  const seenVocabSlugs = new Set(n5VocabSlugs);
  const coreVocabRows = flatVocab.filter((v) => v.bucket === "core");
  const vocabEntriesPlan = [];
  flatVocab.forEach((v, idx) => {
    if (n5VocabWords.has(v.word)) {
      throw new Error(`Vocab word "${v.word}" already exists in N5.`);
    }
    if (seenWords.has(v.word)) {
      throw new Error(`Duplicate vocab word "${v.word}" inside n4-s1 manifest.`);
    }
    seenWords.add(v.word);

    const slug = v.slugOverride ? v.slugOverride : slugify(v.romaji, idx);
    if (seenVocabSlugs.has(slug)) {
      throw new Error(
        `Vocab slug "${slug}" for "${v.word}" collides with an existing N5 or n4-s1 slug. Add a slugOverride.`,
      );
    }
    seenVocabSlugs.add(slug);
    vocabEntriesPlan.push({ ...v, slug, id: `vocab-n4-${slug}` });
  });

  const seenKanjiChars = new Set();
  const seenKanjiSlugs = new Set(n5KanjiSlugs);
  for (const item of kanjiManifest) {
    if (n5KanjiChars.has(item.char)) {
      throw new Error(`Kanji "${item.char}" already exists in N5.`);
    }
    if (seenKanjiChars.has(item.char)) {
      throw new Error(`Duplicate kanji "${item.char}" inside n4-s1 manifest.`);
    }
    seenKanjiChars.add(item.char);

    if (seenKanjiSlugs.has(item.slug)) {
      throw new Error(
        `Kanji slug "${item.slug}" for "${item.char}" collides with an existing N5 or n4-s1 slug.`,
      );
    }
    seenKanjiSlugs.add(item.slug);

    const anchored = coreVocabRows.some((v) => v.word.includes(item.char));
    if (!anchored) {
      throw new Error(`Kanji "${item.char}" does not appear in any n4-s1 Core Vocabulary word.`);
    }
  }

  console.log("[import-n4] Reading local KANJIDIC2 cache...");
  const kanjidicXml = gunzipSync(readFileSync(kanjidicGz)).toString("utf8");
  const kanjidicMap = parseKanjidic2(kanjidicXml, new Set(kanjiManifest.map((item) => item.char)));

  const kanjiEntries = [];
  const kanjiIdsByUnit = {};
  const strokeMismatches = [];
  const missingKanjiVgChars = [];
  let kanjidicMatched = 0;

  for (const item of kanjiManifest) {
    const dic = kanjidicMap.get(item.char);
    if (!dic) {
      throw new Error(`Kanji "${item.char}" not found in local KANJIDIC2 cache.`);
    }
    kanjidicMatched += 1;

    const svgInfo = inspectSvgOnDisk(item.char);
    const hasSvg = svgInfo.exists && svgInfo.strokeCount !== null && svgInfo.strokeCount > 0;
    if (!hasSvg) {
      missingKanjiVgChars.push(item.char);
    } else if (dic.strokeCount && dic.strokeCount !== svgInfo.strokeCount) {
      strokeMismatches.push({
        char: item.char,
        kanjidic2: dic.strokeCount,
        kanjivg: svgInfo.strokeCount,
      });
    }

    const strokeCount = hasSvg ? svgInfo.strokeCount : dic.strokeCount;
    const strokeOrderRefIds = hasSvg ? [`svg-${svgInfo.hex}`] : [];
    const kanjiId = `kanji-n4-${item.slug}`;
    const enGloss = dic.meaningsEn.slice(0, 3).join(", ");
    const enMatched = enGloss.length > 0;

    const anchorVocab =
      vocabEntriesPlan.find((v) => v.unitId === item.unitId && v.bucket === "core" && v.word.includes(item.char)) ??
      vocabEntriesPlan.find((v) => v.bucket === "core" && v.word.includes(item.char));

    const firstReading = dic.kunyomi[0] ?? dic.onyomi[0] ?? item.slug;
    const example = anchorVocab
      ? {
          word: anchorVocab.word,
          reading: anchorVocab.reading,
          romaji: anchorVocab.romaji.replace(/-/g, " "),
          meaning: { id: anchorVocab.meaningId, en: anchorVocab.meaningEnFallback ?? enGloss },
          refId: anchorVocab.id,
        }
      : {
          word: item.char,
          reading: firstReading,
          romaji: item.slug.replace(/-/g, ""),
          meaning: { id: item.meaningId, en: enGloss || item.meaningId },
        };

    kanjiEntries.push({
      id: kanjiId,
      char: item.char,
      onyomi: dic.onyomi.slice(0, 4),
      kunyomi: dic.kunyomi.slice(0, 4),
      meaning: { id: item.meaningId, en: enGloss || item.meaningId },
      strokeCount,
      strokeOrderRefIds,
      examples: [example],
      jlptLevel: "N4",
      tier: "free",
      sourceType: "kanjidic2",
      provenance: {
        source: "kanjidic2",
        sourceId: `ucs:${svgInfo.hex}`,
        license: "CC BY-SA 4.0",
        importedAt,
      },
      translationStatus: {
        id: "draft",
        en: enMatched ? "reviewed" : "draft",
      },
    });

    if (!kanjiIdsByUnit[item.unitId]) kanjiIdsByUnit[item.unitId] = [];
    kanjiIdsByUnit[item.unitId].push(kanjiId);
  }

  console.log("[import-n4] Reading local JMdict cache...");
  const jmdictXml = gunzipSync(readFileSync(jmdictGz)).toString("utf8");
  const neededWords = new Set();
  const neededReadings = new Set();
  for (const v of vocabEntriesPlan) {
    neededWords.add(v.word);
    neededReadings.add(v.reading);
    if (v.jmdictLookupWord) {
      neededWords.add(v.jmdictLookupWord);
    }
    if (/[\u30a0-\u30ff]/.test(v.word)) {
      neededReadings.add(v.word);
    }
    if (v.word.endsWith("する") && v.reading.endsWith("する")) {
      neededWords.add(v.word.slice(0, -2));
      neededReadings.add(v.reading.slice(0, -2));
    }
  }
  const jmdict = parseJmdict(jmdictXml, neededWords, neededReadings);

  const vocabEntries = [];
  const vocabIdsByUnit = {};
  const matchStats = {
    exactWordReading: 0,
    lookupHint: 0,
    suruStem: 0,
    katakanaWord: 0,
    wordOnly: 0,
    readingOnly: 0,
    unmatched: 0,
  };
  const unmatchedWords = [];

  for (const v of vocabEntriesPlan) {
    let dic = null;
    let matchMode = "exactWordReading";

    if (v.jmdictLookupWord) {
      dic =
        jmdict.byWordReading.get(`${v.jmdictLookupWord}::${v.reading}`) ??
        jmdict.byWord.get(v.jmdictLookupWord) ??
        null;
      if (dic) matchMode = "lookupHint";
    }
    if (!dic) {
      dic = jmdict.byWordReading.get(`${v.word}::${v.reading}`) ?? null;
      matchMode = "exactWordReading";
    }
    if (!dic && v.word.endsWith("する") && v.reading.endsWith("する")) {
      const baseWord = v.word.slice(0, -2);
      const baseReading = v.reading.slice(0, -2);
      const baseDic = jmdict.byWordReading.get(`${baseWord}::${baseReading}`);
      if (baseDic) {
        dic = baseDic;
        matchMode = "suruStem";
      }
    }
    if (!dic) {
      const wDic = jmdict.byWord.get(v.word);
      if (wDic) {
        dic = wDic;
        matchMode = "wordOnly";
      }
    }
    if (!dic && /[\u30a0-\u30ff]/.test(v.word)) {
      const kDic = jmdict.byReading.get(v.word);
      if (kDic) {
        dic = kDic;
        matchMode = "katakanaWord";
      }
    }
    if (!dic) {
      const rDic = jmdict.byReading.get(v.reading);
      if (rDic) {
        dic = rDic;
        matchMode = "readingOnly";
      }
    }

    const isMatched = Boolean(dic?.entSeq);
    if (isMatched) {
      matchStats[matchMode] += 1;
    } else {
      matchStats.unmatched += 1;
      unmatchedWords.push(v.word);
    }

    const meaningEn = isMatched ? dic.meaningEn : v.meaningEnFallback ?? v.meaningId;
    const sourceId = isMatched ? `jmdict:${dic.entSeq}` : `jmdict:unmatched-${v.slug}`;

    vocabEntries.push({
      id: v.id,
      word: v.word,
      reading: v.reading,
      romaji: v.romaji,
      meaning: { id: v.meaningId, en: meaningEn },
      partOfSpeech: v.partOfSpeech,
      jlptLevel: "N4",
      examples: [makeDraftExample(v.word, v.reading, v.romaji, meaningEn)],
      tier: "free",
      sourceType: "jmdict",
      provenance: {
        source: "jmdict",
        sourceId,
        license: "CC BY-SA 4.0",
        importedAt,
      },
      translationStatus: {
        id: "draft",
        en: isMatched ? "reviewed" : "draft",
      },
    });

    if (!vocabIdsByUnit[v.unitId]) vocabIdsByUnit[v.unitId] = { core: [], bonus: [] };
    vocabIdsByUnit[v.unitId][v.bucket].push(v.id);
  }

  mkdirSync(path.dirname(kanjiOutPath), { recursive: true });
  mkdirSync(path.dirname(vocabOutPath), { recursive: true });

  const kanjiHeader = `// AUTO-GENERATED by scripts/import-n4-data.mjs — do not edit manually.\n// Source: KANJIDIC2 by EDRDG (CC BY-SA 4.0) — https://www.edrdg.org/wiki/index.php/KANJIDIC_Project\n// Curated Indonesian glosses & examples live in src/data/kanji-n4-s1-overlay.ts (never edit this file).\nimport type { KanjiEntry } from "@/lib/content/schema";\n\n`;
  writeFileSync(
    kanjiOutPath,
    `${kanjiHeader}export const IMPORTED_KANJI_N4_S1: readonly KanjiEntry[] = ${JSON.stringify(kanjiEntries, null, 2)};\n\nexport const IMPORTED_KANJI_IDS_BY_UNIT_N4_S1: Record<string, readonly string[]> = ${JSON.stringify(kanjiIdsByUnit, null, 2)};\n`,
    "utf8",
  );

  const vocabHeader = `// AUTO-GENERATED by scripts/import-n4-data.mjs — do not edit manually.\n// Source: JMdict by EDRDG (CC BY-SA 4.0) — https://www.edrdg.org/jmdict/j_jmdict.html\n// Curated Indonesian glosses & original examples live in src/data/vocab-n4-s1-overlay-*.ts (never edit this file).\n// translationStatus.id is intentionally "draft" in this raw imported base; overlays promote entries to "reviewed".\nimport type { VocabEntry } from "@/lib/content/schema";\n\n`;
  writeFileSync(
    vocabOutPath,
    `${vocabHeader}export const IMPORTED_VOCAB_N4_S1: readonly VocabEntry[] = ${JSON.stringify(vocabEntries, null, 2)};\n\nexport const IMPORTED_VOCAB_IDS_BY_UNIT_N4_S1: Record<string, { readonly core: readonly string[]; readonly bonus: readonly string[] }> = ${JSON.stringify(vocabIdsByUnit, null, 2)};\n`,
    "utf8",
  );

  const coreByUnit = {};
  const bonusByUnit = {};
  for (const [unitId, group] of Object.entries(vocabIdsByUnit)) {
    coreByUnit[unitId] = group.core.length;
    bonusByUnit[unitId] = group.bonus.length;
  }

  const jmdictMatched = vocabEntries.length - matchStats.unmatched;
  const report = {
    importedAt,
    scope: "n4-s1",
    kanjiCount: kanjiEntries.length,
    kanjidicMatched,
    kanjiVgPresentCount: kanjiEntries.length - missingKanjiVgChars.length,
    missingKanjiVgChars,
    strokeMismatches,
    vocabCount: vocabEntries.length,
    coreVocabCount: coreVocabRows.length,
    bonusVocabCount: vocabEntries.length - coreVocabRows.length,
    coreByUnit,
    bonusByUnit,
    jmdictMatched,
    jmdictFallback: matchStats.unmatched,
    jmdictMatchBreakdown: matchStats,
    unmatchedWords,
    n5Checks: {
      n5KanjiChecked: n5KanjiChars.size,
      n5VocabChecked: n5VocabWords.size,
      kanjiCollisions: 0,
      vocabCollisions: 0,
    },
  };
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log("[import-n4] Done:", JSON.stringify(report));
}

try {
  await main();
} catch (err) {
  console.error("[import-n4] Failed:", err);
  process.exit(1);
}
