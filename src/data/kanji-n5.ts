import type { KanjiEntry } from "@/lib/content/schema";
import { IMPORTED_KANJI_N5 } from "./kanji-n5-imported";
import { strokeOrderRefIdForChar } from "./stroke-order-refs";

interface RawKanjiItem {
  slug: string;
  char: string;
  onyomi: readonly string[];
  kunyomi: readonly string[];
  meaning: { id: string; en: string };
  strokeCount: number;
  examples: readonly {
    word: string;
    reading: string;
    romaji: string;
    meaning: { id: string; en: string };
    refId?: string;
  }[];
}

const KANJI_N5_RAW: readonly RawKanjiItem[] = [
  {
    slug: "nichi",
    char: "日",
    onyomi: ["ニチ", "ジツ"],
    kunyomi: ["ひ", "-び", "-か"],
    meaning: { id: "hari, matahari", en: "day, sun" },
    strokeCount: 4,
    examples: [
      { word: "日本", reading: "にほん", romaji: "nihon", meaning: { id: "Jepang", en: "Japan" }, refId: "vocab-n5-nihon" },
      { word: "毎日", reading: "まいにち", romaji: "mainichi", meaning: { id: "setiap hari", en: "every day" }, refId: "vocab-n5-mainichi" },
    ],
  },
  {
    slug: "getsu",
    char: "月",
    onyomi: ["ゲツ", "ガツ"],
    kunyomi: ["つき"],
    meaning: { id: "bulan", en: "month, moon" },
    strokeCount: 4,
    examples: [
      { word: "月曜日", reading: "げつようび", romaji: "getsuyoubi", meaning: { id: "hari Senin", en: "Monday" }, refId: "vocab-n5-getsuyoubi" },
      { word: "一月", reading: "いちがつ", romaji: "ichigatsu", meaning: { id: "Januari", en: "January" } },
    ],
  },
  {
    slug: "ka",
    char: "火",
    onyomi: ["カ"],
    kunyomi: ["ひ", "-び"],
    meaning: { id: "api", en: "fire" },
    strokeCount: 4,
    examples: [
      { word: "火曜日", reading: "かようび", romaji: "kayoubi", meaning: { id: "hari Selasa", en: "Tuesday" }, refId: "vocab-n5-kayoubi" },
      { word: "火事", reading: "かじ", romaji: "kaji", meaning: { id: "kebakaran", en: "fire (incident)" } },
    ],
  },
  {
    slug: "sui",
    char: "水",
    onyomi: ["スイ"],
    kunyomi: ["みず"],
    meaning: { id: "air", en: "water" },
    strokeCount: 4,
    examples: [
      { word: "水", reading: "みず", romaji: "mizu", meaning: { id: "air", en: "water" }, refId: "vocab-n5-mizu" },
      { word: "水曜日", reading: "すいようび", romaji: "suiyoubi", meaning: { id: "hari Rabu", en: "Wednesday" }, refId: "vocab-n5-suiyoubi" },
    ],
  },
  {
    slug: "moku",
    char: "木",
    onyomi: ["ボク", "モク"],
    kunyomi: ["き", "こ-"],
    meaning: { id: "pohon, kayu", en: "tree, wood" },
    strokeCount: 4,
    examples: [
      { word: "木曜日", reading: "もくようび", romaji: "mokuyoubi", meaning: { id: "hari Kamis", en: "Thursday" }, refId: "vocab-n5-mokuyoubi" },
      { word: "木", reading: "き", romaji: "ki", meaning: { id: "pohon", en: "tree" } },
    ],
  },
  {
    slug: "kin",
    char: "金",
    onyomi: ["キン", "コン"],
    kunyomi: ["かね", "かな-"],
    meaning: { id: "emas, uang", en: "gold, money" },
    strokeCount: 8,
    examples: [
      { word: "お金", reading: "おかね", romaji: "okane", meaning: { id: "uang", en: "money" }, refId: "vocab-n5-okane" },
      { word: "金曜日", reading: "きんようび", romaji: "kinyoubi", meaning: { id: "hari Jumat", en: "Friday" }, refId: "vocab-n5-kinyoubi" },
    ],
  },
  {
    slug: "do",
    char: "土",
    onyomi: ["ド", "ト"],
    kunyomi: ["つち"],
    meaning: { id: "tanah", en: "earth, soil" },
    strokeCount: 3,
    examples: [
      { word: "土曜日", reading: "どようび", romaji: "doyoubi", meaning: { id: "hari Sabtu", en: "Saturday" }, refId: "vocab-n5-doyoubi" },
      { word: "土", reading: "つち", romaji: "tsuchi", meaning: { id: "tanah", en: "soil" } },
    ],
  },
  {
    slug: "hito",
    char: "人",
    onyomi: ["ジン", "ニン"],
    kunyomi: ["ひと"],
    meaning: { id: "orang", en: "person, people" },
    strokeCount: 2,
    examples: [
      { word: "人", reading: "ひと", romaji: "hito", meaning: { id: "orang", en: "person" }, refId: "vocab-n5-hito" },
      { word: "日本人", reading: "にほんじん", romaji: "nihonjin", meaning: { id: "orang Jepang", en: "Japanese person" } },
    ],
  },
  {
    slug: "hon",
    char: "本",
    onyomi: ["ホン"],
    kunyomi: ["もと"],
    meaning: { id: "buku, asal", en: "book, origin" },
    strokeCount: 5,
    examples: [
      { word: "本", reading: "ほん", romaji: "hon", meaning: { id: "buku", en: "book" }, refId: "vocab-n5-hon" },
      { word: "日本", reading: "にほん", romaji: "nihon", meaning: { id: "Jepang", en: "Japan" }, refId: "vocab-n5-nihon" },
    ],
  },
  {
    slug: "go",
    char: "語",
    onyomi: ["ゴ"],
    kunyomi: ["かた-る", "かた-らう"],
    meaning: { id: "bahasa, kata", en: "language, word" },
    strokeCount: 14,
    examples: [
      { word: "日本語", reading: "にほんご", romaji: "nihongo", meaning: { id: "bahasa Jepang", en: "Japanese language" }, refId: "vocab-n5-nihongo" },
      { word: "英語", reading: "えいご", romaji: "eigo", meaning: { id: "bahasa Inggris", en: "English language" } },
    ],
  },
  {
    slug: "gaku",
    char: "学",
    onyomi: ["ガク"],
    kunyomi: ["まな-ぶ"],
    meaning: { id: "belajar, ilmu", en: "study, learning" },
    strokeCount: 8,
    examples: [
      { word: "学生", reading: "がくせい", romaji: "gakusei", meaning: { id: "pelajar, mahasiswa", en: "student" }, refId: "vocab-n5-gakusei" },
      { word: "学校", reading: "がっこう", romaji: "gakkou", meaning: { id: "sekolah", en: "school" }, refId: "vocab-n5-gakkou" },
    ],
  },
  {
    slug: "sei",
    char: "生",
    onyomi: ["セイ", "ショウ"],
    kunyomi: ["い-きる", "う-まれる", "なま"],
    meaning: { id: "hidup, lahir", en: "life, birth" },
    strokeCount: 5,
    examples: [
      { word: "先生", reading: "せんせい", romaji: "sensei", meaning: { id: "guru, pengajar", en: "teacher" }, refId: "vocab-n5-sensei" },
      { word: "学生", reading: "がくせい", romaji: "gakusei", meaning: { id: "pelajar, mahasiswa", en: "student" }, refId: "vocab-n5-gakusei" },
    ],
  },
  {
    slug: "sen",
    char: "先",
    onyomi: ["セン"],
    kunyomi: ["さき"],
    meaning: { id: "sebelumnya, duluan", en: "ahead, previous" },
    strokeCount: 6,
    examples: [
      { word: "先生", reading: "せんせい", romaji: "sensei", meaning: { id: "guru, pengajar", en: "teacher" }, refId: "vocab-n5-sensei" },
      { word: "先週", reading: "せんしゅう", romaji: "senshuu", meaning: { id: "minggu lalu", en: "last week" } },
    ],
  },
  {
    slug: "dai",
    char: "大",
    onyomi: ["ダイ", "タイ"],
    kunyomi: ["おお-", "おお-きい"],
    meaning: { id: "besar", en: "big, large" },
    strokeCount: 3,
    examples: [
      { word: "大きい", reading: "おおきい", romaji: "ookii", meaning: { id: "besar", en: "big" }, refId: "vocab-n5-ookii" },
      { word: "大学", reading: "だいがく", romaji: "daigaku", meaning: { id: "universitas", en: "university" }, refId: "vocab-n5-daigaku" },
    ],
  },
  {
    slug: "shou",
    char: "小",
    onyomi: ["ショウ"],
    kunyomi: ["ちい-さい", "こ-", "お-"],
    meaning: { id: "kecil", en: "small, little" },
    strokeCount: 3,
    examples: [
      { word: "小さい", reading: "ちいさい", romaji: "chiisai", meaning: { id: "kecil", en: "small" }, refId: "vocab-n5-chiisai" },
      { word: "小学校", reading: "しょうがっこう", romaji: "shougakkou", meaning: { id: "sekolah dasar", en: "elementary school" } },
    ],
  },
  {
    slug: "iku",
    char: "行",
    onyomi: ["コウ", "ギョウ"],
    kunyomi: ["い-く", "ゆ-く", "おこな-う"],
    meaning: { id: "pergi, melakukan", en: "go, carry out" },
    strokeCount: 6,
    examples: [
      { word: "行く", reading: "いく", romaji: "iku", meaning: { id: "pergi", en: "to go" }, refId: "vocab-n5-iku" },
      { word: "銀行", reading: "ぎんこう", romaji: "ginkou", meaning: { id: "bank", en: "bank" } },
    ],
  },
  {
    slug: "kuru",
    char: "来",
    onyomi: ["ライ"],
    kunyomi: ["く-る"],
    meaning: { id: "datang", en: "come" },
    strokeCount: 7,
    examples: [
      { word: "来る", reading: "くる", romaji: "kuru", meaning: { id: "datang", en: "to come" }, refId: "vocab-n5-kuru" },
      { word: "来週", reading: "らいしゅう", romaji: "raishuu", meaning: { id: "minggu depan", en: "next week" } },
    ],
  },
  {
    slug: "miru",
    char: "見",
    onyomi: ["ケン"],
    kunyomi: ["み-る", "み-える", "み-せる"],
    meaning: { id: "melihat", en: "see, look" },
    strokeCount: 7,
    examples: [
      { word: "見る", reading: "みる", romaji: "miru", meaning: { id: "melihat, menonton", en: "to see, to watch" }, refId: "vocab-n5-miru" },
      { word: "見学", reading: "けんがく", romaji: "kengaku", meaning: { id: "kunjungan belajar", en: "study visit" } },
    ],
  },
  {
    slug: "taberu",
    char: "食",
    onyomi: ["ショク"],
    kunyomi: ["た-べる", "く-う"],
    meaning: { id: "makan, makanan", en: "eat, food" },
    strokeCount: 9,
    examples: [
      { word: "食べる", reading: "たべる", romaji: "taberu", meaning: { id: "makan", en: "to eat" }, refId: "vocab-n5-taberu" },
      { word: "食べ物", reading: "たべもの", romaji: "tabemono", meaning: { id: "makanan", en: "food" }, refId: "vocab-n5-tabemono" },
    ],
  },
  {
    slug: "nomu",
    char: "飲",
    onyomi: ["イン"],
    kunyomi: ["の-む"],
    meaning: { id: "minum", en: "drink" },
    strokeCount: 12,
    examples: [
      { word: "飲む", reading: "のむ", romaji: "nomu", meaning: { id: "minum", en: "to drink" }, refId: "vocab-n5-nomu" },
      { word: "飲み物", reading: "のみもの", romaji: "nomimono", meaning: { id: "minuman", en: "beverage, drink" }, refId: "vocab-n5-nomimono" },
    ],
  },
];

export const KANJI_N5: readonly KanjiEntry[] = [
  ...KANJI_N5_RAW.map((item) => ({
    id: `kanji-n5-${item.slug}`,
    char: item.char,
    onyomi: [...item.onyomi],
    kunyomi: [...item.kunyomi],
    meaning: item.meaning,
    strokeCount: item.strokeCount,
    strokeOrderRefIds: [strokeOrderRefIdForChar(item.char)],
    examples: item.examples.map((ex) => ({
      word: ex.word,
      reading: ex.reading,
      romaji: ex.romaji,
      meaning: ex.meaning,
      ...(ex.refId ? { refId: ex.refId } : {}),
    })),
    jlptLevel: "N5" as const,
    tier: "free" as const,
    sourceType: "original" as const,
  })),
  ...IMPORTED_KANJI_N5,
];

export function getKanjiSlug(entry: KanjiEntry): string {
  return entry.id.replace(/^kanji-n5-/, "");
}

export function getKanjiBySlug(slug: string): KanjiEntry | undefined {
  return KANJI_N5.find((entry) => getKanjiSlug(entry) === slug);
}
