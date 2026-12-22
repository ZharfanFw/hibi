import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

type GrammarEnrichment = Pick<
  GrammarEntry,
  "formation" | "commonMistakes" | "confusedWithIds" | "relatedIds" | "examples"
>;

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Pedagogical enrichment for Stage 1 (n5-s1) grammar patterns:
 * formation formulas, 3 original Story Cast examples, Indonesian-learner
 * common mistakes (× wrong vs ○ right), and confused/related links.
 */
export const GRAMMAR_N5_S1_ENRICHMENT: Readonly<Record<string, GrammarEnrichment>> = {
  "grammar-n5-wa-desu": {
    formation: {
      id: "Positif: N1 は N2 です | Negatif: N1 は N2 じゃありません / ではありません | Tanya: N1 は N2 ですか",
      en: "Affirmative: N1 wa N2 desu | Negative: N1 wa N2 ja arimasen / dewa arimasen | Question: N1 wa N2 desu ka",
    },
    commonMistakes: [
      {
        wrong: "私はラカ、学生。(tanpa です)",
        right: "私はラカです。学生です。",
        explanation: {
          id: "Dalam ragam sopan, kalimat kata benda wajib ditutup です (bukan dihilangkan seperti dalam bahasa Indonesia lisan).",
          en: "In polite speech, noun sentences should end with です.",
        },
      },
      {
        wrong: "私は学生はじゃありません。",
        right: "私は学生じゃありません。",
        explanation: {
          id: "Jangan menumpuk partikel は sebelum じゃありません. Cukup ganti です dengan じゃありません.",
          en: "Do not add an extra は before じゃありません; simply replace です.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-mo-particle", "grammar-n5-no"],
    relatedIds: ["grammar-n5-dare-donata"],
    examples: [
      {
        segments: [s("私", "watashi", "わたし"), s("は", "wa"), s("ラカ", "Raka"), s("です。", "desu.")],
        translation: { id: "Saya Raka.", en: "I am Raka." },
      },
      {
        segments: [s("シティ", "Siti"), s("さんは", "san wa"), s("日本人", "nihonjin", "にほんじん"), s("じゃありません。", "ja arimasen.")],
        translation: { id: "Siti bukan orang Jepang.", en: "Siti is not Japanese." },
      },
      {
        segments: [s("ケンジ", "Kenji"), s("さんは", "san wa"), s("会社員", "kaishain", "かいしゃいん"), s("ですか。", "desu ka.")],
        translation: { id: "Apakah Kenji seorang karyawan perusahaan?", en: "Is Kenji a company employee?" },
      },
    ],
  },
  "grammar-n5-mo-particle": {
    formation: {
      id: "N1 も N2 です (partikel も menggantikan は / が)",
      en: "N1 mo N2 desu (も replaces は / が)",
    },
    commonMistakes: [
      {
        wrong: "ハルカさんはも学生です。",
        right: "ハルカさんも学生です。",
        explanation: {
          id: "Jangan menulis はも bersamaan. Partikel も langsung menggantikan は.",
          en: "Do not combine はも; も directly replaces は.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-wa-desu"],
    relatedIds: ["grammar-n5-no"],
    examples: [
      {
        segments: [s("私", "watashi", "わたし"), s("は", "wa"), s("学生", "gakusei", "がくせい"), s("です。", "desu."), s("ハルカ", "Haruka"), s("さんも", "san mo"), s("学生", "gakusei", "がくせい"), s("です。", "desu.")],
        translation: { id: "Saya mahasiswa. Haruka juga mahasiswa.", en: "I am a student. Haruka is also a student." },
      },
      {
        segments: [s("ラカ", "Raka"), s("さんも", "san mo"), s("インドネシア", "Indoneshia"), s("人", "jin", "じん"), s("ですか。", "desu ka.")],
        translation: { id: "Apakah Raka juga orang Indonesia?", en: "Is Raka also Indonesian?" },
      },
      {
        segments: [s("これ", "kore"), s("も", "mo"), s("私", "watashi", "わたし"), s("の", "no"), s("ノート", "nooto"), s("です。", "desu.")],
        translation: { id: "Ini juga buku catatan saya.", en: "This is also my notebook." },
      },
    ],
  },
  "grammar-n5-no": {
    formation: {
      id: "N1 の N2 (N1 = pemilik/asal/kategori, N2 = benda utama)",
      en: "N1 no N2 (N1 modifies or owns N2)",
    },
    commonMistakes: [
      {
        wrong: "本の私 (urutan Indonesia 'buku saya')",
        right: "私の本",
        explanation: {
          id: "Urutan bahasa Jepang kebalikan dari bahasa Indonesia: pemilik/keterangan selalu di depan の.",
          en: "Japanese modifier order is reversed: the owner/modifier always precedes の.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-wa-desu"],
    relatedIds: ["grammar-n5-dare-donata"],
    examples: [
      {
        segments: [s("これ", "kore"), s("は", "wa"), s("ケンジ", "Kenji"), s("さんの", "san no"), s("パソコン", "pasokon"), s("です。", "desu.")],
        translation: { id: "Ini laptop milik Kenji.", en: "This is Kenji's laptop." },
      },
      {
        segments: [s("それ", "sore"), s("は", "wa"), s("日本語", "nihongo", "にほんご"), s("の", "no"), s("本", "hon", "ほん"), s("ですか。", "desu ka.")],
        translation: { id: "Apakah itu buku bahasa Jepang?", en: "Is that a Japanese-language book?" },
      },
      {
        segments: [s("あの", "ano"), s("財布", "saifu", "さいふ"), s("は", "wa"), s("私", "watashi", "わたし"), s("のです。", "no desu.")],
        translation: { id: "Dompet itu punya saya.", en: "That wallet is mine." },
      },
    ],
  },
  "grammar-n5-dare-donata": {
    formation: {
      id: "あの人 / あの方 は 誰 / どなた ですか | これ は 誰の + N ですか",
      en: "ano hito/kata wa dare/donata desu ka | kore wa dare no + N desu ka",
    },
    commonMistakes: [
      {
        wrong: "あの方は誰ですか。(campur sopan + biasa)",
        right: "あの方はどなたですか。/ あの人は誰ですか。",
        explanation: {
          id: "Pasangkan tingkat kesopanan secara konsisten: 人↔誰 (biasa), 方↔どなた (sopan).",
          en: "Match politeness levels consistently: 人↔誰 (standard), 方↔どなた (polite).",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-no"],
    relatedIds: ["grammar-n5-wa-desu"],
    examples: [
      {
        segments: [s("あの", "ano"), s("人", "hito", "ひと"), s("は", "wa"), s("誰", "dare", "だれ"), s("ですか。", "desu ka.")],
        translation: { id: "Orang itu siapa?", en: "Who is that person?" },
      },
      {
        segments: [s("あの方", "ano kata", "あのかた"), s("は", "wa"), s("どなた", "donata"), s("ですか。", "desu ka.")],
        translation: { id: "Beliau itu siapa?", en: "Who is that person? (polite)" },
      },
      {
        segments: [s("この", "kono"), s("眼鏡", "megane", "めがね"), s("は", "wa"), s("誰", "dare", "だれ"), s("のですか。", "no desu ka.")],
        translation: { id: "Kacamata ini milik siapa?", en: "Whose glasses are these?" },
      },
    ],
  },
  "grammar-n5-ikura-desu-ka": {
    formation: {
      id: "これ / その + N は いくらですか → Angka + 円 です",
      en: "kore / sono + N wa ikura desu ka → Number + en desu",
    },
    commonMistakes: [
      {
        wrong: "これは何円ですか。",
        right: "これはいくらですか。",
        explanation: {
          id: "Untuk menanyakan harga barang secara natural gunakan いくらですか, bukan 何円ですか.",
          en: "Use いくらですか for natural price questions rather than 何円ですか.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-nanji-nannichi"],
    relatedIds: ["grammar-n5-wo-kudasai"],
    examples: [
      {
        segments: [s("すみません、", "sumimasen,"), s("この", "kono"), s("本", "hon", "ほん"), s("は", "wa"), s("いくら", "ikura"), s("ですか。", "desu ka.")],
        translation: { id: "Permisi, buku ini harganya berapa?", en: "Excuse me, how much is this book?" },
      },
      {
        segments: [s("三百", "sanbyaku", "さんびゃく"), s("円", "en", "えん"), s("です。", "desu.")],
        translation: { id: "Harganya tiga ratus yen.", en: "It is three hundred yen." },
      },
      {
        segments: [s("全部", "zenbu", "ぜんぶ"), s("で", "de"), s("いくら", "ikura"), s("ですか。", "desu ka.")],
        translation: { id: "Semuanya jadi berapa?", en: "How much is it in total?" },
      },
    ],
  },
  "grammar-n5-wo-kudasai": {
    formation: {
      id: "Kata benda を (Jumlah) ください",
      en: "Noun o (Quantity) kudasai",
    },
    commonMistakes: [
      {
        wrong: "コーヒーをくださいです。",
        right: "コーヒーをください。",
        explanation: {
          id: "ください sudah merupakan bentuk permintaan sopan; jangan tambahkan です di belakangnya.",
          en: "ください is already polite; do not append です after it.",
        },
      },
    ],
    relatedIds: ["grammar-n5-ikura-desu-ka"],
    examples: [
      {
        segments: [s("お水", "omizu", "おみず"), s("を", "o"), s("ください。", "kudasai.")],
        translation: { id: "Tolong air putihnya.", en: "Water, please." },
      },
      {
        segments: [s("パン", "pan"), s("を", "o"), s("二つ", "futatsu", "ふたつ"), s("ください。", "kudasai.")],
        translation: { id: "Tolong dua buah roti.", en: "Two loaves of bread, please." },
      },
      {
        segments: [s("これ", "kore"), s("と", "to"), s("それ", "sore"), s("を", "o"), s("ください。", "kudasai.")],
        translation: { id: "Tolong ini dan itu.", en: "This one and that one, please." },
      },
    ],
  },
  "grammar-n5-nanji-nannichi": {
    formation: {
      id: "何時 (jam) / 何分 (menit) / 何曜日 (hari) / 何月 (bulan) / 何日 (tanggal)",
      en: "nanji (hour) / nanpun (minute) / nanyoubi (day) / nangatsu (month) / nannichi (date)",
    },
    commonMistakes: [
      {
        wrong: "よんじ / ななじ / きゅうじ",
        right: "よじ (4時) / しちじ (7時) / くじ (9時)",
        explanation: {
          id: "Hati-hati bacaan jam jebakan: 4時 dibaca よじ (bukan よんじ), 7時 dibaca しちじ, dan 9時 dibaca くじ.",
          en: "Watch the irregular clock readings: 4時 = yoji, 7時 = shichiji, 9時 = kuji.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ikura-desu-ka"],
    relatedIds: ["grammar-n5-kara-made", "grammar-n5-ni-time"],
    examples: [
      {
        segments: [s("今", "ima", "いま"), s("何時", "nanji", "なんじ"), s("ですか。", "desu ka.")],
        translation: { id: "Sekarang pukul berapa?", en: "What time is it now?" },
      },
      {
        segments: [s("今日", "kyou", "きょう"), s("は", "wa"), s("何曜日", "nanyoubi", "なんようび"), s("ですか。", "desu ka.")],
        translation: { id: "Hari ini hari apa?", en: "What day of the week is today?" },
      },
      {
        segments: [s("テスト", "tesuto"), s("は", "wa"), s("何月", "nangatsu", "なんがつ"), s("何日", "nannichi", "なんにち"), s("ですか。", "desu ka.")],
        translation: { id: "Ujiannya bulan dan tanggal berapa?", en: "What month and date is the test?" },
      },
    ],
  },
  "grammar-n5-kara-made": {
    formation: {
      id: "A (waktu/tempat) から B (waktu/tempat) まで",
      en: "A (time/place) kara B (time/place) made",
    },
    commonMistakes: [
      {
        wrong: "九時に五時まで働きます。",
        right: "九時から五時まで働きます。",
        explanation: {
          id: "Untuk titik awal rentang gunakan から, bukan に.",
          en: "Use から (not に) to mark the start of a range.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ni-time"],
    relatedIds: ["grammar-n5-gurai-goro"],
    examples: [
      {
        segments: [s("店", "mise", "みせ"), s("は", "wa"), s("九時", "kuji", "くじ"), s("から", "kara"), s("八時", "hachiji", "はちじ"), s("まで", "made"), s("です。", "desu.")],
        translation: { id: "Kedainya buka dari pukul 9 sampai pukul 8.", en: "The shop is open from 9 to 8." },
      },
      {
        segments: [s("月曜日", "getsuyoubi", "げつようび"), s("から", "kara"), s("金曜日", "kinyoubi", "きんようび"), s("まで", "made"), s("勉強", "benkyou", "べんきょう"), s("します。", "shimasu.")],
        translation: { id: "Saya belajar dari Senin sampai Jumat.", en: "I study from Monday to Friday." },
      },
      {
        segments: [s("昼", "hiru", "ひる"), s("休み", "yasumi", "やすみ"), s("は", "wa"), s("十二時半", "juunijihan", "じゅうにじはん"), s("からです。", "kara desu.")],
        translation: { id: "Istirahat siang mulai pukul 12:30.", en: "The lunch break starts at 12:30." },
      },
    ],
  },
  "grammar-n5-gurai-goro": {
    formation: {
      id: "Titik waktu + ごろ (sekitar pukul ...) | Durasi/Jumlah + ぐらい (kira-kira ...)",
      en: "Point in time + goro (around ...) | Duration/Amount + gurai (about ...)",
    },
    commonMistakes: [
      {
        wrong: "二時間ごろ勉強します。",
        right: "二時間ぐらい勉強します。",
        explanation: {
          id: "ごろ hanya untuk titik waktu (七時ごろ). Untuk durasi (二時間) atau jumlah gunakan ぐらい.",
          en: "Use ごろ for clock points and ぐらい for durations or quantities.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ni-time"],
    relatedIds: ["grammar-n5-kara-made"],
    examples: [
      {
        segments: [s("毎朝", "maiasa", "まいあさ"), s("七時", "shichiji", "しちじ"), s("ごろ", "goro"), s("起", "o", "お"), s("きます。", "kimasu.")],
        translation: { id: "Setiap pagi saya bangun sekitar pukul tujuh.", en: "I wake up around seven every morning." },
      },
      {
        segments: [s("毎日", "mainichi", "まいにち"), s("一時間", "ichijikan", "いちじかん"), s("ぐらい", "gurai"), s("日本語", "nihongo", "にほんご"), s("を", "o"), s("勉強", "benkyou", "べんきょう"), s("します。", "shimasu.")],
        translation: { id: "Setiap hari saya belajar bahasa Jepang sekitar satu jam.", en: "I study Japanese for about one hour every day." },
      },
      {
        segments: [s("駅", "eki", "えき"), s("まで", "made"), s("十分", "juppun", "じゅっぷん"), s("ぐらい", "gurai"), s("です。", "desu.")],
        translation: { id: "Sampai stasiun kira-kira sepuluh menit.", en: "It takes about ten minutes to the station." },
      },
    ],
  },
  "grammar-n5-ni-time": {
    formation: {
      id: "Waktu spesifik (jam/hari/tanggal/bulan) + に + Kata kerja",
      en: "Specific time (hour/day/date/month) + ni + Verb",
    },
    commonMistakes: [
      {
        wrong: "今日に勉強します。/ 毎日に起きます。",
        right: "今日勉強します。/ 毎日起きます。",
        explanation: {
          id: "Kata waktu relatif seperti 今日, 明日, 昨日, 毎日, dan 今 tidak memakai partikel に.",
          en: "Relative time words like 今日, 明日, 昨日, 毎日, and 今 do not take に.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-kara-made", "grammar-n5-gurai-goro"],
    relatedIds: ["grammar-n5-nanji-nannichi"],
    examples: [
      {
        segments: [s("午前", "gozen", "ごぜん"), s("九時", "kuji", "くじ"), s("に", "ni"), s("授業", "jugyou", "じゅぎょう"), s("が", "ga"), s("始", "haji", "はじ"), s("まります。", "marimasu.")],
        translation: { id: "Pelajaran dimulai pukul sembilan pagi.", en: "Class starts at nine in the morning." },
      },
      {
        segments: [s("四日", "yokka", "よっか"), s("に", "ni"), s("シティ", "Siti"), s("さんと", "san to"), s("会", "a", "あ"), s("います。", "imasu.")],
        translation: { id: "Saya bertemu Siti pada tanggal 4.", en: "I will meet Siti on the 4th." },
      },
      {
        segments: [s("毎日", "mainichi", "まいにち"), s("夜", "yoru", "よる"), s("十一時", "juuichiji", "じゅういちじ"), s("に", "ni"), s("寝", "ne", "ね"), s("ます。", "masu.")],
        translation: { id: "Setiap hari saya tidur pukul sebelas malam.", en: "Every day I sleep at eleven at night." },
      },
    ],
  },
};
