import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Bundled Stage 3 (n5-s3) listening clips backed by multi-voice edge-tts MP3s
 * under `public/audio/choukai-n5/`.
 */
export const CHOUKAI_N5_S3: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n5-s3-u01-cafe-taste",
    title: {
      id: "Kesan Kafe Baru & Rasa Kue",
      en: "First Impression of the New Café",
    },
    context: {
      id: "Siti menanyakan pendapat Raka tentang kafe baru di depan stasiun.",
      en: "Siti asks Raka what he thinks of the new café near the station.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("シティ：", "Siti:"),
      s("あたらしい", "atarashii"), s("きっさてん", "kissaten"), s("は", "wa"), s("どう", "dou"), s("でした", "deshita"), s("か。", "ka."),
      s("ラカ：", "Raka:"),
      s("あまり", "amari"), s("ひろくない", "hirokunai"), s("ですが、", "desu ga,"), s("とても", "totemo"), s("きれい", "kirei"), s("でした。", "deshita."),
      s("シティ：", "Siti:"),
      s("ケーキ", "keeki"), s("は", "wa"), s("おいしい", "oishii"), s("です", "desu"), s("か。", "ka."),
      s("ラカ：", "Raka:"),
      s("はい、", "hai,"), s("すこし", "sukoshi"), s("あまい", "amai"), s("です", "desu"), s("が", "ga"), s("おいしい", "oishii"), s("です。", "desu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s3-u01-cafe-taste.mp3",
      transcript: {
        id: "シティ：あたらしい きっさてんは どう でしたか。 ラカ：あまり ひろくない ですが、とても きれい でした。 シティ：ケーキは おいしい ですか。 ラカ：はい、すこし あまい ですが おいしい です。",
        en: "Siti: How was the new café? Raka: It wasn't very spacious, but it was very pretty. Siti: Is the cake good? Raka: Yes, it's a little sweet, but delicious.",
      },
    },
    ttsScript: {
      text: "あたらしい きっさてんは どう でしたか。あまり ひろくない ですが、とても きれい でした。ケーキは おいしい ですか。はい、すこし あまい ですが おいしい です。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s3-u01-q1",
        type: "listening",
        prompt: {
          id: "Bagaimana pendapat Raka tentang kafe baru itu?",
          en: "What does Raka say about the new café?",
        },
        options: [
          { id: "a", label: { id: "Tidak begitu luas, tetapi bersih/indah", en: "Not very spacious, but very pretty/clean" } },
          { id: "b", label: { id: "Sangat luas dan ramai", en: "Very spacious and lively" } },
          { id: "c", label: { id: "Lama dan gelap", en: "Old and dark" } },
          { id: "d", label: { id: "Mahal dan tidak enak", en: "Expensive and bad tasting" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Raka menjawab 「あまり ひろくない ですが、とても きれい でした」.",
          en: "Raka says it was not very spacious, but very pretty/clean.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s3-u02-weekend-weather",
    title: {
      id: "Cuaca Kemarin & Alasan di Rumah",
      en: "Yesterday's Weather & Staying Home",
    },
    context: {
      id: "Haruka menanyakan mengapa Raka tidak pergi ke taman kemarin.",
      en: "Haruka asks Raka why he did not go to the park yesterday.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ハルカ：", "Haruka:"),
      s("ラカ", "Raka"), s("さん、", "san,"), s("きのう", "kinou"), s("こうえん", "kouen"), s("へ", "e"), s("いきました", "ikimashita"), s("か。", "ka."),
      s("ラカ：", "Raka:"),
      s("いいえ、", "iie,"), s("あめ", "ame"), s("が", "ga"), s("ふって", "futte"), s("さむかった", "samukatta"), s("から、", "kara,"), s("いえ", "ie"), s("で", "de"), s("えいが", "eiga"), s("を", "o"), s("みました。", "mimashita."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s3-u02-weekend-weather.mp3",
      transcript: {
        id: "ハルカ：ラカさん、きのう こうえんへ いきましたか。 ラカ：いいえ、あめが ふって さむかった から、いえで えいがを みました。",
        en: "Haruka: Raka, did you go to the park yesterday? Raka: No, because it rained and was cold, I watched a movie at home.",
      },
    },
    ttsScript: {
      text: "ラカさん、きのう こうえんへ いきましたか。いいえ、あめが ふって さむかった から、いえで えいがを みました。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s3-u02-q1",
        type: "listening",
        prompt: {
          id: "Apa yang dilakukan Raka kemarin?",
          en: "What did Raka do yesterday?",
        },
        options: [
          { id: "a", label: { id: "Pergi ke taman", en: "Went to the park" } },
          { id: "b", label: { id: "Menonton film di rumah", en: "Watched a movie at home" } },
          { id: "c", label: { id: "Berbelanja di stasiun", en: "Shopped at the station" } },
          { id: "d", label: { id: "Minum kopi di kafe", en: "Drank coffee at a café" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Karena hujan dan dingin, Raka menjawab 「いえで えいがを みました」.",
          en: "Raka stayed home and watched a movie.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s3-u03-order-counters",
    title: {
      id: "Memesan Makanan dengan Counter",
      en: "Ordering Food with Counters",
    },
    context: {
      id: "Kenji dan Siti memesan kari dan minuman di restoran.",
      en: "Kenji and Siti order curry and drinks at a restaurant.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ケンジ：", "Kenji:"),
      s("すみません、", "sumimasen,"), s("とりにく", "toriniku"), s("の", "no"), s("カレー", "karee"), s("を", "o"), s("ふたつ", "futatsu"), s("ください。", "kudasai."),
      s("シティ：", "Siti:"),
      s("それと、", "sore to,"), s("つめたい", "tsumetai"), s("おちゃ", "ocha"), s("を", "o"), s("にはい", "nihai"), s("おねがいします。", "onegai shimasu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s3-u03-order-counters.mp3",
      transcript: {
        id: "ケンジ：すみません、とりにくの カレーを ふたつ ください。 シティ：それと、つめたい おちゃを にはい おねがいします。",
        en: "Kenji: Excuse me, two chicken curries, please. Siti: And two glasses of cold tea, please.",
      },
    },
    ttsScript: {
      text: "すみません、とりにくの カレーを ふたつ ください。それと、つめたい おちゃを にはい おねがいします。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s3-u03-q1",
        type: "listening",
        prompt: {
          id: "Berapa jumlah kari ayam dan teh dingin yang dipesan?",
          en: "How many chicken curries and cold teas are ordered?",
        },
        options: [
          { id: "a", label: { id: "2 kari ayam dan 2 teh dingin", en: "2 chicken curries and 2 cold teas" } },
          { id: "b", label: { id: "3 kari ayam dan 2 teh dingin", en: "3 chicken curries and 2 cold teas" } },
          { id: "c", label: { id: "2 kari ayam dan 1 teh dingin", en: "2 chicken curries and 1 cold tea" } },
          { id: "d", label: { id: "1 kari ayam dan 2 kopi", en: "1 chicken curry and 2 coffees" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Kenji memesan ふたつ (dua) kari ayam dan Siti menambahkan にはい (dua gelas) teh dingin.",
          en: "They order two curries and two glasses of cold tea.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s3-u04-haruka-plan",
    title: {
      id: "Ajakan Makan Sushi Bersama Haruka",
      en: "Sushi Invitation with Haruka",
    },
    context: {
      id: "Haruka mengajak Raka pergi berbelanja lalu makan bersama hari Sabtu.",
      en: "Haruka invites Raka to go shopping and eat together on Saturday.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ハルカ：", "Haruka:"),
      s("どようび、", "doyoubi,"), s("いっしょに", "issho ni"), s("かいもの", "kaimono"), s("に", "ni"), s("いきません", "ikimasen"), s("か。", "ka."),
      s("ラカ：", "Raka:"),
      s("いい", "ii"), s("ですね。", "desu ne."), s("その", "sono"), s("あと、", "ato,"), s("すし", "sushi"), s("を", "o"), s("たべましょう。", "tabemashou."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s3-u04-haruka-plan.mp3",
      transcript: {
        id: "ハルカ：どようび、いっしょに かいものに いきませんか。 ラカ：いいですね。その あと、すしを たべましょう。",
        en: "Haruka: On Saturday, won't you go shopping together? Raka: Sounds great. After that, let's eat sushi.",
      },
    },
    ttsScript: {
      text: "どようび、いっしょに かいものに いきませんか。いいですね。その あと、すしを たべましょう。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s3-u04-q1",
        type: "listening",
        prompt: {
          id: "Bagaimana respons Raka terhadap ajakan Haruka?",
          en: "How does Raka respond to Haruka's invitation?",
        },
        options: [
          { id: "a", label: { id: "Menerima dan mengajak makan sushi setelahnya", en: "Accepts and suggests eating sushi afterwards" } },
          { id: "b", label: { id: "Menolak karena sibuk", en: "Declines because he is busy" } },
          { id: "c", label: { id: "Mengajak pergi hari Minggu saja", en: "Asks to go on Sunday instead" } },
          { id: "d", label: { id: "Mengajak menonton film", en: "Suggests watching a movie" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Raka menjawab 「いいですね。そのあと、すしをたべましょう」.",
          en: "Raka agrees and suggests eating sushi afterwards.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s3-r01-review-check",
    title: {
      id: "Evaluasi Pendengaran Stage 3: Sifat & Perbandingan",
      en: "Stage 3 Listening Check: Adjectives & Comparison",
    },
    context: {
      id: "Miki membandingkan musim panas dan musim gugur di Jepang.",
      en: "Miki compares summer and autumn in Japan.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ミキ：", "Miki:"),
      s("なつ", "natsu"), s("より", "yori"), s("あき", "aki"), s("の", "no"), s("ほう", "hou"), s("が", "ga"), s("すずしい", "suzushii"), s("です", "desu"), s("ね。", "ne."),
      s("ケンジ：", "Kenji:"),
      s("はい、", "hai,"), s("わたし", "watashi"), s("は", "wa"), s("あき", "aki"), s("が", "ga"), s("いちばん", "ichiban"), s("すき", "suki"), s("です。", "desu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s3-r01-review-check.mp3",
      transcript: {
        id: "ミキ：なつより あきの ほうが すずしい ですね。 ケンジ：はい、わたしは あきが いちばん すきです。",
        en: "Miki: Autumn is cooler than summer, isn't it? Kenji: Yes, I like autumn the best.",
      },
    },
    ttsScript: {
      text: "なつより あきの ほうが すずしい ですね。はい、わたしは あきが いちばん すきです。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s3-r01-q1",
        type: "listening",
        prompt: {
          id: "Musim apa yang paling disukai Kenji?",
          en: "Which season does Kenji like the best?",
        },
        options: [
          { id: "a", label: { id: "Musim gugur (秋)", en: "Autumn" } },
          { id: "b", label: { id: "Musim panas (夏)", en: "Summer" } },
          { id: "c", label: { id: "Musim semi (春)", en: "Spring" } },
          { id: "d", label: { id: "Musim dingin (冬)", en: "Winter" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Kenji mengatakan 「あきが いちばん すきです」 (paling suka musim gugur).",
          en: "Kenji says he likes autumn the best.",
        },
      },
    ],
  },
];
