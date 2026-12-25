import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { registerTsLoader } from "./lib/ts-loader.mjs";

const projectRoot = process.cwd();
const srcRoot = path.join(projectRoot, "src");
const outputPath = path.join(projectRoot, "public", "search-index.json");

registerTsLoader({ srcRoot });

const { CONTENT_BUNDLE } = await import("@/data/bundle");
const { buildSearchIndex } = await import("@/lib/search");

const index = buildSearchIndex(CONTENT_BUNDLE);
mkdirSync(path.dirname(outputPath), { recursive: true });
const json = JSON.stringify(index);
writeFileSync(outputPath, json, "utf8");

console.log(
  `[build:search-index] Wrote ${index.items.length} entries (${(Buffer.byteLength(json, "utf8") / 1024).toFixed(1)} KB) to public/search-index.json`,
);
