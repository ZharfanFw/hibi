import type { AudioSlot, TokenSegment } from "@/lib/content/schema";
import type { BilingualText } from "@/lib/i18n";

export interface ChoukaiSlotItem {
  id: string;
  title: BilingualText;
  context: BilingualText;
  jlptLevel: "N5";
  segments: TokenSegment[];
  audio: AudioSlot;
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
    sourceType: "original",
  },
];
