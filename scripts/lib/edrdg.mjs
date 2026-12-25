import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";

export const KANJIDIC2_URL = "http://ftp.edrdg.org/pub/Nihongo/kanjidic2.xml.gz";
export const JMDICT_URL = "http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz";

export function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

export function slugify(romaji, fallbackIdx) {
  const clean = romaji
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || `item-${fallbackIdx}`;
}

export function readGzipXml(filePath) {
  return gunzipSync(readFileSync(filePath)).toString("utf8");
}

export function inspectSvgOnDisk(char, kanjivgDir) {
  const hex = char.codePointAt(0).toString(16).padStart(5, "0");
  const svgPath = path.join(kanjivgDir, `${hex}.svg`);
  if (!existsSync(svgPath)) return { hex, exists: false, strokeCount: null };
  const raw = readFileSync(svgPath, "utf8");
  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, "");
  const pathTags = withoutComments.match(/<path\b[^>]*>/g) ?? [];
  return { hex, exists: true, strokeCount: pathTags.length };
}

export function parseKanjidic2(xmlText, targetChars) {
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
    const onyomi = [...block.matchAll(/<reading r_type="ja_on">([^<]+)<\/reading>/g)].map((m) =>
      m[1].trim(),
    );
    const kunyomi = [...block.matchAll(/<reading r_type="ja_kun">([^<]+)<\/reading>/g)].map((m) =>
      m[1].trim(),
    );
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

export function parseJmdict(xmlText, neededWords, neededReadings, options = {}) {
  const { preferKanaOnlyReading = true } = options;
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
    const kebs = [...block.matchAll(/<keb>([^<]+)<\/keb>/g)].map((m) =>
      decodeXmlEntities(m[1].trim()),
    );
    const rebs = [...block.matchAll(/<reb>([^<]+)<\/reb>/g)].map((m) =>
      decodeXmlEntities(m[1].trim()),
    );

    const wordHit = kebs.some((k) => neededWords.has(k));
    const rebHit = rebs.some((r) => neededReadings.has(r));
    if (!wordHit && !rebHit) continue;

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
      if (
        !byReading.has(r) ||
        (preferKanaOnlyReading && isKanaOnly && !byReading.get(r).isKanaOnly)
      ) {
        byReading.set(r, info);
      }
    }
  }
  return { byWordReading, byWord, byReading };
}
