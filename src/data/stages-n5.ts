import type { LearningStage } from "@/lib/content/schema";

/**
 * Canonical JLPT N5 Stages (S0–S6), authored incrementally per batch.
 * Currently includes Stage 0 (`n5-s0`) as the first tracer bullet.
 */
export const N5_STAGES: readonly LearningStage[] = [
  {
    id: "n5-s0",
    track: "jlpt-n5",
    level: "N5",
    order: 0,
    title: {
      id: "Baca & Bunyi Dasar",
      en: "Script & Basic Sounds",
    },
    description: {
      id: "Kuasai ritme mora, vokal panjang, sokuon っ, salam hari pertama, hiragana lengkap, dakuten/yōon/partikel bacaan khusus, serta katakana & kata serapan sebelum masuk ke tata bahasa N5.",
      en: "Master mora rhythm, long vowels, small っ, day-one greetings, full hiragana, dakuten/yōon/special particle readings, and katakana loanwords before starting N5 grammar.",
    },
    defaultRomaji: true,
    defaultFuriganaMode: "all",
    optionalSkip: true,
    unitIds: [
      "n5-s0-u01-sounds-rhythm",
      "n5-s0-u02-hiragana-core",
      "n5-s0-u03-hiragana-combos",
      "n5-s0-u04-katakana-loanwords",
    ],
    reviewUnitId: "n5-s0-r01-script-check",
  },
];
