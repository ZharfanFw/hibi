import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  inspectSvgOnDisk,
  JMDICT_URL,
  KANJIDIC2_URL,
  parseJmdict,
  parseKanjidic2,
  readGzipXml,
  slugify,
} from "./lib/edrdg.mjs";

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, ".cache", "edrdg");
const KANJIVG_DIR = path.join(ROOT, "public", "kanjivg");
const MANIFEST_DIR = path.join(ROOT, "scripts", "data");
const KANJI_MANIFEST_PATH = path.join(MANIFEST_DIR, "n5-kanji-manifest.json");
const VOCAB_MANIFEST_PATH = path.join(MANIFEST_DIR, "n5-vocab-manifest.json");

const IMPORTED_AT = new Date().toISOString().slice(0, 10);
const REFRESH = process.argv.includes("--refresh");

async function ensureDownloaded(url, filename) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const target = path.join(CACHE_DIR, filename);
  if (existsSync(target) && !REFRESH) {
    console.log(`[import-n5] Using cached ${filename}`);
    return target;
  }
  console.log(`[import-n5] Downloading ${url} ...`);
  const res = await fetch(url);
  if (!res.ok || !res.body) {
    throw new Error(`Failed to download ${url}: ${res.status}`);
  }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(target));
  console.log(`[import-n5] Saved ${filename}`);
  return target;
}

function makeExampleForVocab(word, reading, romaji, meaningId, meaningEn, partOfSpeech) {
  switch (partOfSpeech) {
    case "godan-verb":
    case "ichidan-verb":
    case "irregular-verb":
      return {
        segments: [
          { surface: "毎日", reading: "まいにち", romaji: "mainichi", refId: "vocab-n5-mainichi" },
          { surface: word, reading, romaji },
          { surface: "。", romaji: "." },
        ],
        translation: {
          id: `Contoh kata kerja: ${meaningId} (${word}).`,
          en: `Verb example: ${meaningEn} (${word}).`,
        },
      };
    case "i-adjective":
    case "na-adjective":
      return {
        segments: [
          { surface: "これは", reading: "これは", romaji: "kore wa" },
          { surface: word, reading, romaji },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: `Ini ${meaningId}.`,
          en: `This is ${meaningEn}.`,
        },
      };
    case "expression":
      return {
        segments: [
          { surface: word, reading, romaji },
          { surface: "。", romaji: "." },
        ],
        translation: {
          id: meaningId,
          en: meaningEn,
        },
      };
    default:
      return {
        segments: [
          { surface: word, reading, romaji },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: `Ini adalah ${meaningId}.`,
          en: `It is ${meaningEn}.`,
        },
      };
  }
}

async function main() {
  const kanjiManifest = JSON.parse(readFileSync(KANJI_MANIFEST_PATH, "utf8"));
  const vocabManifest = JSON.parse(readFileSync(VOCAB_MANIFEST_PATH, "utf8"));

  const kanjidicGz = await ensureDownloaded(KANJIDIC2_URL, "kanjidic2.xml.gz");
  const jmdictGz = await ensureDownloaded(JMDICT_URL, "JMdict_e.gz");

  console.log("[import-n5] Parsing KANJIDIC2...");
  const kanjidicXml = readGzipXml(kanjidicGz);
  const targetChars = new Set(kanjiManifest.map((item) => item.char));
  const kanjidicMap = parseKanjidic2(kanjidicXml, targetChars);

  const strokeOrderRefs = [];
  const kanjiEntries = [];
  const kanjiByUnit = new Map();
  const strokeMismatches = [];

  for (const item of kanjiManifest) {
    const dic = kanjidicMap.get(item.char);
    if (!dic) {
      throw new Error(`Kanji "${item.char}" not found in KANJIDIC2.`);
    }
    const svgInfo = inspectSvgOnDisk(item.char, KANJIVG_DIR);
    if (!svgInfo.exists || svgInfo.strokeCount === null) {
      throw new Error(`Missing KanjiVG SVG for "${item.char}". Run fetch-kanjivg-n5.mjs first.`);
    }
    if (dic.strokeCount && dic.strokeCount !== svgInfo.strokeCount) {
      strokeMismatches.push({
        char: item.char,
        kanjidic2: dic.strokeCount,
        kanjivg: svgInfo.strokeCount,
      });
    }

    const refId = `svg-${svgInfo.hex}`;
    strokeOrderRefs.push({
      id: refId,
      char: item.char,
      codepoint: svgInfo.hex,
      svgPath: `/kanjivg/${svgInfo.hex}.svg`,
      strokeCount: svgInfo.strokeCount,
      sourceType: "kanjivg",
      license: "CC BY-SA 3.0",
    });

    const firstKun = dic.kunyomi[0] ?? dic.onyomi[0] ?? item.slug;
    const kanjiId = `kanji-n5-${item.slug}`;
    const enGloss = dic.meaningsEn.slice(0, 3).join(", ") || item.meaningId;

    kanjiEntries.push({
      id: kanjiId,
      char: item.char,
      onyomi: dic.onyomi.slice(0, 4),
      kunyomi: dic.kunyomi.slice(0, 4),
      meaning: { id: item.meaningId, en: enGloss },
      strokeCount: svgInfo.strokeCount,
      strokeOrderRefIds: [refId],
      examples: [
        {
          word: item.char,
          reading: firstKun,
          romaji: item.slug.replace(/-/g, ""),
          meaning: { id: item.meaningId, en: enGloss },
        },
      ],
      jlptLevel: "N5",
      tier: "free",
      sourceType: "kanjidic2",
      provenance: {
        source: "kanjidic2",
        sourceId: `ucs:${svgInfo.hex}`,
        license: "CC BY-SA 4.0",
        importedAt: IMPORTED_AT,
      },
      translationStatus: {
        id: "reviewed",
        en: "reviewed",
      },
    });

    if (!kanjiByUnit.has(item.unitId)) kanjiByUnit.set(item.unitId, []);
    kanjiByUnit.get(item.unitId).push(kanjiId);
  }

  console.log("[import-n5] Parsing JMdict...");
  const jmdictXml = readGzipXml(jmdictGz);

  const existingVocabRaw = readFileSync(path.join(ROOT, "src/data/vocab-n5.ts"), "utf8");
  const existingSlugs = new Set([...existingVocabRaw.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]));
  const existingWords = new Set([...existingVocabRaw.matchAll(/word:\s*"([^"]+)"/g)].map((m) => m[1]));

  const flatVocab = [];
  for (const [unitId, items] of Object.entries(vocabManifest)) {
    for (const row of items) {
      const [word, reading, romaji, partOfSpeech, meaningId, meaningEnFallback] = row;
      flatVocab.push({ unitId, word, reading, romaji, partOfSpeech, meaningId, meaningEnFallback });
    }
  }

  const neededWords = new Set(flatVocab.map((v) => v.word));
  const neededReadings = new Set(flatVocab.map((v) => v.reading));
  const jmdict = parseJmdict(jmdictXml, neededWords, neededReadings, {
    preferKanaOnlyReading: false,
  });

  const vocabEntries = [];
  const usedSlugs = new Set(existingSlugs);
  const usedWords = new Set(existingWords);
  let jmdictMatched = 0;
  let jmdictFallback = 0;

  flatVocab.forEach((v, idx) => {
    if (usedWords.has(v.word)) return;
    usedWords.add(v.word);

    let slug = slugify(v.romaji, idx);
    if (usedSlugs.has(slug)) {
      let n = 2;
      while (usedSlugs.has(`${slug}-${n}`)) n += 1;
      slug = `${slug}-${n}`;
    }
    usedSlugs.add(slug);

    const exact = jmdict.byWordReading.get(`${v.word}::${v.reading}`);
    const byReb = jmdict.byReading.get(v.reading);
    const dic = exact ?? byReb;
    const isMatched = Boolean(dic?.entSeq);
    if (isMatched) {
      jmdictMatched += 1;
    } else {
      jmdictFallback += 1;
    }

    const meaningEn = dic?.meaningEn ?? v.meaningEnFallback ?? v.meaningId;
    const sourceId = dic?.entSeq ? `jmdict:${dic.entSeq}` : `jmdict:unmatched-${slug}`;
    const id = `vocab-n5-${slug}`;

    vocabEntries.push({
      id,
      word: v.word,
      reading: v.reading,
      romaji: v.romaji,
      meaning: { id: v.meaningId, en: meaningEn },
      partOfSpeech: v.partOfSpeech,
      jlptLevel: "N5",
      examples: [makeExampleForVocab(v.word, v.reading, v.romaji, v.meaningId, meaningEn, v.partOfSpeech)],
      tier: "free",
      sourceType: "jmdict",
      provenance: {
        source: "jmdict",
        sourceId,
        license: "CC BY-SA 4.0",
        importedAt: IMPORTED_AT,
      },
      translationStatus: {
        id: "draft",
        en: isMatched ? "reviewed" : "draft",
      },
      _unitId: v.unitId,
    });
  });

  // Group vocab IDs by unit for easy wiring into Units 4-12
  const vocabIdsByUnit = {};
  for (const entry of vocabEntries) {
    if (!vocabIdsByUnit[entry._unitId]) vocabIdsByUnit[entry._unitId] = [];
    vocabIdsByUnit[entry._unitId].push(entry.id);
  }
  const cleanVocabEntries = vocabEntries.map(({ _unitId: _omit, ...rest }) => rest);

  // Write generated TypeScript files
  const headerStroke = `// AUTO-GENERATED by scripts/import-n5-data.mjs — do not edit manually.\n// Source: KanjiVG by Ulrich Apel (CC BY-SA 3.0) — https://kanjivg.tagaini.net/\nimport type { StrokeOrderRef } from "@/lib/content/schema";\n\n`;
  writeFileSync(
    path.join(ROOT, "src/data/stroke-order-refs-imported.ts"),
    `${headerStroke}export const IMPORTED_STROKE_ORDER_REFS: readonly StrokeOrderRef[] = ${JSON.stringify(strokeOrderRefs, null, 2)};\n`,
    "utf8",
  );

  const headerKanji = `// AUTO-GENERATED by scripts/import-n5-data.mjs — do not edit manually.\n// Source: KANJIDIC2 by EDRDG (CC BY-SA 4.0) — https://www.edrdg.org/wiki/index.php/KANJIDIC_Project\n// Stroke counts aligned to KanjiVG SVGs (CC BY-SA 3.0).\nimport type { KanjiEntry } from "@/lib/content/schema";\n\n`;
  writeFileSync(
    path.join(ROOT, "src/data/kanji-n5-imported.ts"),
    `${headerKanji}export const IMPORTED_KANJI_N5: readonly KanjiEntry[] = ${JSON.stringify(kanjiEntries, null, 2)};\n`,
    "utf8",
  );

  const headerVocab = `// AUTO-GENERATED by scripts/import-n5-data.mjs — do not edit manually.\n// Source: JMdict by EDRDG (CC BY-SA 4.0) — https://www.edrdg.org/jmdict/j_jmdict.html\n// Indonesian glosses are marked translationStatus.id = "draft" pending human review.\nimport type { VocabEntry } from "@/lib/content/schema";\n\n`;
  writeFileSync(
    path.join(ROOT, "src/data/vocab-n5-imported.ts"),
    `${headerVocab}export const IMPORTED_VOCAB_N5: readonly VocabEntry[] = ${JSON.stringify(cleanVocabEntries, null, 2)};\n\nexport const IMPORTED_VOCAB_IDS_BY_UNIT: Record<string, readonly string[]> = ${JSON.stringify(vocabIdsByUnit, null, 2)};\n`,
    "utf8",
  );

  // Write KanjiVG ATTRIBUTION.md
  const svgFiles = readdirSync(KANJIVG_DIR).filter((f) => f.endsWith(".svg")).sort();
  const attributionMd = `# KanjiVG Stroke-Order SVG Attribution

All SVG files in this directory (${svgFiles.length} total files) are sourced from **KanjiVG** by **Ulrich Apel**.

- **Source:** https://kanjivg.tagaini.net/
- **Repository:** https://github.com/KanjiVG/kanjivg
- **License:** Creative Commons Attribution-Share Alike 3.0 (CC BY-SA 3.0) — https://creativecommons.org/licenses/by-sa/3.0/
- **Coverage:**
  - Hiragana & Katakana: 148 SVG files (74 Hiragana + 74 Katakana codepoints)
  - JLPT N5 Kanji: 100 SVG files (20 Batch 1 + 80 Batch 2 imported via \`scripts/fetch-kanjivg-n5.mjs\`)
- **Last updated:** ${IMPORTED_AT}

Each individual SVG file retains its original copyright header comment. These third-party assets are strictly separated from Hibi's original content (bunpou explanations, dokkai passages, mini-check questions, and mock exams).
`;
  writeFileSync(path.join(KANJIVG_DIR, "ATTRIBUTION.md"), attributionMd, "utf8");

  const report = {
    importedAt: IMPORTED_AT,
    kanjiCount: kanjiEntries.length,
    strokeOrderRefCount: strokeOrderRefs.length,
    vocabCount: cleanVocabEntries.length,
    jmdictMatched,
    jmdictFallback,
    strokeMismatches,
    kanjiSvgFilesOnDisk: svgFiles.length,
  };
  writeFileSync(path.join(MANIFEST_DIR, "n5-import-report.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log("[import-n5] Done:", JSON.stringify(report));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
