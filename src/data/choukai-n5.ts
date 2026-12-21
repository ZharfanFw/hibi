import type { AudioSlot, TokenSegment } from "@/lib/content/schema";
import type { BilingualText } from "@/lib/i18n";

export interface ChoukaiSlotItem {
  id: string;
  title: BilingualText;
  context: BilingualText;
  jlptLevel: "N5";
  segments: TokenSegment[];
  audio: AudioSlot;
  ttsScript?: { text: string; rate?: number };
  sourceType: "original";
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

export const CHOUKAI_SLOTS_N5: readonly ChoukaiSlotItem[] = [
  {
    id: "choukai-n5-greeting",
    title: {
      id: "Sapaan Pagi di Kelas",
      en: "Morning Greeting in Class",
    },
    context: {
      id: "Percakapan singkat antara pelajar dan guru saat masuk kelas.",
      en: "Short greeting between a student and a teacher entering the classroom.",
    },
    jlptLevel: "N5",
    segments: [
      seg("A: "),
      seg("先生", "sensei", "せんせい", "vocab-n5-sensei"),
      seg("、", ","),
      seg("おはよう", "ohayou", undefined, "vocab-n5-ohayou"),
      seg("ございます。", "gozaimasu."),
      seg("今日", "kyou", "きょう", "vocab-n5-kyou"),
      seg("は", "wa"),
      seg("少し", "sukoshi", "すこし", "vocab-n5-sukoshi"),
      seg("寒い", "samui", "さむい", "vocab-n5-samui"),
      seg("ですね。", "desu ne."),
    ],
    audio: {
      durationSec: 12,
      transcript: {
        id: "Guru, selamat pagi. Hari ini agak dingin, ya. — Oh, selamat pagi. Benar juga, ya!",
        en: "Teacher, good morning. It's a bit cold today, isn't it? — Oh, good morning. It really is!",
      },
    },
    sourceType: "original",
  },
  {
    id: "choukai-n5-cafe-order",
    title: {
      id: "Memilih Minuman & Makanan",
      en: "Choosing Drinks & Food",
    },
    context: {
      id: "Dialog sederhana saat memesan satu minuman di kantin kampus.",
      en: "Simple dialogue ordering a drink at the campus cafeteria.",
    },
    jlptLevel: "N5",
    segments: [
      seg("A: "),
      seg("すみません、", "sumimasen,"),
      seg("冷たい", "tsumetai", "つめたい"),
      seg("水", "mizu", "みず", "vocab-n5-mizu"),
      seg("を", "o"),
      seg("一つ", "hitotsu", "ひとつ", "vocab-n5-hitotsu"),
      seg("ください。", "kudasai."),
      seg("ありがとう", "arigatou", undefined, "vocab-n5-arigatou"),
      seg("ございます。", "gozaimasu."),
    ],
    audio: {
      durationSec: 15,
      transcript: {
        id: "Permisi, minta satu air dingin. Terima kasih banyak.",
        en: "Excuse me, one cold water please. Thank you very much.",
      },
    },
    ttsScript: {
      text: "すみません、つめたいみずをひとつください。ありがとうございます。",
      rate: 0.9,
    },
    sourceType: "original",
  },
  {
    id: "choukai-n5-directions",
    title: {
      id: "Menanyakan Arah ke Stasiun",
      en: "Asking Directions to the Station",
    },
    context: {
      id: "Pejalan kaki menanyakan arah jalan menuju stasiun terdekat.",
      en: "A pedestrian asking how to get to the nearest station.",
    },
    jlptLevel: "N5",
    segments: [
      seg("A: "),
      seg("すみません、", "sumimasen,"),
      seg("駅", "eki", "えき"),
      seg("は", "wa"),
      seg("どこですか。", "doko desu ka."),
      seg(" B: "),
      seg("まっすぐ", "massugu"),
      seg("行って、", "itte,"),
      seg("右", "migi", "みぎ"),
      seg("へ", "e"),
      seg("曲がってください。", "magatte kudasai.", "まがってください"),
    ],
    audio: {
      durationSec: 14,
      transcript: {
        id: "A: Permisi, di mana stasiunnya? B: Jalan lurus, lalu belok ke kanan.",
        en: "A: Excuse me, where is the station? B: Go straight, then turn right.",
      },
    },
    ttsScript: {
      text: "すみません、えきはどこですか。まっすぐいって、みぎへまがってください。",
      rate: 0.9,
    },
    sourceType: "original",
  },
  {
    id: "choukai-n5-schedule",
    title: {
      id: "Mencocokkan Jadwal Pertemuan",
      en: "Confirming a Meeting Schedule",
    },
    context: {
      id: "Dua teman mengatur jam dan hari bertemu akhir pekan.",
      en: "Two friends confirming the day and time to meet this weekend.",
    },
    jlptLevel: "N5",
    segments: [
      seg("A: "),
      seg("土曜日", "doyoubi", "どようび"),
      seg("の", "no"),
      seg("午後", "gogo", "ごご"),
      seg("2時", "niji", "にじ"),
      seg("は", "wa"),
      seg("どうですか。", "dou desu ka."),
      seg(" B: "),
      seg("いいですよ。", "ii desu yo."),
      seg("じゃあ、", "jaa,"),
      seg("2時", "niji", "にじ"),
      seg("に", "ni"),
      seg("会いましょう。", "aimashou.", "あいましょう"),
    ],
    audio: {
      durationSec: 14,
      transcript: {
        id: "A: Bagaimana kalau Sabtu pukul 2 siang? B: Boleh. Kalau begitu ayo bertemu pukul 2.",
        en: "A: How about Saturday at 2 PM? B: Sounds good. Let's meet at 2 then.",
      },
    },
    ttsScript: {
      text: "どようびのごごにじはどうですか。いいですよ。じゃあ、にじにあいましょう。",
      rate: 0.9,
    },
    sourceType: "original",
  },
  {
    id: "choukai-n5-shopping",
    title: {
      id: "Membeli Barang di Toko",
      en: "Buying an Item at a Shop",
    },
    context: {
      id: "Pembeli menanyakan harga tas dan membelinya.",
      en: "A customer asking the price of a bag and purchasing it.",
    },
    jlptLevel: "N5",
    segments: [
      seg("A: "),
      seg("すみません、", "sumimasen,"),
      seg("この", "kono"),
      seg("かばんは", "kaban wa"),
      seg("いくらですか。", "ikura desu ka."),
      seg(" B: "),
      seg("三千円", "sanzen-en", "さんぜんえん"),
      seg("です。", "desu."),
      seg(" A: "),
      seg("じゃあ、", "jaa,"),
      seg("これを", "kore o"),
      seg("ください。", "kudasai."),
    ],
    audio: {
      durationSec: 14,
      transcript: {
        id: "A: Permisi, tas ini harganya berapa? B: 3.000 yen. A: Kalau begitu, saya ambil yang ini.",
        en: "A: Excuse me, how much is this bag? B: It's 3,000 yen. A: Then I'll take this one.",
      },
    },
    ttsScript: {
      text: "すみません、このかばんはいくらですか。さんぜんえんです。じゃあ、これをください。",
      rate: 0.9,
    },
    sourceType: "original",
  },
  {
    id: "choukai-n5-daily-request",
    title: {
      id: "Permintaan Harian di Kantor",
      en: "Daily Request at the Office",
    },
    context: {
      id: "Rekan kerja meminta tolong mengirim dokumen sebelum pukul 5.",
      en: "A coworker asking to send a document before 5 PM.",
    },
    jlptLevel: "N5",
    segments: [
      seg("A: "),
      seg("すみません、", "sumimasen,"),
      seg("5時", "goji", "ごじ"),
      seg("までに", "made ni"),
      seg("この", "kono"),
      seg("メールを", "meeru o"),
      seg("送って", "okutte", "おくって"),
      seg("ください。", "kudasai."),
      seg(" B: "),
      seg("はい、", "hai,"),
      seg("わかりました。", "wakarimashita."),
    ],
    audio: {
      durationSec: 13,
      transcript: {
        id: "A: Permisi, tolong kirim email ini paling lambat pukul 5. B: Baik, saya mengerti.",
        en: "A: Excuse me, please send this email by 5:00. B: Sure, understood.",
      },
    },
    ttsScript: {
      text: "すみません、ごじまでにこのメールをおくってください。はい、わかりました。",
      rate: 0.9,
    },
    sourceType: "original",
  },
];
