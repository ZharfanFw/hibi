import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";
import { GRAMMAR_N5_BATCH2 } from "./grammar-n5-batch2";
import { GRAMMAR_N5_BATCH3 } from "./grammar-n5-batch3";
import { GRAMMAR_N5_S1_ENRICHMENT } from "./grammar-n5-s1-enrichment";
import { GRAMMAR_N5_S2_ENRICHMENT } from "./grammar-n5-s2-enrichment";
import { GRAMMAR_N5_S3_ENRICHMENT } from "./grammar-n5-s3-enrichment";
import { GRAMMAR_N5_S4_ENRICHMENT } from "./grammar-n5-s4-enrichment";
import { GRAMMAR_N5_S5_ENRICHMENT } from "./grammar-n5-s5-enrichment";

interface RawGrammarItem {
  slug: string;
  pattern: string;
  title: { id: string; en: string };
  explanation: { id: string; en: string };
  notes: { id: string; en: string };
  examples: readonly {
    segments: readonly TokenSegment[];
    translation: { id: string; en: string };
  }[];
}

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

const GRAMMAR_N5_RAW: readonly RawGrammarItem[] = [
  {
    slug: "wa-desu",
    pattern: "〜は〜です",
    title: {
      id: "Topik Kalimat: 〜は〜です",
      en: "Topic Marker: 〜wa〜desu",
    },
    explanation: {
      id: "Partikel は (dibaca 'wa') menandai topik pembicaraan, sedangkan です mengakhiri kalimat kata benda atau kata sifat secara sopan (berarti 'adalah').",
      en: "The particle は (pronounced 'wa') marks the topic of the sentence, while です politely ends a noun or adjective sentence (roughly 'is/am/are').",
    },
    notes: {
      id: "Walaupun ditulis dengan hiragana は (ha), bila berfungsi sebagai partikel topik selalu dibaca 'wa'. Untuk bentuk negatif sopan gunakan ではありません atau じゃありません.",
      en: "Although written with the hiragana は (ha), it is always read 'wa' when used as a topic particle. Use ではありません or じゃありません for the polite negative form.",
    },
    examples: [
      {
        segments: [
          seg("わたし", "watashi"),
          seg("は", "wa"),
          seg("学生", "gakusei", "がくせい", "vocab-n5-gakusei"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Saya adalah pelajar.",
          en: "I am a student.",
        },
      },
      {
        segments: [
          seg("今日", "kyou", "きょう", "vocab-n5-kyou"),
          seg("は", "wa"),
          seg("日曜日", "nichiyoubi", "にちようび", "vocab-n5-nichiyoubi"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Hari ini adalah hari Minggu.",
          en: "Today is Sunday.",
        },
      },
    ],
  },
  {
    slug: "no",
    pattern: "〜の〜",
    title: {
      id: "Kepemilikan & Keterangan: 〜の〜",
      en: "Possession & Modifier: 〜no〜",
    },
    explanation: {
      id: "Partikel の menghubungkan dua kata benda untuk menyatakan kepemilikan, asal, atau keterangan yang lebih spesifik. Kata benda pertama menjelaskan kata benda kedua.",
      en: "The particle の links two nouns to show possession, origin, or modification. The first noun modifies or describes the second noun.",
    },
    notes: {
      id: "Urutan bahasa Jepang kebalikan dari bahasa Indonesia: 日本語の本 (nihongo no hon) secara harfiah berarti 'buku bahasa Jepang', bukan 'bahasa Jepang buku'.",
      en: "Word order is the reverse of Indonesian and English: 日本語の本 (nihongo no hon) means 'a Japanese-language book'.",
    },
    examples: [
      {
        segments: [
          seg("先生", "sensei", "せんせい", "vocab-n5-sensei"),
          seg("の", "no"),
          seg("本", "hon", "ほん", "vocab-n5-hon"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Ini adalah buku milik guru.",
          en: "This is the teacher's book.",
        },
      },
      {
        segments: [
          seg("日本", "nihon", "にほん", "vocab-n5-nihon"),
          seg("の", "no"),
          seg("食べ物", "tabemono", "たべもの", "vocab-n5-tabemono"),
          seg("は", "wa"),
          seg("おいしい", "oishii", undefined, "vocab-n5-oishii"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Makanan Jepang enak.",
          en: "Japanese food is delicious.",
        },
      },
    ],
  },
  {
    slug: "wo-verb",
    pattern: "〜を〜ます",
    title: {
      id: "Objek Langsung: 〜を〜ます",
      en: "Direct Object: 〜o〜masu",
    },
    explanation: {
      id: "Partikel を (dibaca 'o') menandai objek langsung yang dikenai tindakan kata kerja transitif, seperti makan, minum, membaca, atau membeli.",
      en: "The particle を (pronounced 'o') marks the direct object acted upon by a transitive verb such as eat, drink, read, or buy.",
    },
    notes: {
      id: "Akhiran 〜ます adalah bentuk sopan waktu kini atau kebiasaan. Untuk bentuk lampau sopan ubah menjadi 〜ました.",
      en: "The ending 〜ます indicates polite present or habitual action. Change it to 〜ました for polite past tense.",
    },
    examples: [
      {
        segments: [
          seg("朝", "asa", "あさ", "vocab-n5-asa"),
          seg("、", ","),
          seg("水", "mizu", "みず", "vocab-n5-mizu"),
          seg("を", "o"),
          seg("飲みます。", "nomimasu.", "のみます", "vocab-n5-nomu"),
        ],
        translation: {
          id: "Di pagi hari, saya minum air.",
          en: "In the morning, I drink water.",
        },
      },
      {
        segments: [
          seg("毎日", "mainichi", "まいにち", "vocab-n5-mainichi"),
          seg("、", ","),
          seg("本", "hon", "ほん", "vocab-n5-hon"),
          seg("を", "o"),
          seg("読みます。", "yomimasu.", "よみます", "vocab-n5-yomu"),
        ],
        translation: {
          id: "Setiap hari, saya membaca buku.",
          en: "Every day, I read a book.",
        },
      },
    ],
  },
  {
    slug: "ni-iku",
    pattern: "〜に 行きます・来ます・帰ります",
    title: {
      id: "Arah & Tujuan: 〜に 行きます",
      en: "Destination: 〜ni ikimasu",
    },
    explanation: {
      id: "Partikel に setelah nama tempat menandai tujuan pergerakan saat dipasangkan dengan kata kerja seperti 行く (pergi), 来る (datang), dan 帰る (pulang).",
      en: "The particle に after a place marks the destination of movement with verbs such as 行く (go), 来る (come), and 帰る (return).",
    },
    notes: {
      id: "Partikel へ (dibaca 'e') juga dapat menggantikan に untuk menekankan arah umum menuju suatu tempat.",
      en: "The particle へ (pronounced 'e') can also replace に to emphasize the general direction of travel.",
    },
    examples: [
      {
        segments: [
          seg("月曜日", "getsuyoubi", "げつようび", "vocab-n5-getsuyoubi"),
          seg("に", "ni"),
          seg("学校", "gakkou", "がっこう", "vocab-n5-gakkou"),
          seg("に", "ni"),
          seg("行きます。", "ikimasu.", "いきます", "vocab-n5-iku"),
        ],
        translation: {
          id: "Pada hari Senin saya pergi ke sekolah.",
          en: "On Monday I go to school.",
        },
      },
      {
        segments: [
          seg("明日", "ashita", "あした", "vocab-n5-ashita"),
          seg("、", ","),
          seg("日本", "nihon", "にほん", "vocab-n5-nihon"),
          seg("に", "ni"),
          seg("来ます。", "kimasu.", "きます", "vocab-n5-kuru"),
        ],
        translation: {
          id: "Besok dia datang ke Jepang.",
          en: "Tomorrow they are coming to Japan.",
        },
      },
    ],
  },
  {
    slug: "de-place",
    pattern: "〜で〜ます",
    title: {
      id: "Tempat Aktivitas: 〜で〜ます",
      en: "Location of Action: 〜de〜masu",
    },
    explanation: {
      id: "Partikel で menunjukkan lokasi tempat suatu kegiatan atau tindakan berlangsung, berbeda dengan に yang menandai tujuan atau keberadaan.",
      en: "The particle で marks the location where an action takes place, unlike に which marks a destination or static existence.",
    },
    notes: {
      id: "Tips cepat: jika kata kerjanya adalah tindakan aktif (belajar, makan, membaca, membeli), gunakan で untuk menandai tempatnya.",
      en: "Quick rule: when the verb is an active action (study, eat, read, buy), use で to mark where it happens.",
    },
    examples: [
      {
        segments: [
          seg("大学", "daigaku", "だいがく", "vocab-n5-daigaku"),
          seg("で", "de"),
          seg("日本語", "nihongo", "にほんご", "vocab-n5-nihongo"),
          seg("を", "o"),
          seg("勉強します。", "benkyou shimasu.", "べんきょうします", "vocab-n5-benkyou-suru"),
        ],
        translation: {
          id: "Saya belajar bahasa Jepang di universitas.",
          en: "I study Japanese at university.",
        },
      },
      {
        segments: [
          seg("学校", "gakkou", "がっこう", "vocab-n5-gakkou"),
          seg("で", "de"),
          seg("パン", "pan"),
          seg("を", "o"),
          seg("食べます。", "tabemasu.", "たべます", "vocab-n5-taberu"),
        ],
        translation: {
          id: "Saya makan roti di sekolah.",
          en: "I eat bread at school.",
        },
      },
    ],
  },
  {
    slug: "to",
    pattern: "〜と〜",
    title: {
      id: "Penghubung 'Dan' / 'Bersama': 〜と〜",
      en: "And / Together With: 〜to〜",
    },
    explanation: {
      id: "Partikel と memiliki dua fungsi utama di N5: menghubungkan dua kata benda secara lengkap ('dan'), serta menandai teman melakukan sesuatu ('bersama').",
      en: "The particle と has two core N5 uses: exhaustively listing nouns ('and'), and marking the person you do an action with ('together with').",
    },
    notes: {
      id: "と tidak dipakai untuk menghubungkan dua kalimat atau dua kata sifat secara langsung. Untuk kata sifat gunakan bentuk 〜て.",
      en: "Do not use と to connect two adjectives or full clauses directly; use the 〜て form instead.",
    },
    examples: [
      {
        segments: [
          seg("食べ物", "tabemono", "たべもの", "vocab-n5-tabemono"),
          seg("と", "to"),
          seg("飲み物", "nomimono", "のみもの", "vocab-n5-nomimono"),
          seg("を", "o"),
          seg("買います。", "kaimasu.", "かいます", "vocab-n5-kau"),
        ],
        translation: {
          id: "Saya membeli makanan dan minuman.",
          en: "I buy food and drinks.",
        },
      },
      {
        segments: [
          seg("先生", "sensei", "せんせい", "vocab-n5-sensei"),
          seg("と", "to"),
          seg("話します。", "hanashimasu.", "はなします", "vocab-n5-hanasu"),
        ],
        translation: {
          id: "Saya berbicara dengan guru.",
          en: "I talk with the teacher.",
        },
      },
    ],
  },
  {
    slug: "ga-suki",
    pattern: "〜が 好きです",
    title: {
      id: "Menyatakan Kesukaan: 〜が 好きです",
      en: "Expressing Likes: 〜ga suki desu",
    },
    explanation: {
      id: "Untuk menyatakan hal yang disukai, gunakan partikel が sebelum 好きです (suki desu). Objek yang disukai ditandai oleh が, bukan を.",
      en: "To express what you like, use the particle が before 好きです (suki desu). The liked item takes が rather than を.",
    },
    notes: {
      id: "好き termasuk kata sifat-na (な-adjective). Bentuk negatif sopannya adalah 好きじゃないです atau 好きではありません.",
      en: "好き behaves as a na-adjective. Its polite negative form is 好きじゃないです or 好きではありません.",
    },
    examples: [
      {
        segments: [
          seg("わたし", "watashi"),
          seg("は", "wa"),
          seg("日本語", "nihongo", "にほんご", "vocab-n5-nihongo"),
          seg("が", "ga"),
          seg("好き", "suki", "すき", "vocab-n5-suki"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Saya suka bahasa Jepang.",
          en: "I like Japanese.",
        },
      },
      {
        segments: [
          seg("とても", "totemo", undefined, "vocab-n5-totemo"),
          seg("おいしい", "oishii", undefined, "vocab-n5-oishii"),
          seg("食べ物", "tabemono", "たべもの", "vocab-n5-tabemono"),
          seg("が", "ga"),
          seg("好き", "suki", "すき", "vocab-n5-suki"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Saya suka makanan yang sangat enak.",
          en: "I like very delicious food.",
        },
      },
    ],
  },
  {
    slug: "i-adj",
    pattern: "い-形容詞です / 〜くないです",
    title: {
      id: "Kata Sifat-i: Positif & Negatif",
      en: "i-Adjectives: Affirmative & Negative",
    },
    explanation: {
      id: "Kata sifat berakhiran い dapat langsung diikuti です untuk kalimat positif sopan. Untuk bentuk negatif, ubah akhiran い menjadi 〜くないです.",
      en: "i-Adjectives take です directly for polite affirmative sentences. To make them negative, replace the final い with 〜くないです.",
    },
    notes: {
      id: "Pengecualian penting: いい (bagus/baik) berubah menjadi よくないです pada bentuk negatif, bukan いくないです.",
      en: "Important exception: いい (good) conjugates to よくないです in the negative, never いくないです.",
    },
    examples: [
      {
        segments: [
          seg("この", "kono"),
          seg("本", "hon", "ほん", "vocab-n5-hon"),
          seg("は", "wa"),
          seg("新しい", "atarashii", "あたらしい", "vocab-n5-atarashii"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Buku ini baru.",
          en: "This book is new.",
        },
      },
      {
        segments: [
          seg("今日", "kyou", "きょう", "vocab-n5-kyou"),
          seg("は", "wa"),
          seg("あまり", "amari"),
          seg("寒くない", "samukunai", "さむくない", "vocab-n5-samui"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Hari ini tidak begitu dingin.",
          en: "Today is not very cold.",
        },
      },
    ],
  },
  {
    slug: "na-adj",
    pattern: "な-形容詞です / 〜じゃないです",
    title: {
      id: "Kata Sifat-na: Positif & Negatif",
      en: "na-Adjectives: Affirmative & Negative",
    },
    explanation: {
      id: "Kata sifat-na membentuk kalimat sopan seperti kata benda: tambahkan です untuk positif dan じゃないです (atau ではありません) untuk negatif.",
      en: "na-Adjectives conjugate politely just like nouns: add です for affirmative and じゃないです (or ではありません) for negative.",
    },
    notes: {
      id: "Saat menerangkan kata benda di belakangnya, sisipkan な (contoh: 静かな 学校 = sekolah yang tenang). Hati-hati, きれい berakhiran い tetapi termasuk kata sifat-na.",
      en: "When placed directly before a noun, insert な (e.g., 静かな 学校 = a quiet school). Watch out: きれい ends in い but is a na-adjective.",
    },
    examples: [
      {
        segments: [
          seg("この", "kono"),
          seg("大学", "daigaku", "だいがく", "vocab-n5-daigaku"),
          seg("は", "wa"),
          seg("静か", "shizuka", "しずか", "vocab-n5-shizuka"),
          seg("です。", "desu."),
        ],
        translation: {
          id: "Universitas ini tenang.",
          en: "This university is quiet.",
        },
      },
      {
        segments: [
          seg("これ", "kore"),
          seg("は", "wa"),
          seg("簡単", "kantan", "かんたん", "vocab-n5-kantan"),
          seg("じゃありません。", "ja arimasen."),
        ],
        translation: {
          id: "Ini tidak mudah.",
          en: "This is not easy.",
        },
      },
    ],
  },
  {
    slug: "mashou",
    pattern: "〜ましょう",
    title: {
      id: "Ajakan Sopan: 〜ましょう",
      en: "Polite Invitation: 〜mashou",
    },
    explanation: {
      id: "Ganti akhiran 〜ます menjadi 〜ましょう untuk mengajak seseorang melakukan sesuatu bersama (berarti 'mari' atau 'ayo').",
      en: "Replace the verb ending 〜ます with 〜ましょう to politely invite someone to do something together ('let's').",
    },
    notes: {
      id: "Tambahkan か menjadi 〜ましょうか bila ingin menawarkan bantuan atau menanyakan pendapat lawan bicara ('bagaimana kalau kita...?').",
      en: "Add か to form 〜ましょうか when offering help or checking with the listener ('shall we...?').",
    },
    examples: [
      {
        segments: [
          seg("少し", "sukoshi", "すこし", "vocab-n5-sukoshi"),
          seg("日本語", "nihongo", "にほんご", "vocab-n5-nihongo"),
          seg("を", "o"),
          seg("勉強しましょう。", "benkyou shimashou.", "べんきょうしましょう", "vocab-n5-benkyou-suru"),
        ],
        translation: {
          id: "Mari belajar bahasa Jepang sebentar.",
          en: "Let's study Japanese for a bit.",
        },
      },
      {
        segments: [
          seg("明日", "ashita", "あした", "vocab-n5-ashita"),
          seg("、", ","),
          seg("先生", "sensei", "せんせい", "vocab-n5-sensei"),
          seg("に", "ni"),
          seg("会いましょう。", "aimashou.", "あいましょう", "vocab-n5-au"),
        ],
        translation: {
          id: "Mari bertemu guru besok.",
          en: "Let's meet the teacher tomorrow.",
        },
      },
    ],
  },
];

export const GRAMMAR_N5: GrammarEntry[] = [
  ...GRAMMAR_N5_RAW.map((item) => ({
    id: `grammar-n5-${item.slug}`,
    pattern: item.pattern,
    title: item.title,
    explanation: item.explanation,
    notes: item.notes,
    examples: item.examples.map((example) => ({
      segments: [...example.segments],
      translation: example.translation,
    })),
    jlptLevel: "N5" as const,
    tier: "free" as const,
    sourceType: "original" as const,
  })),
  ...GRAMMAR_N5_BATCH2,
  ...GRAMMAR_N5_BATCH3,
].map((entry) => {
  const enrichment =
    GRAMMAR_N5_S5_ENRICHMENT[entry.id] ??
    GRAMMAR_N5_S4_ENRICHMENT[entry.id] ??
    GRAMMAR_N5_S3_ENRICHMENT[entry.id] ??
    GRAMMAR_N5_S2_ENRICHMENT[entry.id] ??
    GRAMMAR_N5_S1_ENRICHMENT[entry.id];
  if (!enrichment) return entry;
  return {
    ...entry,
    ...enrichment,
  };
});

export function getGrammarSlug(entry: GrammarEntry): string {
  return entry.id.replace(/^grammar-n5-/, "");
}

export function getGrammarBySlug(slug: string): GrammarEntry | undefined {
  return GRAMMAR_N5.find((entry) => getGrammarSlug(entry) === slug);
}
