import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";

const HIRAGANA_CODEPOINTS = [
  // Basic (gojūon + n) — 46
  0x3042, 0x3044, 0x3046, 0x3048, 0x304a, // a i u e o
  0x304b, 0x304d, 0x304f, 0x3051, 0x3053, // ka ki ku ke ko
  0x3055, 0x3057, 0x3059, 0x305b, 0x305d, // sa shi su se so
  0x305f, 0x3061, 0x3064, 0x3066, 0x3068, // ta chi tsu te to
  0x306a, 0x306b, 0x306c, 0x306d, 0x306e, // na ni nu ne no
  0x306f, 0x3072, 0x3075, 0x3078, 0x307b, // ha hi fu he ho
  0x307e, 0x307f, 0x3080, 0x3081, 0x3082, // ma mi mu me mo
  0x3084, 0x3086, 0x3088, // ya yu yo
  0x3089, 0x308a, 0x308b, 0x308c, 0x308d, // ra ri ru re ro
  0x308f, 0x3092, // wa wo
  0x3093, // n
  // Dakuten — 20
  0x304c, 0x304e, 0x3050, 0x3052, 0x3054, // ga gi gu ge go
  0x3056, 0x3058, 0x305a, 0x305c, 0x305e, // za ji zu ze zo
  0x3060, 0x3062, 0x3065, 0x3067, 0x3069, // da di du de do
  0x3070, 0x3073, 0x3076, 0x3079, 0x307c, // ba bi bu be bo
  // Handakuten — 5
  0x3071, 0x3074, 0x3077, 0x307a, 0x307d, // pa pi pu pe po
  // Small yoon — 3
  0x3083, 0x3085, 0x3087, // small ya yu yo
];

const KATAKANA_CODEPOINTS = HIRAGANA_CODEPOINTS.map((cp) => cp + 0x60);
const ALL_CODEPOINTS = [...HIRAGANA_CODEPOINTS, ...KATAKANA_CODEPOINTS];
const OUTPUT_DIR = path.resolve(process.cwd(), "public/kanjivg");
const BASE_URL = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji";
const CONCURRENCY = 10;

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function fetchOne(codepoint) {
  const hex = codepoint.toString(16).padStart(5, "0");
  const filename = `${hex}.svg`;
  const targetPath = path.join(OUTPUT_DIR, filename);

  if (await fileExists(targetPath)) {
    return { hex, status: "cached" };
  }

  const url = `${BASE_URL}/${filename}`;
  const res = await fetch(url);
  if (!res.ok) {
    return { hex, char: String.fromCodePoint(codepoint), status: `missing:${res.status}` };
  }

  const svg = await res.text();
  if (!svg.includes("<svg") || !svg.includes("<path")) {
    return { hex, char: String.fromCodePoint(codepoint), status: "invalid-svg" };
  }

  await writeFile(targetPath, svg, "utf8");
  return { hex, status: "downloaded" };
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const results = [];
  for (let i = 0; i < ALL_CODEPOINTS.length; i += CONCURRENCY) {
    const batch = ALL_CODEPOINTS.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(batch.map((cp) => fetchOne(cp)));
    results.push(...batchResults);
  }

  const downloaded = results.filter((r) => r.status === "downloaded").length;
  const cached = results.filter((r) => r.status === "cached").length;
  const failed = results.filter((r) => r.status !== "downloaded" && r.status !== "cached");

  console.log(
    `KanjiVG kana SVGs: ${downloaded} downloaded, ${cached} cached, ${failed.length} failed (total ${ALL_CODEPOINTS.length})`,
  );
  if (failed.length > 0) {
    console.error("Failed items:", failed);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
