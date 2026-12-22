import { describe, expect, it } from "vitest";
import { resolveStageScaffolding } from "@/lib/scaffolding";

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
        { defaultRomaji: true, defaultFuriganaMode: "all" },
        { showRomaji: true, showFurigana: true },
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
