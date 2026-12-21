import type { DokkaiEntry, TokenSegment } from "@/lib/content/schema";
import { DOKKAI_N5_BATCH2 } from "./dokkai-n5-batch2";
import { DOKKAI_N5_BATCH3 } from "./dokkai-n5-batch3";

const seg = (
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

export const DOKKAI_N5: DokkaiEntry[] = [
  {
    id: "dokkai-n5-asa-seikatsu",
    title: {
      id: "Pagi yang Tenang",
      en: "A Calm Morning",
    },
    segments: [
      seg("わたし", "watashi"),
      seg("は", "wa"),
      seg("学生", "gakusei", "がくせい", "vocab-n5-gakusei"),
      seg("です。", "desu."),
      seg("毎日", "mainichi", "まいにち", "vocab-n5-mainichi"),
      seg("、", ","),
      seg("朝", "asa", "あさ", "vocab-n5-asa"),
      seg("六時に", "rokuji ni", "ろくじに"),
      seg("起きます。", "okimasu.", "おきます", "vocab-n5-okiru"),
      seg("水", "mizu", "みず", "vocab-n5-mizu"),
      seg("を", "o"),
      seg("飲んで", "nonde", "のんで", "vocab-n5-nomu"),
      seg("、", ","),
      seg("パンを", "pan o"),
      seg("食べます。", "tabemasu.", "たべます", "vocab-n5-taberu"),
      seg("それから、", "sorekara,"),
      seg("学校", "gakkou", "がっこう", "vocab-n5-gakkou"),
      seg("に", "ni"),
      seg("行きます。", "ikimasu.", "いきます", "vocab-n5-iku"),
      seg("学校", "gakkou", "がっこう", "vocab-n5-gakkou"),
      seg("は", "wa"),
      seg("静か", "shizuka", "しずか", "vocab-n5-shizuka"),
      seg("で、", "de,"),
      seg("きれい", "kirei", undefined, "vocab-n5-kirei"),
      seg("です。", "desu."),
    ],
    translation: {
      id: "Saya adalah pelajar. Setiap hari, saya bangun pukul enam pagi. Saya minum air dan makan roti. Setelah itu, saya pergi ke sekolah. Sekolahnya tenang dan bersih/indah.",
      en: "I am a student. Every day, I wake up at six in the morning. I drink water and eat bread. After that, I go to school. The school is quiet and clean/pretty.",
    },
    audio: {
      transcript: {
        id: "わたしは 学生です。毎日、朝 六時に 起きます。水を 飲んで、パンを 食べます。それから、学校に 行きます。学校は 静かで、きれいです。",
        en: "I am a student. Every day, I wake up at six in the morning. I drink water and eat bread. After that, I go to school. The school is quiet and clean.",
      },
    },
    questions: [
      {
        id: "dokkai-n5-asa-seikatsu-q1",
        type: "reading",
        prompt: {
          id: "Apa yang dilakukan penulis sebelum pergi ke sekolah?",
          en: "What does the writer do before going to school?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Minum air dan makan roti",
              en: "Drinks water and eats bread",
            },
          },
          {
            id: "b",
            label: {
              id: "Membaca buku di universitas",
              en: "Reads a book at university",
            },
          },
          {
            id: "c",
            label: {
              id: "Bertemu guru di stasiun",
              en: "Meets the teacher at the station",
            },
          },
          {
            id: "d",
            label: {
              id: "Membeli minuman baru",
              en: "Buys a new drink",
            },
          },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Teks menyebutkan 「水を 飲んで、パンを 食べます。それから、学校に 行きます。」 (minum air dan makan roti, setelah itu pergi ke sekolah).",
          en: "The passage states 「水を 飲んで、パンを 食べます。それから、学校に 行きます。」 (drinks water and eats bread, then goes to school).",
        },
        refIds: ["vocab-n5-mizu", "vocab-n5-taberu", "vocab-n5-gakkou"],
      },
      {
        id: "dokkai-n5-asa-seikatsu-q2",
        type: "reading",
        prompt: {
          id: "Bagaimana suasana sekolah menurut teks?",
          en: "How is the school described in the passage?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Besar dan dingin",
              en: "Big and cold",
            },
          },
          {
            id: "b",
            label: {
              id: "Tenang dan bersih/indah",
              en: "Quiet and clean/pretty",
            },
          },
          {
            id: "c",
            label: {
              id: "Lama dan mahal",
              en: "Old and expensive",
            },
          },
          {
            id: "d",
            label: {
              id: "Kecil dan terkenal",
              en: "Small and famous",
            },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kalimat terakhir berbunyi 「学校は 静かで、きれいです。」 yang berarti sekolahnya tenang (静か) dan bersih/indah (きれい).",
          en: "The last sentence says 「学校は 静かで、きれいです。」 meaning the school is quiet (静か) and clean/pretty (きれい).",
        },
        refIds: ["vocab-n5-shizuka", "vocab-n5-kirei"],
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-gakkou-tomodachi",
    title: {
      id: "Belajar Bahasa Jepang di Universitas",
      en: "Studying Japanese at University",
    },
    segments: [
      seg("今日", "kyou", "きょう", "vocab-n5-kyou"),
      seg("は", "wa"),
      seg("月曜日", "getsuyoubi", "げつようび", "vocab-n5-getsuyoubi"),
      seg("です。", "desu."),
      seg("わたし", "watashi"),
      seg("は", "wa"),
      seg("大学", "daigaku", "だいがく", "vocab-n5-daigaku"),
      seg("で", "de"),
      seg("日本語", "nihongo", "にほんご", "vocab-n5-nihongo"),
      seg("を", "o"),
      seg("勉強します。", "benkyou shimasu.", "べんきょうします", "vocab-n5-benkyou-suru"),
      seg("先生", "sensei", "せんせい", "vocab-n5-sensei"),
      seg("は", "wa"),
      seg("とても", "totemo", undefined, "vocab-n5-totemo"),
      seg("元気", "genki", "げんき", "vocab-n5-genki"),
      seg("で、", "de,"),
      seg("やさしい", "yasashii"),
      seg("です。", "desu."),
      seg("新しい", "atarashii", "あたらしい", "vocab-n5-atarashii"),
      seg("本", "hon", "ほん", "vocab-n5-hon"),
      seg("を", "o"),
      seg("読みます。", "yomimasu.", "よみます", "vocab-n5-yomu"),
      seg("日本語", "nihongo", "にほんご", "vocab-n5-nihongo"),
      seg("は", "wa"),
      seg("簡単", "kantan", "かんたん", "vocab-n5-kantan"),
      seg("じゃありませんが、", "ja arimasen ga,"),
      seg("好き", "suki", "すき", "vocab-n5-suki"),
      seg("です。", "desu."),
    ],
    translation: {
      id: "Hari ini adalah hari Senin. Saya belajar bahasa Jepang di universitas. Gurunya sangat bersemangat dan ramah. Saya membaca buku baru. Bahasa Jepang tidak mudah, tetapi saya menyukainya.",
      en: "Today is Monday. I study Japanese at university. The teacher is very energetic and kind. I read a new book. Japanese is not easy, but I like it.",
    },
    audio: {
      transcript: {
        id: "今日は 月曜日です。わたしは 大学で 日本語を 勉強します。先生は とても 元気で、やさしいです。新しい 本を 読みます。日本語は 簡単じゃありませんが、好きです。",
        en: "Today is Monday. I study Japanese at university. The teacher is very energetic and kind. I read a new book. Japanese is not easy, but I like it.",
      },
    },
    questions: [
      {
        id: "dokkai-n5-gakkou-tomodachi-q1",
        type: "reading",
        prompt: {
          id: "Di mana penulis belajar bahasa Jepang?",
          en: "Where does the writer study Japanese?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Di rumah guru",
              en: "At the teacher's house",
            },
          },
          {
            id: "b",
            label: {
              id: "Di universitas",
              en: "At university",
            },
          },
          {
            id: "c",
            label: {
              id: "Di Jepang",
              en: "In Japan",
            },
          },
          {
            id: "d",
            label: {
              id: "Di toko buku",
              en: "At a bookstore",
            },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Partikel で menandai tempat aktivitas: 「大学で 日本語を 勉強します。」 berarti belajar bahasa Jepang di universitas.",
          en: "The particle で marks where the action takes place: 「大学で 日本語を 勉強します。」 means studying Japanese at university.",
        },
        refIds: ["vocab-n5-daigaku", "vocab-n5-nihongo", "vocab-n5-benkyou-suru"],
      },
      {
        id: "dokkai-n5-gakkou-tomodachi-q2",
        type: "reading",
        prompt: {
          id: "Bagaimana pendapat penulis tentang bahasa Jepang?",
          en: "How does the writer feel about Japanese?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Sangat mudah tetapi tidak disukai",
              en: "Very easy but disliked",
            },
          },
          {
            id: "b",
            label: {
              id: "Tidak mudah, tetapi disukai",
              en: "Not easy, but liked",
            },
          },
          {
            id: "c",
            label: {
              id: "Mudah dan menyenangkan",
              en: "Easy and convenient",
            },
          },
          {
            id: "d",
            label: {
              id: "Membosankan dan sulit",
              en: "Old and difficult",
            },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "「簡単じゃありませんが、好きです。」 artinya 'tidak mudah, tetapi saya suka'.",
          en: "「簡単じゃありませんが、好きです。」 means 'it is not easy, but I like it.'",
        },
        refIds: ["vocab-n5-kantan", "vocab-n5-suki"],
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-nichiyoubi-ryouri",
    title: {
      id: "Hari Minggu & Makanan Enak",
      en: "Sunday and Delicious Food",
    },
    segments: [
      seg("昨日", "kinou", "きのう", "vocab-n5-kinou"),
      seg("は", "wa"),
      seg("日曜日", "nichiyoubi", "にちようび", "vocab-n5-nichiyoubi"),
      seg("でした。", "deshita."),
      seg("わたし", "watashi"),
      seg("は", "wa"),
      seg("友達と", "tomodachi to", "ともだちと"),
      seg("日本", "nihon", "にほん", "vocab-n5-nihon"),
      seg("の", "no"),
      seg("食べ物", "tabemono", "たべもの", "vocab-n5-tabemono"),
      seg("と", "to"),
      seg("飲み物", "nomimono", "のみもの", "vocab-n5-nomimono"),
      seg("を", "o"),
      seg("買いました。", "kaimashita.", "かいました", "vocab-n5-kau"),
      seg("とても", "totemo", undefined, "vocab-n5-totemo"),
      seg("安くて", "yasukute", "やすくて", "vocab-n5-yasui"),
      seg("、", ","),
      seg("おいしい", "oishii", undefined, "vocab-n5-oishii"),
      seg("でした。", "deshita."),
      seg("明日", "ashita", "あした", "vocab-n5-ashita"),
      seg("は", "wa"),
      seg("また", "mata"),
      seg("学校", "gakkou", "がっこう", "vocab-n5-gakkou"),
      seg("で", "de"),
      seg("先生", "sensei", "せんせい", "vocab-n5-sensei"),
      seg("に", "ni"),
      seg("会います。", "aimasu.", "あいます", "vocab-n5-au"),
    ],
    translation: {
      id: "Kemarin adalah hari Minggu. Saya membeli makanan dan minuman Jepang bersama teman. Harganya sangat murah dan rasanya enak. Besok saya akan bertemu guru lagi di sekolah.",
      en: "Yesterday was Sunday. I bought Japanese food and drinks with a friend. It was very cheap and delicious. Tomorrow I will meet the teacher again at school.",
    },
    audio: {
      transcript: {
        id: "昨日は 日曜日でした。わたしは 友達と 日本の 食べ物と 飲み物を 買いました。とても 安くて、おいしかったです。明日は また 学校で 先生に 会います。",
        en: "Yesterday was Sunday. I bought Japanese food and drinks with a friend. It was very cheap and delicious. Tomorrow I will meet the teacher again at school.",
      },
    },
    questions: [
      {
        id: "dokkai-n5-nichiyoubi-ryouri-q1",
        type: "reading",
        prompt: {
          id: "Bagaimana harga dan rasa makanan yang dibeli?",
          en: "How were the price and taste of the food they bought?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Mahal tetapi enak",
              en: "Expensive but delicious",
            },
          },
          {
            id: "b",
            label: {
              id: "Murah dan enak",
              en: "Cheap and delicious",
            },
          },
          {
            id: "c",
            label: {
              id: "Dingin dan tidak murah",
              en: "Cold and not cheap",
            },
          },
          {
            id: "d",
            label: {
              id: "Kecil dan biasa saja",
              en: "Small and ordinary",
            },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Teks menyebutkan 「とても 安くて、おいしかったです。」 yang berarti sangat murah (安い) dan enak (おいしい).",
          en: "The text says 「とても 安くて、おいしかったです。」 meaning very cheap (安い) and delicious (おいしい).",
        },
        refIds: ["vocab-n5-yasui", "vocab-n5-oishii"],
      },
      {
        id: "dokkai-n5-nichiyoubi-ryouri-q2",
        type: "reading",
        prompt: {
          id: "Siapa yang akan ditemui penulis besok?",
          en: "Who will the writer meet tomorrow?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Guru",
              en: "The teacher",
            },
          },
          {
            id: "b",
            label: {
              id: "Teman",
              en: "A friend",
            },
          },
          {
            id: "c",
            label: {
              id: "Pelajar baru",
              en: "A new student",
            },
          },
          {
            id: "d",
            label: {
              id: "Penjual makanan",
              en: "A food seller",
            },
          },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Kalimat terakhir menyatakan 「明日は また 学校で 先生に 会います。」 (besok akan bertemu guru lagi di sekolah).",
          en: "The final sentence states 「明日は また 学校で 先生に 会います。」 (tomorrow I will meet the teacher again at school).",
        },
        refIds: ["vocab-n5-ashita", "vocab-n5-sensei", "vocab-n5-au"],
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  ...DOKKAI_N5_BATCH2,
  ...DOKKAI_N5_BATCH3,
];

export function getDokkaiSlug(entry: DokkaiEntry): string {
  return entry.id.replace(/^dokkai-n5-/, "");
}

export function getDokkaiBySlug(slug: string): DokkaiEntry | undefined {
  return DOKKAI_N5.find((entry) => getDokkaiSlug(entry) === slug);
}
