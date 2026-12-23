import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

const s = (
  surface: string,
  romaji?: string,
  reading?: string,
  refId?: string,
): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
  ...(refId ? { refId } : {}),
});

interface Batch3GrammarRaw {
  slug: string;
  pattern: string;
  title: { id: string; en: string };
  explanation: { id: string; en: string };
  notes?: { id: string; en: string };
  exampleSegments: TokenSegment[];
  exampleTranslation: { id: string; en: string };
}

const BATCH3_GRAMMAR_RAW: readonly Batch3GrammarRaw[] = [
  {
    slug: "nagara",
    pattern: "V-stem + ながら",
    title: {
      id: "Melakukan dua aktivitas bersamaan (sambil)",
      en: "Doing two actions simultaneously with 〜ながら",
    },
    explanation: {
      id: "Tempelkan ながら pada bentuk dasar (stem) kata kerja untuk menyatakan dua aksi yang dilakukan oleh subjek yang sama secara bersamaan. Kata kerja utama berada di akhir kalimat.",
      en: "Attach ながら to the verb stem (masu-stem) to express two actions performed simultaneously by the same subject. The main action comes at the end.",
    },
    notes: {
      id: "Aksi di depan ながら biasanya merupakan aksi sekunder (mis. mendengarkan musik, minum kopi).",
      en: "The verb before ながら is usually the secondary or background action.",
    },
    exampleSegments: [
      s("音楽", "ongaku", "おんがく"),
      s("を", "o"),
      s("聞きながら、", "kikinagara,", "ききながら"),
      s("勉強", "benkyou", "べんきょう"),
      s("します。", "shimasu."),
    ],
    exampleTranslation: {
      id: "Saya belajar sambil mendengarkan musik.",
      en: "I study while listening to music.",
    },
  },
  {
    slug: "te-kara",
    pattern: "V-て から",
    title: {
      id: "Urutan kejadian langsung (setelah selesai ... lalu ...)",
      en: "Action sequence with 〜てから (after doing)",
    },
    explanation: {
      id: "Gunakan bentuk 〜て diikuti から untuk menegaskan bahwa aksi pertama selesai terlebih dahulu sebelum aksi kedua dimulai.",
      en: "Use the te-form followed by から to emphasize that the first action finishes before the second begins.",
    },
    exampleSegments: [
      s("手", "te", "て"),
      s("を", "o"),
      s("洗ってから、", "aratte kara,", "あらってから"),
      s("ご飯", "gohan", "ごはん"),
      s("を", "o"),
      s("食べます。", "tabemasu.", "たべます"),
    ],
    exampleTranslation: {
      id: "Setelah mencuci tangan, saya makan.",
      en: "After washing my hands, I eat.",
    },
  },
  {
    slug: "toki",
    pattern: "V / Adj / Noun の + とき",
    title: {
      id: "Menyatakan waktu terjadinya sesuatu (ketika / saat)",
      en: "Expressing 'when' with 〜とき",
    },
    explanation: {
      id: "Hubungkan klausa bentuk biasa ke とき untuk menjelaskan situasi waktu. Untuk kata benda gunakan のとき, dan untuk kata sifat-な gunakan なとき.",
      en: "Attach a plain-form clause before とき to mean 'when'. Use のとき for nouns and なとき for na-adjectives.",
    },
    exampleSegments: [
      s("暇", "hima", "ひま"),
      s("な", "na"),
      s("とき、", "toki,"),
      s("本", "hon", "ほん"),
      s("を", "o"),
      s("読みます。", "yomimasu.", "よみます"),
    ],
    exampleTranslation: {
      id: "Ketika waktu luang, saya membaca buku.",
      en: "When I am free, I read books.",
    },
  },
  {
    slug: "koto-ga-dekiru",
    pattern: "V-kamus + ことが できます",
    title: {
      id: "Menyatakan kemampuan atau kemungkinan (bisa)",
      en: "Expressing ability or possibility with 〜ことができます",
    },
    explanation: {
      id: "Ubah kata kerja ke bentuk kamus lalu tambahkan ことができます untuk menyatakan bisa melakukan sesuatu.",
      en: "Use the dictionary-form verb followed by ことができます to express being able to do something.",
    },
    exampleSegments: [
      s("ここ", "koko"),
      s("で", "de"),
      s("カード", "kaado"),
      s("を", "o"),
      s("使う", "tsukau", "つかう"),
      s("ことが", "koto ga"),
      s("できます。", "dekimasu."),
    ],
    exampleTranslation: {
      id: "Di sini bisa menggunakan kartu.",
      en: "You can use a card here.",
    },
  },
  {
    slug: "nakereba-narimasen",
    pattern: "V-ない (hapus い) + ければ なりません",
    title: {
      id: "Menyatakan keharusan (harus)",
      en: "Expressing obligation with 〜なければなりません",
    },
    explanation: {
      id: "Ambil bentuk negatif biasa (〜ない), ganti い dengan ければ, lalu tambahkan なりません untuk menyatakan kewajiban atau aturan.",
      en: "Take the plain negative form (〜ない), replace い with ければ, and add なりません to express 'must / have to'.",
    },
    exampleSegments: [
      s("毎日", "mainichi", "まいにち"),
      s("薬", "kusuri", "くすり"),
      s("を", "o"),
      s("飲まなければ", "nomanakereba", "のまなければ"),
      s("なりません。", "narimasen."),
    ],
    exampleTranslation: {
      id: "Setiap hari harus minum obat.",
      en: "I have to take medicine every day.",
    },
  },
  {
    slug: "nakute-mo-ii",
    pattern: "V-ない (hapus い) + くても いいです",
    title: {
      id: "Menyatakan tidak wajib (tidak perlu / boleh tidak)",
      en: "Expressing no obligation with 〜なくてもいいです",
    },
    explanation: {
      id: "Ganti い pada bentuk 〜ない dengan くてもいいです untuk menyatakan seseorang tidak perlu melakukan suatu hal.",
      en: "Replace い in the plain negative (〜ない) with くてもいいです to say 'do not have to'.",
    },
    exampleSegments: [
      s("明日", "ashita", "あした"),
      s("は", "wa"),
      s("来なくても", "konakute mo", "こなくても"),
      s("いいです。", "ii desu."),
    ],
    exampleTranslation: {
      id: "Besok tidak perlu datang.",
      en: "You do not have to come tomorrow.",
    },
  },
  {
    slug: "hou-ga-ii",
    pattern: "V-た / V-ない + ほうが いいです",
    title: {
      id: "Memberikan saran (sebaiknya ...)",
      en: "Giving advice with 〜たほうがいいです / 〜ないほうがいいです",
    },
    explanation: {
      id: "Gunakan bentuk 〜た sebelum ほうがいいです untuk menyarankan melakukan sesuatu, dan bentuk 〜ない untuk menyarankan tidak melakukan sesuatu.",
      en: "Use the ta-form before ほうがいいです to advise doing something, and the nai-form to advise not doing it.",
    },
    exampleSegments: [
      s("今日", "kyou", "きょう"),
      s("は", "wa"),
      s("早く", "hayaku", "はやく"),
      s("寝た", "neta", "ねた"),
      s("ほうが", "hou ga"),
      s("いいです。", "ii desu."),
    ],
    exampleTranslation: {
      id: "Hari ini sebaiknya tidur lebih cepat.",
      en: "You had better go to sleep early today.",
    },
  },
  {
    slug: "tsumori",
    pattern: "V-kamus / V-ない + つもりです",
    title: {
      id: "Menyatakan niat atau rencana (berniat ...)",
      en: "Expressing intention with 〜つもりです",
    },
    explanation: {
      id: "Pasangkan kata kerja bentuk kamus atau bentuk 〜ない dengan つもりです untuk menyatakan rencana pribadi pembicara.",
      en: "Pair a dictionary-form or nai-form verb with つもりです to express personal intention or plans.",
    },
    exampleSegments: [
      s("夏休み", "natsuyasumi", "なつやすみ"),
      s("に", "ni"),
      s("国", "kuni", "くに"),
      s("へ", "e"),
      s("帰る", "kaeru", "かえる"),
      s("つもりです。", "tsumori desu."),
    ],
    exampleTranslation: {
      id: "Pada liburan musim panas saya berniat pulang ke negara asal.",
      en: "I plan to return to my home country during summer vacation.",
    },
  },
  {
    slug: "ageru-morau-kureru",
    pattern: "A は B に N を あげる / もらう / くれる",
    title: {
      id: "Memberi & Menerima: あげる / もらう / くれる",
      en: "Giving & Receiving: あげる / もらう / くれる",
    },
    explanation: {
      id: "Ketiga kata kerja ini menyatakan perpindahan benda dengan sudut pandang pembicara (uchi/soto): あげる (memberi ke orang lain), もらう (menerima dari orang lain), dan くれる (orang lain memberi kepada saya atau keluarga saya).",
      en: "These three verbs express giving and receiving from the speaker's perspective (uchi/soto): あげる (give outward), もらう (receive from someone), and くれる (someone gives inward to me or my in-group).",
    },
    notes: {
      id: "Gunakan pola uchi/soto saat menyebut keluarga: 父・母・兄・姉・弟・妹 untuk keluarga sendiri kepada orang luar, dan お父さん・お母さん・お兄さん・お姉さん untuk keluarga lawan bicara.",
      en: "Apply uchi/soto family terms: plain forms (父・母・兄・姉・弟・妹) for your own family to outsiders, and polite forms (お父さん・お母さん, etc.) for someone else's family.",
    },
    exampleSegments: [
      s("母", "Haha", "はは"),
      s("は", "wa"),
      s("私", "watashi", "わたし"),
      s("に", "ni"),
      s("薬", "kusuri", "くすり"),
      s("を", "o"),
      s("くれました。", "kuremashita."),
    ],
    exampleTranslation: {
      id: "Ibu saya memberi saya obat.",
      en: "My mother gave me medicine.",
    },
  },
];

export const GRAMMAR_N5_BATCH3: readonly GrammarEntry[] = BATCH3_GRAMMAR_RAW.map((item) => ({
  id: `grammar-n5-${item.slug}`,
  pattern: item.pattern,
  title: item.title,
  explanation: item.explanation,
  ...(item.notes ? { notes: item.notes } : {}),
  examples: [
    {
      segments: [...item.exampleSegments],
      translation: item.exampleTranslation,
    },
  ],
  jlptLevel: "N5" as const,
  tier: "free" as const,
  sourceType: "original" as const,
}));
