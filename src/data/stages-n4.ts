import type { LearningStage } from "@/lib/content/schema";

/**
 * Canonical JLPT N4 Stages within Track `jlpt-n4`.
 * Currently activates Stage 1 (`n4-s1`: 4 study units + 1 review unit).
 */
export const STAGES_N4: readonly LearningStage[] = [
  {
    id: "n4-s1",
    track: "jlpt-n4",
    level: "N4",
    order: 1,
    title: {
      id: "Kemampuan, Persiapan & Perubahan",
      en: "Ability, Preparation & Change",
    },
    description: {
      id: "Kuasai bentuk potensial (可能形) & 見える/聞こえる, pasangan kata kerja transitif/intransitif (自動詞/他動詞) + 〜てある vs 〜ている, persiapan & kebiasaan (〜ておく/〜ようにする/〜ようになる/〜なくなる), serta bentuk ajakan & rencana lanjut (意向形/〜ようと思う/〜予定だ/〜ことにする・なる) dengan romaji OFF dan furigana bertahap beyond-n5.",
      en: "Master potential form (可能形) & 見える/聞こえる, transitive/intransitive pairs (自動詞/他動詞) + 〜てある vs 〜ている, preparation & habits (〜ておく/〜ようにする/〜ようになる/〜なくなる), and volitional/plans (意向形/〜ようと思う/〜予定だ/〜ことにする・なる) with romaji OFF and beyond-n5 furigana tapering.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "beyond-n5",
    optionalSkip: false,
    unitIds: [
      "n4-s1-u01-potential-form",
      "n4-s1-u02-transitive-intransitive",
      "n4-s1-u03-prep-and-habits",
      "n4-s1-u04-plans-volitional",
    ],
    reviewUnitId: "n4-s1-r01-s1-checkpoint",
  },
];
