import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import type { TokenSegment } from "@/lib/content/schema";
import { validateContentBundle } from "@/lib/content/validator";
import { resolveStageScaffolding } from "@/lib/scaffolding";
import { createDefaultSnapshot } from "@/lib/storage";
import { evaluateBadges } from "@/lib/streak";

const ATEJI_SURFACES = new Set(["今日", "明日", "昨日", "大人", "一人", "二人"]);
const STUDY_UNIT_IDS = [
  "n4-s1-u01-potential-form",
  "n4-s1-u02-transitive-intransitive",
  "n4-s1-u03-prep-and-habits",
  "n4-s1-u04-plans-volitional",
] as const;
const REVIEW_UNIT_ID = "n4-s1-r01-s1-checkpoint";
const ALL_S1_UNIT_IDS = [...STUDY_UNIT_IDS, REVIEW_UNIT_ID] as const;

function collectPublicPaths(subDir: string, ext: string): Set<string> {
  const root = path.join(process.cwd(), "public", subDir);
  const paths = new Set<string>();
  if (!fs.existsSync(root)) return paths;

  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(ext)) {
        const rel = path.relative(path.join(process.cwd(), "public"), full);
        paths.add(`/${rel.split(path.sep).join("/")}`);
      }
    }
  };
  walk(root);
  return paths;
}

function assertDiskMp3(url: string | undefined, label: string): void {
  expect(url, `${label} missing audio URL`).toMatch(/^\/audio\/(choukai-n4|dialogues-n4)\/.+\.mp3$/);
  const diskPath = path.join(process.cwd(), "public", url!.replace(/^\//, ""));
  expect(fs.existsSync(diskPath), `missing MP3 on disk: ${diskPath}`).toBe(true);
  expect(fs.statSync(diskPath).size, `empty MP3 on disk: ${diskPath}`).toBeGreaterThan(1024);
}

describe("Stage 1 JLPT N4 (n4-s1) — Aktivasi CONTENT_BUNDLE & Review Unit", () => {
  const stage = (CONTENT_BUNDLE.stages ?? []).find((s) => s.id === "n4-s1");
  const n4Units = CONTENT_BUNDLE.units.filter((u) => u.stageId === "n4-s1");
  const n4Kanji = CONTENT_BUNDLE.kanji.filter((k) => k.jlptLevel === "N4");
  const n4Vocab = CONTENT_BUNDLE.vocab.filter((v) => v.jlptLevel === "N4");
  const n4Grammar = CONTENT_BUNDLE.grammar.filter((g) => g.jlptLevel === "N4");
  const n4Dokkai = CONTENT_BUNDLE.dokkai.filter((d) => d.jlptLevel === "N4");
  const n4Choukai = (CONTENT_BUNDLE.choukai ?? []).filter((c) => c.jlptLevel === "N4");

  it("activates Stage n4-s1 with track metadata, scaffolding decay, free tier, and ordered units 1..5", () => {
    expect(stage).toBeDefined();
    expect(stage?.track).toBe("jlpt-n4");
    expect(stage?.level).toBe("N4");
    expect(stage?.order).toBe(1);
    expect(stage?.defaultRomaji).toBe(false);
    expect(stage?.defaultFuriganaMode).toBe("beyond-n5");
    expect(stage?.optionalSkip).toBe(false);
    expect(stage?.unitIds).toEqual([...STUDY_UNIT_IDS]);
    expect(stage?.reviewUnitId).toBe(REVIEW_UNIT_ID);

    const scaffolding = resolveStageScaffolding(stage);
    expect(scaffolding.showRomaji).toBe(false);
    expect(scaffolding.furiganaMode).toBe("beyond-n5");

    expect(n4Units.map((u) => u.id)).toEqual([...ALL_S1_UNIT_IDS]);
    expect(n4Units.map((u) => u.order)).toEqual([1, 2, 3, 4, 5]);

    for (const unit of n4Units) {
      expect(unit.level).toBe("N4");
      expect(unit.tier).toBe("free");
      expect(unit.sourceType).toBe("original");
      expect(unit.canDo?.id.trim().length).toBeGreaterThan(0);
      expect(unit.canDo?.en?.trim().length).toBeGreaterThan(0);
      expect(unit.storyOpener?.id.trim().length).toBeGreaterThan(0);
      expect(unit.storyOpener?.en?.trim().length).toBeGreaterThan(0);
      expect(unit.cultureNote?.id.trim().length).toBeGreaterThan(0);
      expect(unit.cultureNote?.en?.trim().length).toBeGreaterThan(0);
    }
  });

  it("bundles 96 reviewed vocab (84 core + 12 bonus), 30 kanji with SVGs, 14 grammar, 5 dokkai, 5 choukai, and all MP3s on disk", () => {
    expect(n4Kanji).toHaveLength(30);
    expect(n4Vocab).toHaveLength(96);
    expect(n4Grammar).toHaveLength(14);
    expect(n4Dokkai).toHaveLength(5);
    expect(n4Choukai).toHaveLength(5);

    const coreIds = STUDY_UNIT_IDS.flatMap((id) => {
      const unit = n4Units.find((u) => u.id === id)!;
      expect(unit.coreVocabIds?.length).toBe(21);
      expect(unit.bonusVocabIds?.length).toBe(3);
      return unit.coreVocabIds ?? [];
    });
    const bonusIds = STUDY_UNIT_IDS.flatMap(
      (id) => n4Units.find((u) => u.id === id)?.bonusVocabIds ?? [],
    );
    expect(coreIds).toHaveLength(84);
    expect(new Set(coreIds).size).toBe(84);
    expect(bonusIds).toHaveLength(12);
    expect(new Set([...coreIds, ...bonusIds]).size).toBe(96);

    for (const k of n4Kanji) {
      expect(k.tier).toBe("free");
      expect(k.translationStatus?.id).toBe("reviewed");
      expect(k.translationStatus?.en).toBe("reviewed");
      expect(k.provenance?.source).toBe("kanjidic2");
      expect(k.provenance?.sourceId).toMatch(/^ucs:/);
      expect(k.provenance?.license).toBeTruthy();
      expect(k.provenance?.importedAt).toBeTruthy();
      expect(k.strokeOrderRefIds.length).toBeGreaterThanOrEqual(1);
      const ref = CONTENT_BUNDLE.strokeOrderRefs.find((r) => r.id === k.strokeOrderRefIds[0]);
      expect(ref, `missing strokeOrderRef for ${k.id}`).toBeDefined();
      const svgDisk = path.join(process.cwd(), "public", ref!.svgPath.replace(/^\//, ""));
      expect(fs.existsSync(svgDisk), `missing SVG on disk: ${svgDisk}`).toBe(true);
    }

    for (const v of n4Vocab) {
      expect(v.tier).toBe("free");
      expect(v.translationStatus?.id).toBe("reviewed");
      expect(v.translationStatus?.en).toBe("reviewed");
      expect(v.meaning.id.trim().length).toBeGreaterThan(0);
      expect(v.meaning.en?.trim().length).toBeGreaterThan(0);
      expect(v.provenance?.source).toBe("jmdict");
      expect(v.provenance?.sourceId).toMatch(/^jmdict:/);
      expect(v.provenance?.license).toBeTruthy();
      expect(v.provenance?.importedAt).toBeTruthy();
      for (const ex of v.examples) {
        expect(ex.translation.id).not.toMatch(/Ini adalah/i);
        expect(ex.translation.id).not.toMatch(/\[DRAFT\]/i);
        expect(ex.translation.en?.trim().length).toBeGreaterThan(0);
      }
    }

    for (const g of n4Grammar) {
      expect(g.tier).toBe("free");
      expect(g.translationStatus?.id).toBe("reviewed");
      expect(g.translationStatus?.en).toBe("reviewed");
      expect(g.explanation.id).not.toMatch(/Ini adalah/i);
      expect(g.explanation.en?.trim().length).toBeGreaterThan(0);
    }

    for (const d of n4Dokkai) {
      expect(d.tier).toBe("free");
      expect(d.translationStatus?.id).toBe("reviewed");
      expect(d.translationStatus?.en).toBe("reviewed");
      expect(d.translation.id).not.toMatch(/Ini adalah/i);
      expect(d.translation.en?.trim().length).toBeGreaterThan(0);
      expect(d.questions?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    for (const c of n4Choukai) {
      expect(c.tier).toBe("free");
      expect(c.ttsScript?.rate).toBeGreaterThanOrEqual(0.95);
      expect(c.ttsScript?.rate).toBeLessThanOrEqual(1.0);
      assertDiskMp3(c.audio.url, c.id);
      expect(c.questions?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    for (const unit of n4Units) {
      for (const dlg of unit.dialogues ?? []) {
        assertDiskMp3(dlg.audio?.url, dlg.id);
      }
      for (const q of unit.miniCheck) {
        if (q.audio?.url) {
          assertDiskMp3(q.audio.url, q.id);
        }
      }
    }
  });

  it("validates n4-s1-r01-s1-checkpoint review summary, ateji preserveFurigana, and 12 mixed miniCheck items", () => {
    const review = n4Units.find((u) => u.id === REVIEW_UNIT_ID)!;
    expect(review.unitKind).toBe("review");
    expect(review.order).toBe(5);
    expect(review.tier).toBe("free");
    expect(review.coreVocabIds).toEqual([]);
    expect(review.bonusVocabIds).toEqual([]);
    expect(review.kanjiIds).toEqual([]);
    expect(review.prerequisiteUnitIds).toEqual(["n4-s1-u04-plans-volitional"]);
    expect(review.dokkaiIds).toEqual(["dokkai-n4-s1-r01-first-month-reflection"]);
    expect(review.choukaiIds).toEqual(["choukai-n4-s1-r01-first-month-check"]);

    const patternText = (review.reviewSummary?.patternMap ?? [])
      .map((p) => p.id)
      .join("\n");
    expect(review.reviewSummary?.patternMap.length ?? 0).toBeGreaterThanOrEqual(6);
    expect(patternText).toContain("可能形");
    expect(patternText).toContain("意向形");
    expect(patternText).toContain("自動詞 / 他動詞");
    expect(patternText).toContain("〜てある");
    expect(patternText).toContain("〜ておく");
    expect(patternText).toContain("〜ている");
    expect(patternText).toContain("〜ようにする");
    expect(patternText).toContain("〜ことにする");
    expect(review.reviewSummary?.confusedPairs.length ?? 0).toBeGreaterThanOrEqual(6);

    expect(review.miniCheck.length).toBeGreaterThanOrEqual(10);
    expect(review.miniCheck.length).toBeLessThanOrEqual(12);
    expect(review.miniCheck.length).toBe(12);

    const starQuestions = review.miniCheck.filter((q) => Boolean(q.starOrder));
    expect(starQuestions.length).toBeGreaterThanOrEqual(1);
    for (const q of starQuestions) {
      expect(q.starOrder!.correctOrderOptionIds).not.toEqual(["a", "b", "c", "d"]);
    }

    const audioQuestions = review.miniCheck.filter((q) => Boolean(q.audio?.url));
    expect(audioQuestions.length).toBeGreaterThanOrEqual(1);
    for (const q of audioQuestions) {
      assertDiskMp3(q.audio?.url, q.id);
    }

    const r01Segments: TokenSegment[] = [
      ...(n4Dokkai.find((d) => d.id === "dokkai-n4-s1-r01-first-month-reflection")?.segments ?? []),
      ...(n4Choukai.find((c) => c.id === "choukai-n4-s1-r01-first-month-check")?.segments ?? []),
      ...(review.dialogues ?? []).flatMap((dlg) => dlg.turns.flatMap((t) => t.segments)),
      ...review.miniCheck.flatMap((q) => q.segments ?? []),
    ];
    const missingPreserve = r01Segments.filter(
      (seg) => ATEJI_SURFACES.has(seg.surface) && seg.preserveFurigana !== true,
    );
    expect(missingPreserve).toEqual([]);
  });

  it("isolates legacy N5 unit badges from N4 order: 1 and unlocks stage-n4-s1 only when all 5 units finish", () => {
    const base = createDefaultSnapshot("UTC");
    const completedAt = "2026-12-25T12:00:00.000Z";

    const makeCompleted = (unitId: string) => ({
      unitId,
      completedItemIds: [] as string[],
      miniCheckAttempts: 1,
      lastVisitedAt: completedAt,
      completedAt,
    });

    const onlyU01 = evaluateBadges({
      ...base,
      unitProgress: {
        "n4-s1-u01-potential-form": makeCompleted("n4-s1-u01-potential-form"),
      },
    });
    expect(onlyU01.badges["unit-n5-01"]).toBeUndefined();
    expect(onlyU01.badges["stage-n4-s1"]).toBeUndefined();

    const onlyStudyUnits = evaluateBadges({
      ...base,
      unitProgress: Object.fromEntries(
        STUDY_UNIT_IDS.map((id) => [id, makeCompleted(id)]),
      ),
    });
    expect(onlyStudyUnits.badges["stage-n4-s1"]).toBeUndefined();
    expect(onlyStudyUnits.badges["unit-n5-01"]).toBeUndefined();

    const allFive = evaluateBadges({
      ...base,
      unitProgress: Object.fromEntries(
        ALL_S1_UNIT_IDS.map((id) => [id, makeCompleted(id)]),
      ),
    });
    expect(allFive.badges["stage-n4-s1"]).toBeDefined();
    expect(allFive.badges["unit-n5-01"]).toBeUndefined();
    expect(allFive.badges["unit-n5-05"]).toBeUndefined();
  });

  it("passes validateContentBundle on the live CONTENT_BUNDLE with 0 blocking errors, 0 draft, 0 templates, 0 unmapped_n4_item, 0 duplicate_slug, and 0 N4 warnings", () => {
    const result = validateContentBundle(CONTENT_BUNDLE, {
      availableSvgPaths: collectPublicPaths("kanjivg", ".svg"),
      availableAudioPaths: collectPublicPaths("audio", ".mp3"),
    });

    expect(result.errors, JSON.stringify(result.errors, null, 2)).toEqual([]);
    expect(result.valid).toBe(true);

    const draftWarnings = result.warnings.filter((w) => w.code === "draft_translation");
    const templateWarnings = result.warnings.filter(
      (w) => w.code === "template_example_detected",
    );
    expect(draftWarnings).toEqual([]);
    expect(templateWarnings).toEqual([]);

    const n4Ids = new Set([
      ...n4Kanji.map((k) => k.id),
      ...n4Vocab.map((v) => v.id),
      ...n4Grammar.map((g) => g.id),
      ...n4Dokkai.map((d) => d.id),
      ...n4Choukai.map((c) => c.id),
      ...n4Units.map((u) => u.id),
      ...n4Units.flatMap((u) => u.miniCheck.map((q) => q.id)),
      ...n4Units.flatMap((u) => (u.dialogues ?? []).map((d) => d.id)),
    ]);
    const n4Warnings = result.warnings.filter(
      (w) => w.itemId && n4Ids.has(w.itemId),
    );
    expect(n4Warnings, JSON.stringify(n4Warnings, null, 2)).toEqual([]);
  });
});
