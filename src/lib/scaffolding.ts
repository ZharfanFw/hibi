import type { FuriganaMode, LearningStage } from "@/lib/content/schema";

export interface ScaffoldingSettings {
  showRomaji: boolean;
  showFurigana: boolean;
  furiganaMode: FuriganaMode;
  locked: boolean;
}

export interface ScaffoldingOverrides {
  showRomaji?: boolean;
  showFurigana?: boolean;
}

/**
 * Resolves effective reading-aid visibility for a unit from its parent Stage.
 * - Stage 0 defaults romaji ON and furigana ON.
 * - Stage 1+ defaults romaji OFF and furigana per `stage.defaultFuriganaMode`.
 * - Manual overrides are honored outside strict exam mode.
 */
export function resolveStageScaffolding(
  stage: Pick<LearningStage, "defaultRomaji" | "defaultFuriganaMode"> | undefined,
  overrides: ScaffoldingOverrides = {},
  options: { strictExam?: boolean } = {},
): ScaffoldingSettings {
  if (options.strictExam) {
    return {
      showRomaji: false,
      showFurigana: false,
      furiganaMode: "selective",
      locked: true,
    };
  }

  const defaultRomaji = stage?.defaultRomaji ?? false;
  const furiganaMode = stage?.defaultFuriganaMode ?? "all";
  const defaultFurigana = furiganaMode !== "selective";

  return {
    showRomaji: overrides.showRomaji ?? defaultRomaji,
    showFurigana: overrides.showFurigana ?? defaultFurigana,
    furiganaMode,
    locked: false,
  };
}
