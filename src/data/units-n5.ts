import type { LearningUnit, QuizQuestion } from "@/lib/content/schema";
import { N5_UNITS_BATCH2 } from "./units-n5-batch2";
import { N5_UNITS_S0 } from "./units-n5-s0";
import { N5_UNITS_S1 } from "./units-n5-s1";
import { N5_UNITS_S2 } from "./units-n5-s2";
import { N5_UNITS_S3 } from "./units-n5-s3";
import { N5_UNITS_S4 } from "./units-n5-s4";
import { N5_UNITS_S5 } from "./units-n5-s5";
import { N5_UNITS_S6 } from "./units-n5-s6";

const UNIT_1_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-u01-mini-q1",
    type: "vocab",
    prompt: {
      id: "Apa arti ungkapan 「おはよう」?",
      en: "What does the expression 「おはよう」 mean?",
    },
    options: [
      { id: "a", label: { id: "Selamat pagi", en: "Good morning" } },
      { id: "b", label: { id: "Selamat malam", en: "Good night" } },
      { id: "c", label: { id: "Sampai jumpa", en: "See you later" } },
      { id: "d", label: { id: "Permisi", en: "Excuse me" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "「おはよう」 dipakai untuk menyapa pada pagi hari.",
      en: "「おはよう」 is used as a greeting in the morning.",
    },
  },
  {
    id: "n5-u01-mini-q2",
    type: "kanji",
    prompt: {
      id: "Kanji yang memiliki arti dasar 'air' adalah...",
      en: "Which kanji has the core meaning 'water'?",
    },
    options: [
      { id: "a", label: { id: "火", en: "火" } },
      { id: "b", label: { id: "水", en: "水" } },
      { id: "c", label: { id: "木", en: "木" } },
      { id: "d", label: { id: "金", en: "金" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Kanji 水 dibaca みず (mizu) dan berarti air.",
      en: "The kanji 水 is read みず (mizu) and means water.",
    },
  },
  {
    id: "n5-u01-mini-q3",
    type: "vocab",
    prompt: {
      id: "Kata 「水曜日」 menunjukkan hari apa?",
      en: "What day does 「水曜日」 refer to?",
    },
    options: [
      { id: "a", label: { id: "Hari Senin", en: "Monday" } },
      { id: "b", label: { id: "Hari Rabu", en: "Wednesday" } },
      { id: "c", label: { id: "Hari Kamis", en: "Thursday" } },
      { id: "d", label: { id: "Hari Sabtu", en: "Saturday" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "水曜日 (すいようび / suiyoubi) berarti hari Rabu.",
      en: "水曜日 (すいようび / suiyoubi) means Wednesday.",
    },
  },
  {
    id: "n5-u01-mini-q4",
    type: "reading",
    prompt: {
      id: "Apa arti kalimat 「毎日、朝 六時に 起きます。」?",
      en: "What does the sentence 「毎日、朝 六時に 起きます。」 mean?",
    },
    options: [
      {
        id: "a",
        label: {
          id: "Setiap hari, tidur pukul enam pagi",
          en: "Every day, sleeping at six in the morning",
        },
      },
      {
        id: "b",
        label: {
          id: "Setiap hari, bangun pukul enam pagi",
          en: "Every day, waking up at six in the morning",
        },
      },
      {
        id: "c",
        label: {
          id: "Kemarin, bangun pukul enam malam",
          en: "Yesterday, waking up at six in the evening",
        },
      },
      {
        id: "d",
        label: {
          id: "Besok, pulang pukul enam sore",
          en: "Tomorrow, going home at six in the evening",
        },
      },
    ],
    answerOptionId: "b",
    explanation: {
      id: "起きます (おきます / okimasu) berarti bangun tidur, dan 朝 六時 berarti pukul enam pagi.",
      en: "起きます (おきます / okimasu) means to wake up, and 朝 六時 means six in the morning.",
    },
  },
  {
    id: "n5-u01-mini-q5",
    type: "grammar",
    prompt: {
      id: "Pola 「〜は〜です」 digunakan untuk...",
      en: "The 「〜は〜です」 pattern is used to...",
    },
    options: [
      {
        id: "a",
        label: {
          id: "menandai objek langsung dari kata kerja",
          en: "mark the direct object of a verb",
        },
      },
      {
        id: "b",
        label: {
          id: "menunjukkan tempat terjadinya aktivitas",
          en: "indicate where an activity takes place",
        },
      },
      {
        id: "c",
        label: {
          id: "menandai topik lalu menjelaskan identitas atau sifatnya",
          en: "mark the topic and then describe its identity or quality",
        },
      },
      {
        id: "d",
        label: {
          id: "mengajak lawan bicara melakukan sesuatu",
          en: "invite the listener to do something",
        },
      },
    ],
    answerOptionId: "c",
    explanation: {
      id: "Partikel は menandai topik, sedangkan です menutup kalimat dengan penjelasan atau identitas.",
      en: "The particle は marks the topic, while です closes the sentence with a description or identity.",
    },
  },
  {
    id: "n5-u01-mini-q6",
    type: "situation",
    prompt: {
      id: "Anda bertemu tetangga pada pagi hari dan ingin mengucapkan terima kasih. Ungkapan mana yang tepat?",
      en: "You meet a neighbor in the morning and want to say thank you. Which expression fits?",
    },
    options: [
      { id: "a", label: { id: "おはよう", en: "Ohayou" } },
      { id: "b", label: { id: "ありがとう", en: "Arigatou" } },
      { id: "c", label: { id: "水", en: "Mizu" } },
      { id: "d", label: { id: "学生", en: "Gakusei" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "ありがとう berarti terima kasih. おはよう adalah sapaan pagi, bukan ucapan terima kasih.",
      en: "ありがとう means thank you. おはよう is a morning greeting, not an expression of thanks.",
    },
  },
];

const UNIT_2_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-u02-mini-q1",
    type: "kanji",
    prompt: {
      id: "Arti dasar kanji 「本」 adalah...",
      en: "The core meaning of the kanji 「本」 is...",
    },
    options: [
      { id: "a", label: { id: "buku, asal", en: "book, origin" } },
      { id: "b", label: { id: "orang", en: "person" } },
      { id: "c", label: { id: "bahasa", en: "language" } },
      { id: "d", label: { id: "sekolah", en: "school" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "本 (ほん / hon) berarti buku, dan juga dapat berarti asal atau sumber.",
      en: "本 (ほん / hon) means book, and can also mean origin or source.",
    },
  },
  {
    id: "n5-u02-mini-q2",
    type: "vocab",
    prompt: {
      id: "Apa arti kata 「大学」?",
      en: "What does the word 「大学」 mean?",
    },
    options: [
      { id: "a", label: { id: "Sekolah dasar", en: "Elementary school" } },
      { id: "b", label: { id: "Perpustakaan", en: "Library" } },
      { id: "c", label: { id: "Universitas", en: "University" } },
      { id: "d", label: { id: "Kantor guru", en: "Teachers' office" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "大学 (だいがく / daigaku) berarti universitas.",
      en: "大学 (だいがく / daigaku) means university.",
    },
  },
  {
    id: "n5-u02-mini-q3",
    type: "grammar",
    prompt: {
      id: "Pada kalimat 「大学で 日本語を 勉強します。」, partikel で menunjukkan...",
      en: "In 「大学で 日本語を 勉強します。」, the particle で indicates...",
    },
    options: [
      {
        id: "a",
        label: {
          id: "objek yang dipelajari",
          en: "the object being studied",
        },
      },
      {
        id: "b",
        label: {
          id: "waktu belajar",
          en: "the time of study",
        },
      },
      {
        id: "c",
        label: {
          id: "tempat berlangsungnya aktivitas",
          en: "the place where the activity takes place",
        },
      },
      {
        id: "d",
        label: {
          id: "orang yang diajak belajar",
          en: "the person invited to study",
        },
      },
    ],
    answerOptionId: "c",
    explanation: {
      id: "Partikel で menandai tempat aktivitas; 大学で berarti 'di universitas'.",
      en: "The particle で marks the place of an activity; 大学で means 'at the university'.",
    },
  },
  {
    id: "n5-u02-mini-q4",
    type: "vocab",
    prompt: {
      id: "Kata kerja 「教える」 berarti...",
      en: "The verb 「教える」 means...",
    },
    options: [
      { id: "a", label: { id: "membaca", en: "to read" } },
      { id: "b", label: { id: "menulis", en: "to write" } },
      { id: "c", label: { id: "menunggu", en: "to wait" } },
      { id: "d", label: { id: "mengajar, memberi tahu", en: "to teach, to tell" } },
    ],
    answerOptionId: "d",
    explanation: {
      id: "教える (おしえる / oshieru) berarti mengajar atau memberi tahu.",
      en: "教える (おしえる / oshieru) means to teach or to tell.",
    },
  },
  {
    id: "n5-u02-mini-q5",
    type: "vocab",
    prompt: {
      id: "Bagaimana cara membaca 「先生」?",
      en: "How is 「先生」 read?",
    },
    options: [
      { id: "a", label: { id: "せんせい (sensei)", en: "せんせい (sensei)" } },
      { id: "b", label: { id: "がくせい (gakusei)", en: "がくせい (gakusei)" } },
      { id: "c", label: { id: "だいがく (daigaku)", en: "だいがく (daigaku)" } },
      { id: "d", label: { id: "ほん (hon)", en: "ほん (hon)" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "先生 dibaca せんせい (sensei) dan berarti guru atau pengajar.",
      en: "先生 is read せんせい (sensei) and means teacher.",
    },
  },
  {
    id: "n5-u02-mini-q6",
    type: "grammar",
    prompt: {
      id: "Bentuk negatif sopan dari 「大きい」 adalah...",
      en: "The polite negative form of 「大きい」 is...",
    },
    options: [
      {
        id: "a",
        label: { id: "大きくないです", en: "おおきくないです (ookikunai desu)" },
      },
      {
        id: "b",
        label: { id: "大きいじゃないです", en: "おおきいじゃないです (ookii ja nai desu)" },
      },
      {
        id: "c",
        label: { id: "大きいないです", en: "おおきいないです (ookii nai desu)" },
      },
      {
        id: "d",
        label: { id: "大きです", en: "おおきです (ooki desu)" },
      },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Untuk kata sifat -i, akhiran い diubah menjadi くないです: 大きい → 大きくないです.",
      en: "For i-adjectives, replace the final い with くないです: 大きい → 大きくないです.",
    },
  },
];

const UNIT_3_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-u03-mini-q1",
    type: "vocab",
    prompt: {
      id: "Apa arti kata 「食べ物」?",
      en: "What does the word 「食べ物」 mean?",
    },
    options: [
      { id: "a", label: { id: "Minuman", en: "Drink" } },
      { id: "b", label: { id: "Makanan", en: "Food" } },
      { id: "c", label: { id: "Uang", en: "Money" } },
      { id: "d", label: { id: "Buku", en: "Book" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "食べ物 (たべもの / tabemono) berarti makanan.",
      en: "食べ物 (たべもの / tabemono) means food.",
    },
  },
  {
    id: "n5-u03-mini-q2",
    type: "kanji",
    prompt: {
      id: "Kanji yang berarti 'minum' adalah...",
      en: "Which kanji means 'to drink'?",
    },
    options: [
      { id: "a", label: { id: "食", en: "食" } },
      { id: "b", label: { id: "見", en: "見" } },
      { id: "c", label: { id: "飲", en: "飲" } },
      { id: "d", label: { id: "来", en: "来" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "Kanji 飲 dibaca のむ (nomu) dalam kata kerja 飲む, yang berarti minum.",
      en: "The kanji 飲 is read のむ (nomu) in the verb 飲む, meaning to drink.",
    },
  },
  {
    id: "n5-u03-mini-q3",
    type: "grammar",
    prompt: {
      id: "Pada kalimat 「友達と 買いました。」, partikel と berarti...",
      en: "In 「友達と 買いました。」, the particle と means...",
    },
    options: [
      { id: "a", label: { id: "bersama dengan", en: "together with" } },
      { id: "b", label: { id: "di dalam", en: "inside" } },
      { id: "c", label: { id: "menuju ke", en: "towards" } },
      { id: "d", label: { id: "milik", en: "belonging to" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Partikel と dapat menghubungkan kata benda dan berarti 'dan' atau 'bersama dengan'.",
      en: "The particle と can connect nouns and means 'and' or 'together with'.",
    },
  },
  {
    id: "n5-u03-mini-q4",
    type: "grammar",
    prompt: {
      id: "Apa arti kalimat 「わたしは 寿司が 好きです。」?",
      en: "What does 「わたしは 寿司が 好きです。」 mean?",
    },
    options: [
      {
        id: "a",
        label: { id: "Saya tidak suka sushi", en: "I do not like sushi" },
      },
      {
        id: "b",
        label: { id: "Saya suka sushi", en: "I like sushi" },
      },
      {
        id: "c",
        label: { id: "Saya membuat sushi", en: "I make sushi" },
      },
      {
        id: "d",
        label: { id: "Saya membeli sushi", en: "I buy sushi" },
      },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Pola 「〜が 好きです」 menyatakan kesukaan: 'suka (sesuatu)'.",
      en: "The 「〜が 好きです」 pattern expresses liking: 'to like (something)'.",
    },
  },
  {
    id: "n5-u03-mini-q5",
    type: "grammar",
    prompt: {
      id: "Bentuk 「行きましょう」 digunakan untuk...",
      en: "The form 「行きましょう」 is used to...",
    },
    options: [
      {
        id: "a",
        label: { id: "menceritakan kebiasaan masa lalu", en: "describe a past habit" },
      },
      {
        id: "b",
        label: { id: "menyatakan larangan", en: "state a prohibition" },
      },
      {
        id: "c",
        label: { id: "mengajak atau menawarkan untuk pergi bersama", en: "invite or suggest going together" },
      },
      {
        id: "d",
        label: { id: "menanyakan harga", en: "ask for a price" },
      },
    ],
    answerOptionId: "c",
    explanation: {
      id: "Akhiran 〜ましょう membentuk ajakan sopan, seperti 'mari kita pergi'.",
      en: "The 〜ましょう ending forms a polite invitation, such as 'let's go'.",
    },
  },
  {
    id: "n5-u03-mini-q6",
    type: "vocab",
    prompt: {
      id: "Lawan kata dari 「大きい」 adalah...",
      en: "The opposite of 「大きい」 is...",
    },
    options: [
      { id: "a", label: { id: "小さい", en: "ちいさい (chiisai)" } },
      { id: "b", label: { id: "高い", en: "たかい (takai)" } },
      { id: "c", label: { id: "新しい", en: "あたらしい (atarashii)" } },
      { id: "d", label: { id: "おいしい", en: "おいしい (oishii)" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "大きい berarti besar, sedangkan 小さい (ちいさい) berarti kecil.",
      en: "大きい means big, while 小さい (ちいさい) means small.",
    },
  },
];

export const N5_UNITS: readonly LearningUnit[] = [
  ...N5_UNITS_S0,
  ...N5_UNITS_S1,
  ...N5_UNITS_S2,
  ...N5_UNITS_S3,
  ...N5_UNITS_S4,
  ...N5_UNITS_S5,
  ...N5_UNITS_S6,
  {
    id: "n5-u01-perkenalan-harian",
    slug: "perkenalan-harian",
    order: 1,
    level: "N5",
    title: {
      id: "Perkenalan & Rutinitas Pagi",
      en: "Introductions & Morning Routine",
    },
    summary: {
      id: "Mulai dari sapaan, nama hari, dan kebiasaan pagi sederhana. Unit ini memperkenalkan kanji hari dan unsur alam, kosakata waktu, serta pola kalimat topik 〜は〜です dan 〜の〜.",
      en: "Start with greetings, days of the week, and simple morning routines. This unit introduces day and nature kanji, time vocabulary, and the 〜は〜です and 〜の〜 sentence patterns.",
    },
    estimatedMinutes: 18,
    kanjiIds: [
      "kanji-n5-nichi",
      "kanji-n5-getsu",
      "kanji-n5-ka",
      "kanji-n5-sui",
      "kanji-n5-moku",
      "kanji-n5-kin",
      "kanji-n5-do",
      "kanji-n5-hito",
    ],
    vocabIds: [
      "vocab-n5-nihon",
      "vocab-n5-nichiyoubi",
      "vocab-n5-getsuyoubi",
      "vocab-n5-kayoubi",
      "vocab-n5-suiyoubi",
      "vocab-n5-mokuyoubi",
      "vocab-n5-kinyoubi",
      "vocab-n5-doyoubi",
      "vocab-n5-kyou",
      "vocab-n5-ashita",
      "vocab-n5-kinou",
      "vocab-n5-asa",
      "vocab-n5-mizu",
      "vocab-n5-hito",
      "vocab-n5-okiru",
      "vocab-n5-neru",
      "vocab-n5-mainichi",
      "vocab-n5-arigatou",
      "vocab-n5-ohayou",
      "vocab-n5-genki",
      "vocab-n5-ii",
      "vocab-n5-totemo",
      "vocab-n5-sukoshi",
    ],
    grammarIds: ["grammar-n5-wa-desu", "grammar-n5-no"],
    dokkaiIds: ["dokkai-n5-asa-seikatsu"],
    miniCheck: [...UNIT_1_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-u02-sekolah-belajar",
    slug: "sekolah-belajar",
    order: 2,
    level: "N5",
    title: {
      id: "Sekolah, Bahasa & Kegiatan Belajar",
      en: "School, Language & Study Activities",
    },
    summary: {
      id: "Masuki dunia sekolah dan universitas melalui kanji orang serta kegiatan belajar, kosakata kelas, partikel objek/tempat, dan pola kata sifat dasar.",
      en: "Step into school and university life through people and study kanji, classroom vocabulary, object/place particles, and core adjective patterns.",
    },
    estimatedMinutes: 20,
    kanjiIds: [
      "kanji-n5-hon",
      "kanji-n5-go",
      "kanji-n5-gaku",
      "kanji-n5-sei",
      "kanji-n5-sen",
    ],
    vocabIds: [
      "vocab-n5-nihongo",
      "vocab-n5-gakusei",
      "vocab-n5-sensei",
      "vocab-n5-daigaku",
      "vocab-n5-gakkou",
      "vocab-n5-hon",
      "vocab-n5-iku",
      "vocab-n5-au",
      "vocab-n5-matsu",
      "vocab-n5-kaeru",
      "vocab-n5-yomu",
      "vocab-n5-kaku",
      "vocab-n5-kiku",
      "vocab-n5-hanasu",
      "vocab-n5-miru",
      "vocab-n5-oshieru",
      "vocab-n5-suru",
      "vocab-n5-kuru",
      "vocab-n5-benkyou-suru",
      "vocab-n5-atarashii",
      "vocab-n5-shizuka",
      "vocab-n5-kirei",
      "vocab-n5-benri",
      "vocab-n5-yumei",
      "vocab-n5-kantan",
    ],
    grammarIds: [
      "grammar-n5-wo-verb",
      "grammar-n5-ni-iku",
      "grammar-n5-de-place",
      "grammar-n5-i-adj",
      "grammar-n5-na-adj",
    ],
    dokkaiIds: ["dokkai-n5-gakkou-tomodachi"],
    miniCheck: [...UNIT_2_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-u03-makanan-sifat-ajakan",
    slug: "makanan-sifat-ajakan",
    order: 3,
    level: "N5",
    title: {
      id: "Makanan, Sifat & Ajakan",
      en: "Food, Qualities & Invitations",
    },
    summary: {
      id: "Tutup fondasi N5 dengan kosakata makanan, kegiatan akhir pekan, kata sifat ukuran/harga/rasa, penghubung 〜と〜, ungkapan kesukaan, dan ajakan 〜ましょう.",
      en: "Complete the N5 foundation with food vocabulary, weekend activities, size/price/taste adjectives, the 〜と〜 connector, liking expressions, and 〜ましょう invitations.",
    },
    estimatedMinutes: 20,
    kanjiIds: [
      "kanji-n5-iku",
      "kanji-n5-kuru",
      "kanji-n5-miru",
      "kanji-n5-taberu",
      "kanji-n5-nomu",
      "kanji-n5-dai",
      "kanji-n5-shou",
    ],
    vocabIds: [
      "vocab-n5-tabemono",
      "vocab-n5-nomimono",
      "vocab-n5-okane",
      "vocab-n5-kau",
      "vocab-n5-tsukuru",
      "vocab-n5-nomu",
      "vocab-n5-asobu",
      "vocab-n5-shinu",
      "vocab-n5-oyogu",
      "vocab-n5-taberu",
      "vocab-n5-ookii",
      "vocab-n5-chiisai",
      "vocab-n5-furui",
      "vocab-n5-takai",
      "vocab-n5-yasui",
      "vocab-n5-oishii",
      "vocab-n5-atsui",
      "vocab-n5-samui",
      "vocab-n5-suki",
      "vocab-n5-hitotsu",
    ],
    grammarIds: ["grammar-n5-to", "grammar-n5-ga-suki", "grammar-n5-mashou"],
    dokkaiIds: ["dokkai-n5-nichiyoubi-ryouri"],
    miniCheck: [...UNIT_3_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  ...N5_UNITS_BATCH2,
];

export function getLearningUnitBySlug(
  slug: string,
): LearningUnit | undefined {
  return N5_UNITS.find((unit) => unit.slug === slug);
}

