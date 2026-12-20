import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = process.cwd();
const srcRoot = path.join(projectRoot, "src");
const outputPath = path.join(projectRoot, "public", "search-index.json");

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
      const target = resolveTsTarget(path.join(srcRoot, specifier.slice(2)));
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

const { CONTENT_BUNDLE } = await import("@/data/bundle");
const { CHOUKAI_SLOTS_N5 } = await import("@/data/choukai-n5");
const { buildSearchIndex } = await import("@/lib/search");

const index = buildSearchIndex(CONTENT_BUNDLE, CHOUKAI_SLOTS_N5);
mkdirSync(path.dirname(outputPath), { recursive: true });
const json = JSON.stringify(index);
writeFileSync(outputPath, json, "utf8");

console.log(
  `[build:search-index] Wrote ${index.items.length} entries (${(Buffer.byteLength(json, "utf8") / 1024).toFixed(1)} KB) to public/search-index.json`,
);
