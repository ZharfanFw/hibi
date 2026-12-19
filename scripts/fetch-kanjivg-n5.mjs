import { mkdir, writeFile, access, readFile } from "node:fs/promises";
import path from "node:path";

const N5_KANJI_CHARS = [
  "日", "月", "火", "水", "木", "金", "土", "人", "本", "語",
  "学", "生", "先", "大", "小", "行", "来", "見", "食", "飲",
];

const OUTPUT_DIR = path.resolve(process.cwd(), "public/kanjivg");
const BASE_URL = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji";
const CONCURRENCY = 5;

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

  await writeFile(targetPath, svg, "utf8");
  return { char, hex, strokes: countStrokes(svg), status: "downloaded" };
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const results = [];
  for (let i = 0; i < N5_KANJI_CHARS.length; i += CONCURRENCY) {
    const batch = N5_KANJI_CHARS.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(batch.map((ch) => fetchOne(ch)));
    results.push(...batchResults);
  }

  const failed = results.filter((r) => r.status !== "downloaded" && r.status !== "cached");
  for (const r of results) {
    console.log(`${r.char} | ${r.hex} | ${r.strokes} | ${r.status}`);
  }
  if (failed.length > 0) {
    console.error("Failed items:", failed);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
