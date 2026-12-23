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
  {
    id: "n5-s1",
    track: "jlpt-n5",
    level: "N5",
    order: 1,
    title: {
      id: "Kalimat Pertama & Identitas",
      en: "First Sentences & Identity",
    },
    description: {
      id: "Susun kalimat perkenalan, kata tunjuk & kepemilikan, angka/harga/transaksi sederhana, serta jam/hari/tanggal dengan romaji default OFF untuk membiasakan membaca kana.",
      en: "Build self-introduction sentences, demonstratives & possession, numbers/prices/simple shopping, and time/days/dates with romaji OFF by default.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "all",
    optionalSkip: false,
    unitIds: [
      "n5-s1-u01-self-intro",
      "n5-s1-u02-pointing-possession",
      "n5-s1-u03-numbers-prices",
      "n5-s1-u04-time-calendar",
    ],
    reviewUnitId: "n5-s1-r01-identity-check",
  },
  {
    id: "n5-s2",
    track: "jlpt-n5",
    level: "N5",
    order: 2,
    title: {
      id: "Ruang, Keberadaan & Rutinitas",
      en: "Space, Existence & Routines",
    },
    description: {
      id: "Latih lokasi & keberadaan benda vs makhluk hidup (あります/います), kata kerja harian & lampau, transportasi & durasi, serta tempat aktivitas/teman/alat dengan Review Unit matriks partikel に vs で vs へ vs を.",
      en: "Practice places and existence (あります/います), daily verbs and past tense, transit and duration, and activity locations/companions/tools with a に vs で vs へ vs を particle review.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "all",
    optionalSkip: false,
    unitIds: [
      "n5-s2-u01-places-existence",
      "n5-s2-u02-daily-verbs",
      "n5-s2-u03-movement-transit",
      "n5-s2-u04-together-places",
    ],
    reviewUnitId: "n5-s2-r01-routine-particles",
  },
  {
    id: "n5-s3",
    track: "jlpt-n5",
    level: "N5",
    order: 3,
    title: {
      id: "Selera, Sifat & Cerita Singkat",
      en: "Tastes, Adjectives & Short Stories",
    },
    description: {
      id: "Deskripsikan tempat, rasa makanan, cuaca/alasan lampau, perbandingan & counter inti (つ/人/本/枚/台/回), serta keinginan & ajakan bersama Haruka sebelum masuk konjugasi 〜て.",
      en: "Describe places, food flavors, past weather and reasons, comparisons and core counters, and wants/invitations with Haruka before 〜て form.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "all",
    optionalSkip: false,
    unitIds: [
      "n5-s3-u01-i-na-adjectives",
      "n5-s3-u02-past-and-reasons",
      "n5-s3-u03-compare-and-rank",
      "n5-s3-u04-wants-and-invites",
    ],
    reviewUnitId: "n5-s3-r01-description-check",
  },
  {
    id: "n5-s4",
    track: "jlpt-n5",
    level: "N5",
    order: 4,
    title: {
      id: "Keluarga, Tubuh & Sambungan 〜て",
      en: "Family, Body & Te-Form Connections",
    },
    description: {
      id: "Kuasai konjugasi 〜て (Grup 1/2/3, 行く → 行って), petunjuk arah kota, serta perbedaan 〜ています (progres vs status) dan 知っています/知りません vs 分かります. Review Unit ditutup pada Stage 4B.",
      en: "Master 〜て conjugation (Groups 1/2/3, 行く → 行って), town directions, and 〜ています (progressive vs state) plus 知っています/知りません vs 分かります.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "all",
    optionalSkip: false,
    unitIds: [
      "n5-s4-u01-te-form-engine",
      "n5-s4-u02-directions-town",
      "n5-s4-u03-ongoing-and-states",
    ],
    // Ticket 07 updates this to n5-s4-r01-te-form-check when Stage 4B closes.
    reviewUnitId: "n5-s4-u03-ongoing-and-states",
  },
];
