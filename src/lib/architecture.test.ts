import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { getExamSlug } from "@/data/exams";
import { getKanaSlug } from "@/data/kana";
import {
  getDokkaiSlug,
  getGrammarSlug,
  getKanjiSlug,
  getVocabSlug,
} from "@/lib/content/routes";
import { buildSearchIndex } from "@/lib/search";

const ROOT = process.cwd();

const STATIC_N5_IMPORT_ALLOWLIST = new Set([
  // Kana legitimately reads Stage 0 metadata and Kana stroke-order refs.
  "src/app/[locale]/kana/page.tsx",
  "src/app/[locale]/kana/[slug]/page.tsx",
]);

const STATIC_N5_IMPORT_RE =
  /from\s+["']@\/data\/(?:(?:kanji|vocab|grammar|dokkai|choukai|units|stages)-n5(?:-[^"']+)?|stroke-order-refs)["']/g;

function walkSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe("architecture guardrails", () => {
  it("prevents new direct *-n5 or N5-only stroke-order imports inside app routes and components", () => {
    const files = [
      ...walkSourceFiles(path.join(ROOT, "src/app")),
      ...walkSourceFiles(path.join(ROOT, "src/components")),
    ];
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(ROOT, file).split(path.sep).join("/");
      if (STATIC_N5_IMPORT_ALLOWLIST.has(rel)) continue;
      const content = fs.readFileSync(file, "utf8");
      const matches = content.match(STATIC_N5_IMPORT_RE);
      if (matches) {
        violations.push(`${rel}: ${matches.join(", ")}`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("ensures every search index href resolves to a real CONTENT_BUNDLE target", () => {
    const index = buildSearchIndex(CONTENT_BUNDLE);
    const validHrefs = new Set<string>(["/choukai"]);

    for (const entry of CONTENT_BUNDLE.kana) {
      validHrefs.add(`/kana/${getKanaSlug(entry)}`);
    }
    for (const entry of CONTENT_BUNDLE.kanji) {
      validHrefs.add(`/kanji/${getKanjiSlug(entry)}`);
    }
    for (const entry of CONTENT_BUNDLE.vocab) {
      validHrefs.add(`/vocab/${getVocabSlug(entry)}`);
    }
    for (const entry of CONTENT_BUNDLE.grammar) {
      validHrefs.add(`/bunpou/${getGrammarSlug(entry)}`);
    }
    for (const entry of CONTENT_BUNDLE.dokkai) {
      validHrefs.add(`/dokkai/${getDokkaiSlug(entry)}`);
    }
    for (const unit of CONTENT_BUNDLE.units) {
      validHrefs.add(`/learn/${unit.slug}`);
    }
    for (const stage of CONTENT_BUNDLE.stages ?? []) {
      const trackSegment = stage.level.toLowerCase();
      validHrefs.add(`/${trackSegment}#stage-${stage.order}`);
    }
    for (const exam of CONTENT_BUNDLE.examPackages) {
      validHrefs.add(`/exams/${getExamSlug(exam)}`);
    }

    const broken = index.items
      .filter((item) => !item.href || !validHrefs.has(item.href))
      .map((item) => `${item.id} -> ${item.href ?? "(missing)"}`);

    expect(broken).toEqual([]);
  });

  it("prevents hardcoded N5/N4 level branching in Reference Bank browsers", () => {
    const targets = [
      "src/components/LevelFilterPills.tsx",
      "src/components/BunpouBrowser.tsx",
      "src/components/ChoukaiBrowser.tsx",
      "src/components/DokkaiBrowser.tsx",
      "src/components/KanjiBrowser.tsx",
      "src/components/VocabBrowser.tsx",
    ];
    const violations: string[] = [];

    for (const rel of targets) {
      const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
      if (/jlptLevel\s*===|(?<!\.)\blevel\s*===\s*["']N[345]["']/.test(content)) {
        violations.push(rel);
      }
    }

    expect(violations).toEqual([]);
  });

  it("compiles and passes the audio synthesis unit test suite", () => {
    const mainScript = path.join(ROOT, "scripts/generate-audio.py");
    const shimScript = path.join(ROOT, "scripts/generate-n4-s1-audio.py");
    const testScript = path.join(ROOT, "scripts/test_generate_audio.py");

    execFileSync("python3", ["-m", "py_compile", mainScript, shimScript]);
    execFileSync("python3", ["-m", "unittest", testScript]);
  });
});
