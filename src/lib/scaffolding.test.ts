import { describe, expect, it } from "vitest";
import { tokenSegmentSchema } from "@/lib/content/schema";
import {
  N5_KANJI_SET,
  createKnownKanjiSet,
  cycleFuriganaOverrideMode,
  getFuriganaOverridePatch,
  resolveStageScaffolding,
  shouldShowSegmentFurigana,
} from "@/lib/scaffolding";

describe("tokenSegmentSchema preserveFurigana", () => {
  it("accepts boolean or undefined preserveFurigana and rejects non-boolean values", () => {
    expect(
      tokenSegmentSchema.parse({
        surface: "今日",
        reading: "きょう",
        preserveFurigana: true,
      }).preserveFurigana,
    ).toBe(true);

    expect(
      tokenSegmentSchema.parse({
        surface: "時間",
        reading: "じかん",
        preserveFurigana: false,
      }).preserveFurigana,
    ).toBe(false);

    expect(
      tokenSegmentSchema.parse({
        surface: "時間",
        reading: "じかん",
      }).preserveFurigana,
    ).toBeUndefined();

    expect(
      tokenSegmentSchema.safeParse({
        surface: "今日",
        reading: "きょう",
        preserveFurigana: "true",
      }).success,
    ).toBe(false);

    expect(
      tokenSegmentSchema.safeParse({
        surface: "今日",
        reading: "きょう",
        preserveFurigana: 1,
      }).success,
    ).toBe(false);
  });
});

describe("resolveStageScaffolding", () => {
  it("defaults romaji ON for Stage 0 and OFF for Stage 1+", () => {
    expect(
      resolveStageScaffolding({
        defaultRomaji: true,
        defaultFuriganaMode: "all",
      }),
    ).toEqual({
      showRomaji: true,
      showFurigana: true,
      furiganaMode: "all",
      locked: false,
    });

    expect(
      resolveStageScaffolding({
        defaultRomaji: false,
        defaultFuriganaMode: "all",
      }),
    ).toEqual({
      showRomaji: false,
      showFurigana: true,
      furiganaMode: "all",
      locked: false,
    });
  });

  it("honors manual overrides outside strict exam mode and locks during strict exam", () => {
    expect(
      resolveStageScaffolding(
        { defaultRomaji: false, defaultFuriganaMode: "all" },
        { showRomaji: true, showFurigana: false },
      ),
    ).toEqual({
      showRomaji: true,
      showFurigana: false,
      furiganaMode: "all",
      locked: false,
    });

    expect(
      resolveStageScaffolding(
        { defaultRomaji: false, defaultFuriganaMode: "beyond-n5" },
        {},
      ),
    ).toEqual({
      showRomaji: false,
      showFurigana: true,
      furiganaMode: "beyond-n5",
      locked: false,
    });

    expect(
      resolveStageScaffolding(
        { defaultRomaji: false, defaultFuriganaMode: "beyond-n5" },
        { showFurigana: true, furiganaMode: "all" },
      ),
    ).toEqual({
      showRomaji: false,
      showFurigana: true,
      furiganaMode: "all",
      locked: false,
    });

    expect(
      resolveStageScaffolding(
        { defaultRomaji: false, defaultFuriganaMode: "beyond-n5" },
        { showFurigana: false, furiganaMode: "selective" },
      ),
    ).toEqual({
      showRomaji: false,
      showFurigana: false,
      furiganaMode: "selective",
      locked: false,
    });

    expect(
      resolveStageScaffolding(
        { defaultRomaji: true, defaultFuriganaMode: "beyond-n5" },
        { showRomaji: true, showFurigana: true, furiganaMode: "all" },
        { strictExam: true },
      ),
    ).toEqual({
      showRomaji: false,
      showFurigana: false,
      furiganaMode: "selective",
      locked: true,
    });
  });
});

describe("N5_KANJI_SET and createKnownKanjiSet", () => {
  it("builds the 100-kanji JLPT N5 lookup set cleanly", () => {
    expect(N5_KANJI_SET.size).toBe(100);
    for (const char of ["日", "今", "大", "人", "一", "二", "時", "間", "読"]) {
      expect(N5_KANJI_SET.has(char)).toBe(true);
    }
    for (const char of ["仕", "明", "昨"]) {
      expect(N5_KANJI_SET.has(char)).toBe(false);
    }

    const customSet = createKnownKanjiSet([{ char: "日" }, { char: "本" }]);
    expect(customSet.size).toBe(2);
    expect(customSet.has("日")).toBe(true);
    expect(customSet.has("人")).toBe(false);
  });
});

describe("shouldShowSegmentFurigana", () => {
  const beyondN5Stage = {
    defaultRomaji: false,
    defaultFuriganaMode: "beyond-n5" as const,
  };

  it("handles all and selective modes including missing or redundant readings", () => {
    const allSettings = { showFurigana: true, furiganaMode: "all" as const };
    const selectiveSettings = {
      showFurigana: true,
      furiganaMode: "selective" as const,
    };

    expect(
      shouldShowSegmentFurigana(
        { surface: "時間", reading: "じかん" },
        allSettings,
        N5_KANJI_SET,
      ),
    ).toBe(true);
    expect(
      shouldShowSegmentFurigana(
        { surface: "ありがとう。", reading: "ありがとう" },
        allSettings,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "ます" },
        allSettings,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "時間", reading: "   ", preserveFurigana: true },
        allSettings,
        N5_KANJI_SET,
      ),
    ).toBe(false);

    expect(
      shouldShowSegmentFurigana(
        { surface: "時間", reading: "じかん" },
        selectiveSettings,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "今日", reading: "きょう", preserveFurigana: true },
        selectiveSettings,
        N5_KANJI_SET,
      ),
    ).toBe(true);
  });

  it("tapers N5 kanji under beyond-n5 while preserving beyond-N5 kanji and ateji overrides", () => {
    const beyondN5 = resolveStageScaffolding(beyondN5Stage);

    // Pure N5 kanji hidden under beyond-n5 (including okurigana & trailing punctuation)
    expect(
      shouldShowSegmentFurigana(
        { surface: "時間", reading: "じかん" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "毎日。", reading: "まいにち" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "読める", reading: "よめる" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "人々", reading: "ひとびと" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "人々", reading: "ひとびと", preserveFurigana: true },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(true);
    expect(
      shouldShowSegmentFurigana(
        { surface: "様々", reading: "さまざま" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(true);

    // Ateji / irregular N5 kanji hidden without override, preserved with preserveFurigana: true
    for (const [surface, reading] of [
      ["今日", "きょう"],
      ["大人", "おとな"],
      ["一人", "ひとり"],
      ["二人", "ふたり"],
    ] as const) {
      expect(
        shouldShowSegmentFurigana(
          { surface, reading },
          beyondN5,
          N5_KANJI_SET,
        ),
      ).toBe(false);
      expect(
        shouldShowSegmentFurigana(
          { surface, reading, preserveFurigana: true },
          beyondN5,
          N5_KANJI_SET,
        ),
      ).toBe(true);
    }

    // Mixed N5 + N4 kanji stays visible
    expect(
      shouldShowSegmentFurigana(
        { surface: "明日", reading: "あした" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(true);
    expect(
      shouldShowSegmentFurigana(
        { surface: "昨日", reading: "きのう" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(true);

    // Pure N4 kanji stays visible
    expect(
      shouldShowSegmentFurigana(
        { surface: "仕事", reading: "しごと" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(true);

    // Kana-only tokens hidden under beyond-n5
    expect(
      shouldShowSegmentFurigana(
        { surface: "バイト", reading: "ばいと" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "こんにちは", reading: "こんにちは" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(false);
  });

  it("supports manual overrides and locks out all furigana during strict exam mode", () => {
    const showAll = resolveStageScaffolding(beyondN5Stage, {
      showFurigana: true,
      furiganaMode: "all",
    });
    const hideAll = resolveStageScaffolding(beyondN5Stage, {
      showFurigana: false,
      furiganaMode: "selective",
    });
    const strictExam = resolveStageScaffolding(
      beyondN5Stage,
      { showFurigana: true, furiganaMode: "all" },
      { strictExam: true },
    );

    expect(
      shouldShowSegmentFurigana(
        { surface: "時間", reading: "じかん" },
        showAll,
        N5_KANJI_SET,
      ),
    ).toBe(true);

    expect(
      shouldShowSegmentFurigana(
        { surface: "仕事", reading: "しごと" },
        hideAll,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "今日", reading: "きょう", preserveFurigana: true },
        hideAll,
        N5_KANJI_SET,
      ),
    ).toBe(false);

    expect(
      shouldShowSegmentFurigana(
        { surface: "仕事", reading: "しごと" },
        strictExam,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "今日", reading: "きょう", preserveFurigana: true },
        strictExam,
        N5_KANJI_SET,
      ),
    ).toBe(false);
  });

  it("evaluates plain vocabulary card entries with the same logic", () => {
    const beyondN5 = resolveStageScaffolding(beyondN5Stage);
    const allSettings = resolveStageScaffolding(beyondN5Stage, {
      showFurigana: true,
      furiganaMode: "all",
    });

    expect(
      shouldShowSegmentFurigana(
        { surface: "食べる", reading: "たべる" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(false);
    expect(
      shouldShowSegmentFurigana(
        { surface: "食べる", reading: "たべる" },
        allSettings,
        N5_KANJI_SET,
      ),
    ).toBe(true);
    expect(
      shouldShowSegmentFurigana(
        { surface: "仕事", reading: "しごと" },
        beyondN5,
        N5_KANJI_SET,
      ),
    ).toBe(true);
  });
});

describe("unified FuriganaOverrideMode helpers", () => {
  it("cycles stage-default -> all -> off -> stage-default and emits matching override patches", () => {
    expect(cycleFuriganaOverrideMode("stage-default")).toBe("all");
    expect(cycleFuriganaOverrideMode("all")).toBe("off");
    expect(cycleFuriganaOverrideMode("off")).toBe("stage-default");

    expect(getFuriganaOverridePatch("stage-default")).toEqual({});
    expect(getFuriganaOverridePatch("all")).toEqual({
      showFurigana: true,
      furiganaMode: "all",
    });
    expect(getFuriganaOverridePatch("off")).toEqual({
      showFurigana: false,
      furiganaMode: "selective",
    });
  });
});
