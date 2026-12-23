import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { resolveStageScaffolding } from "@/lib/scaffolding";

describe("Stage 5 (n5-s5) — Bentuk Biasa, Pendapat & Bridge Pattern N5→N4", () => {
  const stage = (CONTENT_BUNDLE.stages ?? []).find((item) => item.id === "n5-s5");
  const studyIds = [
    "n5-s5-u01-plain-and-tenses",
    "n5-s5-u02-before-after-when",
    "n5-s5-u03-opinions-quotes",
    "n5-s5-u04-ability-advice-plans",
  ];
  const reviewId = "n5-s5-r01-plain-bridge-check";

  const bridgeGrammarIds = [
    "grammar-n5-nagara",
    "grammar-n5-koto-ga-dekiru",
    "grammar-n5-nakereba-narimasen",
    "grammar-n5-nakute-mo-ii",
    "grammar-n5-hou-ga-ii",
    "grammar-n5-tsumori",
    "grammar-n5-te-miru",
  ];

  const batch3OrphanGrammarIds = [
    "grammar-n5-nagara",
    "grammar-n5-te-kara",
    "grammar-n5-toki",
    "grammar-n5-koto-ga-dekiru",
    "grammar-n5-nakereba-narimasen",
    "grammar-n5-nakute-mo-ii",
    "grammar-n5-hou-ga-ii",
    "grammar-n5-tsumori",
  ];

  const batch3DokkaiIds = [
    "dokkai-n5-exam-notice-class",
    "dokkai-n5-exam-memo-workplace",
    "dokkai-n5-exam-essay-park",
    "dokkai-n5-exam-route-info",
  ];

  it("defines Stage 5 with 4 study units and 1 review unit, romaji OFF, and free tier", () => {
    expect(stage).toBeDefined();
    expect(stage?.defaultRomaji).toBe(false);
    expect(stage?.unitIds).toEqual(studyIds);
    expect(stage?.reviewUnitId).toBe(reviewId);
    expect(resolveStageScaffolding(stage).showRomaji).toBe(false);

    for (const id of studyIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      expect(unit, `missing unit ${id}`).toBeDefined();
      expect(unit?.stageId).toBe("n5-s5");
      expect(unit?.unitKind).toBe("study");
      expect(unit?.tier).toBe("free");
      expect(unit?.canDo?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.storyOpener?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.coreVocabIds?.length ?? 0).toBeGreaterThanOrEqual(18);
      expect(unit?.coreVocabIds?.length ?? 0).toBeLessThanOrEqual(22);
      expect(unit?.dokkaiIds.length).toBeGreaterThanOrEqual(1);
      expect(unit?.choukaiIds?.length ?? 0).toBeGreaterThanOrEqual(1);
      expect(unit?.cultureNote?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.miniCheck.length).toBeGreaterThanOrEqual(8);
      expect(unit?.miniCheck.length).toBeLessThanOrEqual(10);
      expect(unit?.miniCheck.some((q) => Boolean(q.starOrder))).toBe(true);
      expect(unit?.miniCheck.some((q) => Boolean(q.audio?.url))).toBe(true);

      // Dual polite/casual dialogues backed by MP3 files
      const registers = new Set((unit?.dialogues ?? []).map((d) => d.register));
      expect(registers.has("polite"), `${id} missing polite dialogue`).toBe(true);
      expect(registers.has("casual"), `${id} missing casual dialogue`).toBe(true);
      for (const dlg of unit?.dialogues ?? []) {
        expect(dlg.audio?.url).toMatch(/^\/audio\/dialogues-n5\/.+\.mp3$/);
        const diskPath = path.join(process.cwd(), "public", dlg.audio!.url!.replace(/^\//, ""));
        expect(fs.existsSync(diskPath), `missing dialogue MP3 ${diskPath}`).toBe(true);
      }
    }

    const review = CONTENT_BUNDLE.units.find((item) => item.id === reviewId);
    expect(review).toBeDefined();
    expect(review?.unitKind).toBe("review");
    expect(review?.tier).toBe("free");
    expect(review?.reviewSummary?.patternMap.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(review?.reviewSummary?.confusedPairs.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(review?.miniCheck.length).toBeGreaterThanOrEqual(10);
    expect(review?.miniCheck.length).toBeLessThanOrEqual(12);
  });

  it("maps all 8 batch3 orphan grammar entries, missing N5 patterns, and tags Bridge Patterns", () => {
    const grammarMap = new Map(CONTENT_BUNDLE.grammar.map((g) => [g.id, g]));
    const stage5GrammarIds = new Set<string>();
    for (const id of [...studyIds, reviewId]) {
      const unit = CONTENT_BUNDLE.units.find((u) => u.id === id);
      for (const gId of unit?.grammarIds ?? []) stage5GrammarIds.add(gId);
    }

    for (const gId of [
      ...batch3OrphanGrammarIds,
      "grammar-n5-tari-tari-suru",
      "grammar-n5-ta-koto-ga-aru",
      "grammar-n5-te-miru",
      "grammar-n5-mashou-ka",
      "grammar-n5-kedo-contrast",
    ]) {
      expect(stage5GrammarIds.has(gId), `unmapped grammar ${gId}`).toBe(true);
      const entry = grammarMap.get(gId);
      expect(entry, `missing grammar ${gId}`).toBeDefined();
      expect(entry?.formation?.id.trim().length, `missing formation on ${gId}`).toBeGreaterThan(0);
      expect(entry?.examples.length ?? 0, `too few examples on ${gId}`).toBeGreaterThanOrEqual(2);
      expect(entry?.commonMistakes?.length ?? 0, `missing commonMistakes on ${gId}`).toBeGreaterThanOrEqual(1);
    }

    for (const gId of bridgeGrammarIds) {
      expect(grammarMap.get(gId)?.isBridge, `expected isBridge: true on ${gId}`).toBe(true);
    }
  });

  it("maps all 4 batch3 dokkai entries into Stage 5 units", () => {
    const mappedDokkai = new Set<string>();
    for (const id of [...studyIds, reviewId]) {
      const unit = CONTENT_BUNDLE.units.find((u) => u.id === id);
      for (const dId of unit?.dokkaiIds ?? []) mappedDokkai.add(dId);
    }
    for (const dId of batch3DokkaiIds) {
      expect(mappedDokkai.has(dId), `unmapped batch3 dokkai ${dId}`).toBe(true);
    }
  });

  it("curates all 155 remaining draft N5 vocab entries to reviewed with zero templates and no duplicate core", () => {
    const vocabMap = new Map(CONTENT_BUNDLE.vocab.map((v) => [v.id, v]));
    const priorCore = new Set<string>();
    for (const unit of CONTENT_BUNDLE.units) {
      if (unit.stageId && ["n5-s0", "n5-s1", "n5-s2", "n5-s3", "n5-s4"].includes(unit.stageId)) {
        for (const id of unit.coreVocabIds ?? []) priorCore.add(id);
      }
    }

    const s5Core = new Set<string>();
    const linked = new Set<string>();
    for (const id of studyIds) {
      const unit = CONTENT_BUNDLE.units.find((u) => u.id === id);
      for (const vId of unit?.coreVocabIds ?? []) {
        expect(priorCore.has(vId), `duplicate core from S0-S4: ${vId}`).toBe(false);
        expect(s5Core.has(vId), `duplicate core inside S5: ${vId}`).toBe(false);
        s5Core.add(vId);
        linked.add(vId);
      }
      for (const vId of unit?.bonusVocabIds ?? []) linked.add(vId);
    }
    expect(s5Core.size).toBe(80);

    for (const vId of linked) {
      const entry = vocabMap.get(vId);
      expect(entry, `missing vocab ${vId}`).toBeDefined();
      expect(entry?.tier).toBe("free");
      if (entry?.sourceType !== "original") {
        expect(entry?.translationStatus?.id, `draft id on ${vId}`).toBe("reviewed");
        expect(entry?.provenance?.source, `missing provenance on ${vId}`).toBeTruthy();
      }
      for (const ex of entry?.examples ?? []) {
        expect(ex.translation.id.toLowerCase()).not.toContain("ini adalah");
      }
    }
  });

  it("bundles 5 Stage 5 choukai MP3 files that exist on disk", () => {
    const choukaiList = (CONTENT_BUNDLE.choukai ?? []).filter((item) =>
      item.id.startsWith("choukai-n5-s5-"),
    );
    expect(choukaiList.length).toBe(5);

    for (const item of choukaiList) {
      expect(item.audio.url).toMatch(/^\/audio\/choukai-n5\/.+\.mp3$/);
      const diskPath = path.join(process.cwd(), "public", item.audio.url!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `missing choukai MP3 ${diskPath}`).toBe(true);
      expect(item.questions?.length ?? 0).toBeGreaterThanOrEqual(1);
    }
  });
});
