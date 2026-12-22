import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Bundled Stage 1 (n5-s1) listening clips backed by multi-voice edge-tts MP3s
 * under `public/audio/choukai-n5/`.
 */
export const CHOUKAI_N5_S1: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n5-s1-u01-self-intro",
    title: {
      id: "Perkenalan di Hari Pertama",
      en: "First-Day Introductions",
    },
    context: {
      id: "Raka memperkenalkan diri kepada Kenji di lobi kampus bersama Siti.",
      en: "Raka introduces himself to Kenji in the campus lobby with Siti.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ：", "Raka:"),
      s("はじめまして。", "Hajimemashite."),
      s("私", "watashi", "わたし"),
      s("は", "wa"),
      s("ラカ", "Raka"),
      s("です。", "desu."),
      s("留学生", "ryuugakusei", "りゅうがくせい"),
      s("です。", "desu."),
      s("ケンジ：", "Kenji:"),
      s("ケンジ", "Kenji"),
      s("です。", "desu."),
      s("シティ", "Siti"),
      s("さんも", "san mo"),
      s("学生", "gakusei", "がくせい"),
      s("ですか。", "desu ka."),
      s("シティ：", "Siti:"),
      s("はい、", "Hai,"),
      s("私", "watashi", "わたし"),
      s("も", "mo"),
      s("学生", "gakusei", "がくせい"),
      s("です。", "desu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s1-u01-self-intro.mp3",
      transcript: {
        id: "ラカ：はじめまして。わたしは ラカです。りゅうがくせいです。 ケンジ：ケンジです。シティさんも がくせいですか。 シティ：はい、わたしも がくせいです。",
        en: "Raka: Nice to meet you. I am Raka. I am an international student. Kenji: I am Kenji. Is Siti also a student? Siti: Yes, I am also a student.",
      },
      durationSec: 11,
    },
    ttsScript: {
      text: "はじめまして。わたしはラカです。りゅうがくせいです。ケンジです。シティさんもがくせいですか。はい、わたしもがくせいです。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s1-u01-q1",
        type: "listening",
        prompt: {
          id: "Siapa yang juga berstatus sebagai pelajar menurut audio?",
          en: "Who is also a student according to the audio?",
        },
        options: [
          { id: "a", label: { id: "Siti", en: "Siti" } },
          { id: "b", label: { id: "Kenji", en: "Kenji" } },
          { id: "c", label: { id: "Miki", en: "Miki" } },
          { id: "d", label: { id: "Tidak ada", en: "No one" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Siti menjawab 「はい、わたしも がくせいです。」 yang berarti ia juga seorang pelajar.",
          en: "Siti replies 「はい、わたしも がくせいです。」 confirming she is also a student.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s1-u02-whose-wallet",
    title: {
      id: "Dompet Milik Siapa?",
      en: "Whose Wallet Is This?",
    },
    context: {
      id: "Haruka menemukan dompet di atas meja dan bertanya kepada Raka.",
      en: "Haruka finds a wallet on the desk and asks Raka.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ハルカ：", "Haruka:"),
      s("すみません、", "Sumimasen,"),
      s("この", "kono"),
      s("財布", "saifu", "さいふ"),
      s("は", "wa"),
      s("ラカ", "Raka"),
      s("さんの", "san no"),
      s("ですか。", "desu ka."),
      s("ラカ：", "Raka:"),
      s("いいえ、", "Iie,"),
      s("それ", "sore"),
      s("は", "wa"),
      s("ケンジ", "Kenji"),
      s("さんの", "san no"),
      s("です。", "desu."),
      s("私", "watashi", "わたし"),
      s("のは", "no wa"),
      s("あれ", "are"),
      s("です。", "desu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s1-u02-whose-wallet.mp3",
      transcript: {
        id: "ハルカ：すみません、この さいふは ラカさんのですか。 ラカ：いいえ、それは ケンジさんのです。わたしのは あれです。",
        en: "Haruka: Excuse me, is this wallet yours, Raka? Raka: No, that is Kenji's. Mine is that one over there.",
      },
      durationSec: 9,
    },
    ttsScript: {
      text: "すみません、このさいふはラカさんのですか。いいえ、それはケンジさんのです。わたしのはあれです。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s1-u02-q1",
        type: "listening",
        prompt: {
          id: "Dompet yang sedang dipegang Haruka itu milik siapa?",
          en: "Whose wallet is Haruka holding?",
        },
        options: [
          { id: "a", label: { id: "Milik Raka", en: "Raka's" } },
          { id: "b", label: { id: "Milik Kenji", en: "Kenji's" } },
          { id: "c", label: { id: "Milik Siti", en: "Siti's" } },
          { id: "d", label: { id: "Milik Miki", en: "Miki's" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Raka menjawab 「それは ケンジさんのです。」 (itu milik Kenji).",
          en: "Raka says 「それは ケンジさんのです。」 (that one is Kenji's).",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s1-u03-prices",
    title: {
      id: "Menanyakan Harga di Kedai Miki",
      en: "Asking Prices at Miki's Shop",
    },
    context: {
      id: "Raka menanyakan harga roti dan memesan dua buah di kedai Miki.",
      en: "Raka asks the price of bread and orders two at Miki's shop.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ：", "Raka:"),
      s("すみません、", "Sumimasen,"),
      s("この", "kono"),
      s("パン", "pan"),
      s("は", "wa"),
      s("いくら", "ikura"),
      s("ですか。", "desu ka."),
      s("ミキ：", "Miki:"),
      s("百五十", "Hyakugojuu", "ひゃくごじゅう"),
      s("円", "en", "えん"),
      s("です。", "desu."),
      s("ラカ：", "Raka:"),
      s("じゃあ、", "Jaa,"),
      s("二つ", "futatsu", "ふたつ"),
      s("ください。", "kudasai."),
      s("ミキ：", "Miki:"),
      s("はい、", "Hai,"),
      s("全部", "zenbu", "ぜんぶ"),
      s("で", "de"),
      s("三百", "sanbyaku", "さんびゃく"),
      s("円", "en", "えん"),
      s("です。", "desu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s1-u03-prices.mp3",
      transcript: {
        id: "ラカ：すみません、この パンは いくらですか。 ミキ：ひゃくごじゅうえんです。 ラカ：じゃあ、ふたつ ください。 ミキ：はい、ぜんぶで さんびゃくえんです。",
        en: "Raka: Excuse me, how much is this bread? Miki: 150 yen. Raka: Then, two please. Miki: Sure, 300 yen in total.",
      },
      durationSec: 11,
    },
    ttsScript: {
      text: "すみません、このパンはいくらですか。ひゃくごじゅうえんです。じゃあ、ふたつください。はい、ぜんぶでさんびゃくえんです。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s1-u03-q1",
        type: "listening",
        prompt: {
          id: "Berapa total uang yang harus dibayar Raka?",
          en: "How much does Raka need to pay in total?",
        },
        options: [
          { id: "a", label: { id: "150 yen", en: "150 yen" } },
          { id: "b", label: { id: "250 yen", en: "250 yen" } },
          { id: "c", label: { id: "300 yen", en: "300 yen" } },
          { id: "d", label: { id: "450 yen", en: "450 yen" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Miki menyebut 「全部で 三百円です。」 (totalnya 300 yen).",
          en: "Miki says 「全部で 三百円です。」 (300 yen in total).",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s1-u04-meeting-time",
    title: {
      id: "Janji Bertemu Besok",
      en: "Setting a Meeting Time",
    },
    context: {
      id: "Siti menanyakan jam kelas bahasa Jepang besok kepada Kenji.",
      en: "Siti asks Kenji what time tomorrow's Japanese class runs.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("シティ：", "Siti:"),
      s("ケンジ", "Kenji"),
      s("さん、", "san,"),
      s("明日", "ashita", "あした"),
      s("の", "no"),
      s("クラス", "kurasu"),
      s("は", "wa"),
      s("何時", "nanji", "なんじ"),
      s("から", "kara"),
      s("ですか。", "desu ka."),
      s("ケンジ：", "Kenji:"),
      s("午前", "Gozen", "ごぜん"),
      s("九時", "kuji", "くじ"),
      s("から", "kara"),
      s("十二時", "juuniji", "じゅうにじ"),
      s("まで", "made"),
      s("です。", "desu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s1-u04-meeting-time.mp3",
      transcript: {
        id: "シティ：ケンジさん、あしたの クラスは なんじからですか。 ケンジ：ごぜん くじから じゅうにじまでです。",
        en: "Siti: Kenji, what time does tomorrow's class start? Kenji: From 9 A.M. to 12 P.M.",
      },
      durationSec: 8,
    },
    ttsScript: {
      text: "ケンジさん、あしたのクラスはなんじからですか。ごぜんくじからじゅうにじまでです。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s1-u04-q1",
        type: "listening",
        prompt: {
          id: "Jam berapa kelas besok dimulai?",
          en: "What time does tomorrow's class start?",
        },
        options: [
          { id: "a", label: { id: "07:00 pagi (しちじ)", en: "7:00 A.M." } },
          { id: "b", label: { id: "08:00 pagi (はちじ)", en: "8:00 A.M." } },
          { id: "c", label: { id: "09:00 pagi (くじ)", en: "9:00 A.M." } },
          { id: "d", label: { id: "12:00 siang (じゅうにじ)", en: "12:00 P.M." } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Kenji menjawab 「ごぜん くじから じゅうにじまでです。」 sehingga mulai pukul 9 pagi.",
          en: "Kenji answers 「ごぜん くじから じゅうにじまでです。」 so it starts at 9 A.M.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s1-r01-identity-check",
    title: {
      id: "Cek Campuran Stage 1 (Waktu & Harga)",
      en: "Stage 1 Mixed Check (Time & Price)",
    },
    context: {
      id: "Raka menanyakan jam tutup kedai dan apakah Siti juga datang.",
      en: "Raka checks the shop closing time and whether Siti is coming too.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ：", "Raka:"),
      s("すみません、", "Sumimasen,"),
      s("今日", "kyou", "きょう"),
      s("は", "wa"),
      s("何時", "nanji", "なんじ"),
      s("まで", "made"),
      s("ですか。", "desu ka."),
      s("ミキ：", "Miki:"),
      s("午後", "Gogo", "ごご"),
      s("四時", "yoji", "よじ"),
      s("半", "han", "はん"),
      s("まで", "made"),
      s("です。", "desu."),
      s("シティ：", "Siti:"),
      s("私", "Watashi", "わたし"),
      s("も", "mo"),
      s("四時", "yoji", "よじ"),
      s("ごろ", "goro"),
      s("行", "i", "い"),
      s("きます。", "kimasu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s1-r01-identity-check.mp3",
      transcript: {
        id: "ラカ：すみません、きょうは なんじまでですか。 ミキ：ごご よじはんまでです。 シティ：わたしも よじごろ いきます。",
        en: "Raka: Excuse me, until what time are you open today? Miki: Until 4:30 P.M. Siti: I am also coming around 4 o'clock.",
      },
      durationSec: 10,
    },
    ttsScript: {
      text: "すみません、きょうはなんじまでですか。ごごよじはんまでです。わたしもよじごろいきます。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s1-r01-q1",
        type: "listening",
        prompt: {
          id: "Sampai pukul berapa kedai buka hari ini?",
          en: "Until what time is the shop open today?",
        },
        options: [
          { id: "a", label: { id: "16:00 (よじ)", en: "4:00 P.M." } },
          { id: "b", label: { id: "16:30 (よじはん)", en: "4:30 P.M." } },
          { id: "c", label: { id: "17:00 (ごじ)", en: "5:00 P.M." } },
          { id: "d", label: { id: "19:30 (しちじはん)", en: "7:30 P.M." } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Miki menjawab 「ごご よじはんまでです。」 (sampai pukul 4:30 sore). Perhatikan 4時 dibaca よじ.",
          en: "Miki says 「ごご よじはんまでです。」 (until 4:30 P.M.). Note 4時 is read よじ.",
        },
      },
    ],
  },
];
