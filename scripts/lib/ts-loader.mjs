import { existsSync, readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

let isRegistered = false;
let activeSrcRoot = path.join(process.cwd(), "src");

export function resolveTsTarget(basePath) {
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

export function registerTsLoader({ srcRoot = path.join(process.cwd(), "src") } = {}) {
  activeSrcRoot = path.resolve(srcRoot);
  if (isRegistered) return;
  isRegistered = true;

  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier.startsWith("@/")) {
        const target = resolveTsTarget(path.join(activeSrcRoot, specifier.slice(2)));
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
}
