import { KANJI_N5 } from "@/data/kanji-n5";
import type {
  FuriganaMode,
  LearningStage,
  TokenSegment,
} from "@/lib/content/schema";

const HAN_CHAR_REGEX = /\p{Script=Han}/gu;

export interface ScaffoldingSettings {
  showRomaji: boolean;
  showFurigana: boolean;
  furiganaMode: FuriganaMode;
  locked: boolean;
}

export type FuriganaOverrideMode = "stage-default" | "all" | "off";

export function cycleFuriganaOverrideMode(
  mode: FuriganaOverrideMode,
): FuriganaOverrideMode {
  switch (mode) {
    case "stage-default":
      return "all";
    case "all":
      return "off";
    case "off":
      return "stage-default";
  }
}

export function getFuriganaOverridePatch(
  mode: FuriganaOverrideMode,
): Pick<ScaffoldingOverrides, "showFurigana" | "furiganaMode"> {
  if (mode === "all") {
    return { showFurigana: true, furiganaMode: "all" };
  }
  if (mode === "off") {
    return { showFurigana: false, furiganaMode: "selective" };
  }
  return {};
}

export interface ScaffoldingOverrides {
  showRomaji?: boolean;
  showFurigana?: boolean;
  furiganaMode?: FuriganaMode;
}

/**
 * Builds a character lookup set from kanji entries for `beyond-n5` tapering.
 */
export function createKnownKanjiSet(
  entries: readonly { char: string }[],
): ReadonlySet<string> {
  const chars = new Set<string>();
  for (const entry of entries) {
    if (entry.char.length > 0) {
      chars.add(entry.char);
    }
  }
  return chars;
}

export const N5_KANJI_SET: ReadonlySet<string> = createKnownKanjiSet(KANJI_N5);

export function splitTrailingPunctuation(surface: string): {
  core: string;
  trailing: string;
} {
  const match = /^([\s\S]*?)([。、！？.,!?]+)$/.exec(surface);
  if (!match || !match[1]) {
    return { core: surface, trailing: "" };
  }
  return { core: match[1], trailing: match[2] };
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
  const furiganaMode =
    overrides.furiganaMode ?? stage?.defaultFuriganaMode ?? "all";
  const defaultFurigana = furiganaMode !== "selective";

  return {
    showRomaji: overrides.showRomaji ?? defaultRomaji,
    showFurigana: overrides.showFurigana ?? defaultFurigana,
    furiganaMode,
    locked: false,
  };
}

/**
 * Determines whether furigana should render for a single segment or vocab word.
 * Rule precedence matches spec §2 so strict hiding (`showFurigana: false`) always wins.
 */
export function shouldShowSegmentFurigana(
  segment: Pick<TokenSegment, "surface" | "reading" | "preserveFurigana">,
  settings: Pick<ScaffoldingSettings, "showFurigana" | "furiganaMode">,
  knownKanjiSet: ReadonlySet<string>,
): boolean {
  if (!settings.showFurigana) return false;
  const reading = segment.reading?.trim();
  if (!reading) return false;
  const { core } = splitTrailingPunctuation(segment.surface);
  if (reading === core) return false;
  if (segment.preserveFurigana === true) return true;
  if (settings.furiganaMode === "all") return true;
  if (settings.furiganaMode === "selective") return false;

  // Exclude iteration mark `々` (matched by Script=Han in Unicode) so it inherits the preceding kanji's level.
  const kanjiChars = core
    .match(HAN_CHAR_REGEX)
    ?.filter((char) => char !== "々");
  if (!kanjiChars || kanjiChars.length === 0) return false;
  return kanjiChars.some((char) => !knownKanjiSet.has(char));
}
