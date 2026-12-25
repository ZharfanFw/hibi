import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { CHOUKAI_SLOTS_N5 } from "@/data/choukai-n5";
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
  // Pre-existing follow-ups scheduled for migration to CONTENT_BUNDLE.
  "src/app/[locale]/page.tsx",
  "src/components/FlashcardReviewSession.tsx",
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
    const index = buildSearchIndex(CONTENT_BUNDLE, CHOUKAI_SLOTS_N5);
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

  it("enforces N4 cadence bounds in scripts/generate-n4-s1-audio.py including string overrides", () => {
    const scriptPath = path.join(ROOT, "scripts/generate-n4-s1-audio.py");
    execFileSync("python3", ["-m", "py_compile", scriptPath]);

    const probe = [
      "import importlib.util, pathlib",
      `spec = importlib.util.spec_from_file_location('n4_audio', ${JSON.stringify(scriptPath)})`,
      "mod = importlib.util.module_from_spec(spec)",
      "spec.loader.exec_module(mod)",
      "assert mod.clamp_rate(-8, False) == -5",
      "assert mod.clamp_rate(2, False) == 0",
      "assert mod.clamp_rate(-3, False) == -3",
      "assert mod.clamp_rate(-8, True) == -8",
      "src = pathlib.Path(spec.origin).read_text()",
      "assert 'clamp_rate(parsed, allow_custom)' in src",
    ].join("\n");

    execFileSync("python3", ["-c", probe]);
  });
});
