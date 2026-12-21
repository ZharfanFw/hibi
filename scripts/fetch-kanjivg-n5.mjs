import { mkdir, writeFile, access, readFile } from "node:fs/promises";
import path from "node:path";

const BATCH_1_KANJI_CHARS = [
  "日", "月", "火", "水", "木", "金", "土", "人", "本", "語",
  "学", "生", "先", "大", "小", "行", "来", "見", "食", "飲",
];

const OUTPUT_DIR = path.resolve(process.cwd(), "public/kanjivg");
const MANIFEST_PATH = path.resolve(process.cwd(), "scripts/data/n5-kanji-manifest.json");
const BASE_URL = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji";
const CONCURRENCY = 6;

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function countStrokes(svgText) {
  const withoutComments = svgText.replace(/<!--[\s\S]*?-->/g, "");
  const pathTags = withoutComments.match(/<path\b[^>]*>/g) ?? [];
  return pathTags.length;
}

async function fetchOne(char) {
  const codepoint = char.codePointAt(0);
  const hex = codepoint.toString(16).padStart(5, "0");
  const filename = `${hex}.svg`;
  const targetPath = path.join(OUTPUT_DIR, filename);

  if (await fileExists(targetPath)) {
    const svg = await readFile(targetPath, "utf8");
    return { char, hex, strokes: countStrokes(svg), status: "cached" };
  }

  const url = `${BASE_URL}/${filename}`;
  const res = await fetch(url);
  if (!res.ok) {
    return { char, hex, strokes: 0, status: `missing:${res.status}` };
  }

  const svg = await res.text();
  if (!svg.includes("<svg") || !svg.includes("<path")) {
    return { char, hex, strokes: 0, status: "invalid-svg" };
  }

  if (!svg.includes("Ulrich Apel") || !svg.includes("by-sa/3.0")) {
    return { char, hex, strokes: 0, status: "missing-license-header" };
  }

  await writeFile(targetPath, svg, "utf8");
  return { char, hex, strokes: countStrokes(svg), status: "downloaded" };
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  let batch2Chars = [];
  if (await fileExists(MANIFEST_PATH)) {
    const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
    batch2Chars = manifest.map((item) => item.char);
  }
  const allChars = Array.from(new Set([...BATCH_1_KANJI_CHARS, ...batch2Chars]));

  const results = [];
  for (let i = 0; i < allChars.length; i += CONCURRENCY) {
    const batch = allChars.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(batch.map((ch) => fetchOne(ch)));
    results.push(...batchResults);
  }

  const failed = results.filter((r) => r.status !== "downloaded" && r.status !== "cached");
  const downloaded = results.filter((r) => r.status === "downloaded").length;
  const cached = results.filter((r) => r.status === "cached").length;
  console.log(`[fetch-kanjivg-n5] Total ${results.length} kanji (${downloaded} downloaded, ${cached} cached, ${failed.length} failed).`);

  if (failed.length > 0) {
    console.error("Failed items:", failed);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
