import { existsSync, readdirSync, readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = process.cwd();
const srcRoot = path.join(projectRoot, "src");
const kanjivgDir = path.join(projectRoot, "public", "kanjivg");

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
const { validateContentBundle } = await import("@/lib/content/validator");
const { parseKanjiVgSvg } = await import("@/lib/kanjivg");

let svgFiles = [];
try {
  svgFiles = readdirSync(kanjivgDir).filter((file) => file.endsWith(".svg"));
} catch {
  console.error(`[validate:content] Missing directory: ${kanjivgDir}`);
  process.exit(1);
}

const audioDir = path.join(projectRoot, "public", "audio");

function collectAudioFiles(dir, prefix = "/audio") {
  const result = new Set();
  if (!existsSync(dir)) return result;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const nested of collectAudioFiles(fullPath, `${prefix}/${entry.name}`)) {
        result.add(nested);
      }
    } else if (entry.isFile()) {
      result.add(`${prefix}/${entry.name}`);
    }
  }
  return result;
}

const availableSvgPaths = new Set(svgFiles.map((file) => `/kanjivg/${file}`));
const availableAudioPaths = collectAudioFiles(audioDir);
const result = validateContentBundle(CONTENT_BUNDLE, {
  availableSvgPaths,
  availableAudioPaths,
});

// Also verify each referenced SVG file matches its declared strokeCount.
const strokeCountMismatches = [];
for (const ref of CONTENT_BUNDLE.strokeOrderRefs) {
  if (!availableSvgPaths.has(ref.svgPath)) continue;
  const fullPath = path.join(kanjivgDir, path.basename(ref.svgPath));
  const raw = readFileSync(fullPath, "utf8");
  const parsed = parseKanjiVgSvg(raw);
  if (!parsed.ok) {
    strokeCountMismatches.push(`${ref.id} (${ref.svgPath}): ${parsed.error}`);
    continue;
  }
  if (parsed.data.strokes.length !== ref.strokeCount) {
    strokeCountMismatches.push(
      `${ref.id} (${ref.svgPath}): declared ${ref.strokeCount} strokes, SVG has ${parsed.data.strokes.length}`,
    );
  }
}

const counts = result.counts;
console.log(
  `[validate:content] Checked ${counts.strokeOrderRefs} SVGs, ${counts.kana} kana, ${counts.kanji} kanji, ${counts.vocab} vocab, ${counts.grammar} grammar, ${counts.dokkai} dokkai, ${counts.choukai} choukai, ${counts.stages} stages, ${counts.units} units, ${counts.examPackages} exam packages.`,
);

if (result.warnings.length > 0) {
  const byCode = new Map();
  for (const warning of result.warnings) {
    byCode.set(warning.code, (byCode.get(warning.code) ?? 0) + 1);
  }
  const summary = Array.from(byCode.entries())
    .map(([code, count]) => `${code}: ${count}`)
    .join(", ");
  console.warn(
    `[validate:content] ${result.warnings.length} non-blocking warning(s) (${summary}).`,
  );
  for (const sample of result.warnings.slice(0, 5)) {
    console.warn(`  - [warn:${sample.code}] ${sample.path}: ${sample.message}`);
  }
  if (result.warnings.length > 5) {
    console.warn(`  ... and ${result.warnings.length - 5} more warning(s).`);
  }
}

if (!result.valid || strokeCountMismatches.length > 0) {
  console.error("[validate:content] Content validation FAILED:");
  for (const err of result.errors) {
    console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
  }
  for (const mismatch of strokeCountMismatches) {
    console.error(`  - [stroke_count_mismatch] ${mismatch}`);
  }
  process.exit(1);
}

console.log("[validate:content] OK — zero blocking errors.");
