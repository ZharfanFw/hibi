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
      id: "Kuasai konjugasi 〜て (Grup 1/2/3, 行く → 行って), petunjuk arah kota, 〜ています (progres vs status), izin/larangan/permintaan negatif sopan, keluarga (uchi/soto), keluhan fisik, serta あげる/もらう/くれる.",
      en: "Master 〜て conjugation (Groups 1/2/3, 行く → 行って), town directions, 〜ています (progressive vs state), permission/prohibition/negative requests, uchi/soto family terms, body complaints, and あげる/もらう/くれる.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "all",
    optionalSkip: false,
    unitIds: [
      "n5-s4-u01-te-form-engine",
      "n5-s4-u02-directions-town",
      "n5-s4-u03-ongoing-and-states",
      "n5-s4-u04-permission-rules",
      "n5-s4-u05-family-health-giving",
    ],
    reviewUnitId: "n5-s4-r01-te-form-check",
  },
  {
    id: "n5-s5",
    track: "jlpt-n5",
    level: "N5",
    order: 5,
    title: {
      id: "Bentuk Biasa, Pendapat & Rangkaian Cerita",
      en: "Plain Form, Opinions & Bridge Patterns",
    },
    description: {
      id: "Buka ragam kasual (普通形) vs sopan (です/ます) dengan dialog ganda Haruka & Kenji, urutan waktu (前に/後で/てから/とき/ながら), pendapat & kutipan (〜と思う/〜と言う/〜んです), 〜たり〜たり & 〜たことがある, serta Bridge Pattern N5→N4.",
      en: "Unlock casual (普通形) vs polite (です/ます) registers with dual Haruka & Kenji dialogues, time sequences (前に/後で/てから/とき/ながら), opinions & quotes (〜と思う/〜と言う/〜んです), 〜たり〜たり & 〜たことがある, and N5→N4 Bridge Patterns.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "all",
    optionalSkip: false,
    unitIds: [
      "n5-s5-u01-plain-and-tenses",
      "n5-s5-u02-before-after-when",
      "n5-s5-u03-opinions-quotes",
      "n5-s5-u04-ability-advice-plans",
    ],
    reviewUnitId: "n5-s5-r01-plain-bridge-check",
  },
  {
    id: "n5-s6",
    track: "jlpt-n5",
    level: "N5",
    order: 6,
    title: {
      id: "Siap Ujian JLPT N5",
      en: "JLPT N5 Exam Readiness",
    },
    description: {
      id: "Fokus murni pada keterampilan menghadapi ujian tanpa menumpuk kosakata baru: strategi dokkai (memo/jadwal/pengumuman), jebakan choukai (jam/harga/batal), taktik starOrder & manajemen waktu, serta Capstone Review Unit menuju exam-jlpt-n5-mini dan exam-jlpt-n5-full.",
      en: "Focus purely on exam skills without piling on new vocabulary: dokkai scanning (memos/schedules/notices), choukai traps (times/prices/cancellations), starOrder & pacing tactics, and a Capstone Review Unit handing off to exam-jlpt-n5-mini and exam-jlpt-n5-full.",
    },
    defaultRomaji: false,
    defaultFuriganaMode: "all",
    optionalSkip: false,
    unitIds: [
      "n5-s6-u01-reading-listening-skills",
      "n5-s6-u02-grammar-star-strategy",
    ],
    reviewUnitId: "n5-s6-r01-n5-capstone",
  },
];
