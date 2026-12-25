import type { KanjiEntry } from "@/lib/content/schema";
import { IMPORTED_KANJI_N4_S1 } from "./kanji-n4-s1-imported";

export interface KanjiOverlayEntry {
  meaning?: KanjiEntry["meaning"];
  examples?: KanjiEntry["examples"];
  translationStatus?: KanjiEntry["translationStatus"];
  tier?: KanjiEntry["tier"];
  pitchAccent?: KanjiEntry["pitchAccent"];
}

export type KanjiOverlayMap = Readonly<Record<string, KanjiOverlayEntry>>;

/**
 * Merges curated Indonesian/English kanji glosses and unit-anchored examples
 * onto imported KANJIDIC2 entries without mutating source provenance.
 */
export function applyKanjiOverlay(
  entries: readonly KanjiEntry[],
  overlayMap: KanjiOverlayMap,
): KanjiEntry[] {
  return entries.map((entry) => {
    const override = overlayMap[entry.id];
    if (!override) {
      return entry;
    }

    return {
      ...entry,
      ...(override.meaning !== undefined ? { meaning: override.meaning } : {}),
      ...(override.examples !== undefined ? { examples: override.examples } : {}),
      ...(override.translationStatus !== undefined
        ? { translationStatus: override.translationStatus }
        : {}),
      ...(override.tier !== undefined ? { tier: override.tier } : {}),
      ...(override.pitchAccent !== undefined
        ? { pitchAccent: override.pitchAccent }
        : {}),
      // Preserve immutable KANJIDIC2 identity and attribution metadata.
      id: entry.id,
      char: entry.char,
      onyomi: [...entry.onyomi],
      kunyomi: [...entry.kunyomi],
      strokeCount: entry.strokeCount,
      strokeOrderRefIds: [...entry.strokeOrderRefIds],
      jlptLevel: entry.jlptLevel,
      sourceType: entry.sourceType,
      ...(entry.provenance ? { provenance: { ...entry.provenance } } : {}),
    };
  });
}

/**
 * Curated bilingual overlay for JLPT N4 Stage 1 kanji (u01: 7, u02: 8, u03: 7, u04: 8 — total 30).
 */
export const KANJI_N4_S1_OVERLAY: KanjiOverlayMap = {
  // ── n4-s1-u01-potential-form (7 Kanji: 直 客 員 案 経 験 探) ───────────────
  "kanji-n4-naosu": {
    meaning: {
      id: "memperbaiki, langsung, lurus",
      en: "fix, correct, straight",
    },
    examples: [
      {
        word: "直す",
        reading: "なおす",
        romaji: "naosu",
        meaning: { id: "memperbaiki, membetulkan", en: "to fix, to correct" },
        refId: "vocab-n4-naosu",
      },
      {
        word: "直る",
        reading: "なおる",
        romaji: "naoru",
        meaning: { id: "menjadi baik/sembuh", en: "to be fixed, to recover" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-kyaku": {
    meaning: {
      id: "tamu, pelanggan",
      en: "guest, customer, visitor",
    },
    examples: [
      {
        word: "接客",
        reading: "せっきゃく",
        romaji: "sekkyaku",
        meaning: { id: "pelayanan pelanggan", en: "customer service" },
        refId: "vocab-n4-sekkyaku",
      },
      {
        word: "お客さん",
        reading: "おきゃくさん",
        romaji: "okyakusan",
        meaning: { id: "pelanggan, tamu", en: "customer, guest" },
        refId: "vocab-n4-okyakusan",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-in": {
    meaning: {
      id: "anggota, staf, pegawai",
      en: "member, staff, clerk",
    },
    examples: [
      {
        word: "店員",
        reading: "てんいん",
        romaji: "tenin",
        meaning: { id: "staf toko, pegawai toko", en: "store clerk, shop staff" },
        refId: "vocab-n4-tenin",
      },
      {
        word: "会員",
        reading: "かいいん",
        romaji: "kaiin",
        meaning: { id: "anggota (klub/member)", en: "member" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-an": {
    meaning: {
      id: "panduan, usulan, rencana",
      en: "guide, plan, suggestion",
    },
    examples: [
      {
        word: "案内する",
        reading: "あんないする",
        romaji: "annai-suru",
        meaning: { id: "memandu, mengarahkan tamu", en: "to guide, to show around" },
        refId: "vocab-n4-annai-suru",
      },
      {
        word: "案内",
        reading: "あんない",
        romaji: "annai",
        meaning: { id: "panduan, petunjuk arah", en: "guidance, information" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-kei": {
    meaning: {
      id: "melewati, pengalaman",
      en: "pass through, experience",
    },
    examples: [
      {
        word: "経験",
        reading: "けいけん",
        romaji: "keiken",
        meaning: { id: "pengalaman", en: "experience" },
        refId: "vocab-n4-keiken",
      },
      {
        word: "経済",
        reading: "けいざい",
        romaji: "keizai",
        meaning: { id: "ekonomi", en: "economy" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-ken": {
    meaning: {
      id: "menguji, membuktikan, pengalaman",
      en: "test, verify, experience",
    },
    examples: [
      {
        word: "経験",
        reading: "けいけん",
        romaji: "keiken",
        meaning: { id: "pengalaman", en: "experience" },
        refId: "vocab-n4-keiken",
      },
      {
        word: "試験",
        reading: "しけん",
        romaji: "shiken",
        meaning: { id: "ujian", en: "exam, test" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-sagasu": {
    meaning: {
      id: "mencari, menelusuri",
      en: "search, look for",
    },
    examples: [
      {
        word: "探す",
        reading: "さがす",
        romaji: "sagasu",
        meaning: { id: "mencari", en: "to search for, to look for" },
        refId: "vocab-n4-sagasu",
      },
      {
        word: "探検",
        reading: "たんけん",
        romaji: "tanken",
        meaning: { id: "penjelajahan, eksplorasi", en: "exploration" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },

  // ── n4-s1-u02-transitive-intransitive (8 Kanji: 開 閉 消 終 止 並 壊 落) ──
  "kanji-n4-hiraku": {
    meaning: {
      id: "membuka, terbuka",
      en: "open, unfold, unseal",
    },
    examples: [
      {
        word: "開く",
        reading: "あく",
        romaji: "aku",
        meaning: { id: "terbuka (intransitif)", en: "to open (intransitive)" },
        refId: "vocab-n4-aku",
      },
      {
        word: "開ける",
        reading: "あける",
        romaji: "akeru",
        meaning: { id: "membuka (transitif)", en: "to open (transitive)" },
        refId: "vocab-n5-akeru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-shimaru": {
    meaning: {
      id: "menutup, tertutup",
      en: "closed, shut",
    },
    examples: [
      {
        word: "閉まる",
        reading: "しまる",
        romaji: "shimaru",
        meaning: { id: "tertutup (intransitif)", en: "to close (intransitive)" },
        refId: "vocab-n4-shimaru",
      },
      {
        word: "閉める",
        reading: "しめる",
        romaji: "shimeru",
        meaning: { id: "menutup (transitif)", en: "to close (transitive)" },
        refId: "vocab-n5-shimeru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-kieru": {
    meaning: {
      id: "padam, mati, menghapus",
      en: "extinguish, turn off, vanish",
    },
    examples: [
      {
        word: "消える",
        reading: "きえる",
        romaji: "kieru",
        meaning: { id: "padam, hilang (intransitif)", en: "to go out, to disappear" },
        refId: "vocab-n4-kieru",
      },
      {
        word: "消す",
        reading: "けす",
        romaji: "kesu",
        meaning: { id: "mematikan, menghapus (transitif)", en: "to turn off, to erase" },
        refId: "vocab-n5-kesu",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-oeru": {
    meaning: {
      id: "selesai, mengakhiri",
      en: "end, finish",
    },
    examples: [
      {
        word: "終える",
        reading: "おえる",
        romaji: "oeru",
        meaning: { id: "menyelesaikan (transitif)", en: "to finish (transitive)" },
        refId: "vocab-n4-oeru",
      },
      {
        word: "終わる",
        reading: "おわる",
        romaji: "owaru",
        meaning: { id: "selesai (intransitif)", en: "to end (intransitive)" },
        refId: "vocab-n5-owaru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-tomeru": {
    meaning: {
      id: "berhenti, menghentikan",
      en: "stop, halt",
    },
    examples: [
      {
        word: "止める",
        reading: "とめる",
        romaji: "tomeru",
        meaning: { id: "menghentikan, mematikan, memarkir", en: "to stop (transitive), to turn off, to park" },
        refId: "vocab-n4-tomeru",
      },
      {
        word: "止まる",
        reading: "とまる",
        romaji: "tomaru",
        meaning: { id: "berhenti (intransitif)", en: "to stop (intransitive)" },
        refId: "vocab-n5-tomaru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-narabu": {
    meaning: {
      id: "berbaris, menyusun berjajar",
      en: "row, line up, arrange",
    },
    examples: [
      {
        word: "並べる",
        reading: "ならべる",
        romaji: "naraberu",
        meaning: { id: "menyusun, menata berjajar (transitif)", en: "to line up (transitive)" },
        refId: "vocab-n4-naraberu",
      },
      {
        word: "並ぶ",
        reading: "ならぶ",
        romaji: "narabu",
        meaning: { id: "berjajar, mengantre (intransitif)", en: "to stand in a line (intransitive)" },
        refId: "vocab-n4-narabu",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-kowasu": {
    meaning: {
      id: "merusak, rusak",
      en: "break, destroy, damage",
    },
    examples: [
      {
        word: "壊す",
        reading: "こわす",
        romaji: "kowasu",
        meaning: { id: "merusak (transitif)", en: "to break (transitive)" },
        refId: "vocab-n4-kowasu",
      },
      {
        word: "壊れる",
        reading: "こわれる",
        romaji: "kowareru",
        meaning: { id: "rusak (intransitif)", en: "to be broken (intransitive)" },
        refId: "vocab-n4-kowareru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-ochiru": {
    meaning: {
      id: "jatuh, menjatuhkan",
      en: "fall, drop, come down",
    },
    examples: [
      {
        word: "落とす",
        reading: "おとす",
        romaji: "otosu",
        meaning: { id: "menjatuhkan, menghilangkan (transitif)", en: "to drop, to lose (transitive)" },
        refId: "vocab-n4-otosu",
      },
      {
        word: "落ちる",
        reading: "おちる",
        romaji: "ochiru",
        meaning: { id: "jatuh (intransitif)", en: "to fall, to drop (intransitive)" },
        refId: "vocab-n4-ochiru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },

  // ── n4-s1-u03-prep-and-habits (7 Kanji: 習 確 連 運 動 続 慣) ─────────────
  "kanji-n4-shuu": {
    meaning: {
      id: "belajar, berlatih, kebiasaan",
      en: "learn, study, habit",
    },
    examples: [
      {
        word: "習慣",
        reading: "しゅうかん",
        romaji: "shuukan",
        meaning: { id: "kebiasaan", en: "habit, custom" },
        refId: "vocab-n4-shuukan",
      },
      {
        word: "復習する",
        reading: "ふくしゅうする",
        romaji: "fukushuu-suru",
        meaning: { id: "mengulas pelajaran", en: "to review learned material" },
        refId: "vocab-n4-fukushuu-suru",
      },
      {
        word: "予習する",
        reading: "よしゅうする",
        romaji: "yoshuu-suru",
        meaning: { id: "mempersiapkan pelajaran", en: "to prepare for a lesson" },
        refId: "vocab-n4-yoshuu-suru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-tashika": {
    meaning: {
      id: "pasti, memastikan, meyakinkan",
      en: "certain, confirm, assure",
    },
    examples: [
      {
        word: "確認する",
        reading: "かくにんする",
        romaji: "kakunin-suru",
        meaning: { id: "memastikan, mengonfirmasi", en: "to confirm, to verify" },
        refId: "vocab-n4-kakunin-suru",
      },
      {
        word: "確か",
        reading: "たしか",
        romaji: "tashika",
        meaning: { id: "pasti, seingat saya", en: "sure, certain" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-ren": {
    meaning: {
      id: "menghubungi, merangkai, berturut-turut",
      en: "contact, connect, take along",
    },
    examples: [
      {
        word: "連絡する",
        reading: "れんらくする",
        romaji: "renraku-suru",
        meaning: { id: "menghubungi", en: "to contact" },
        refId: "vocab-n4-renraku-suru",
      },
      {
        word: "連休",
        reading: "れんきゅう",
        romaji: "renkyuu",
        meaning: { id: "libur berturut-turut", en: "consecutive holidays" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-un": {
    meaning: {
      id: "mengangkut, bergerak, keberuntungan",
      en: "carry, move, luck",
    },
    examples: [
      {
        word: "運動する",
        reading: "うんどうする",
        romaji: "undou-suru",
        meaning: { id: "berolahraga", en: "to exercise" },
        refId: "vocab-n4-undou-suru",
      },
      {
        word: "運ぶ",
        reading: "はこぶ",
        romaji: "hakobu",
        meaning: { id: "mengangkut, membawa", en: "to carry, to transport" },
        refId: "vocab-n4-hakobu",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-dou": {
    meaning: {
      id: "bergerak, gerakan, aktivitas",
      en: "move, motion, activity",
    },
    examples: [
      {
        word: "運動する",
        reading: "うんどうする",
        romaji: "undou-suru",
        meaning: { id: "berolahraga", en: "to exercise" },
        refId: "vocab-n4-undou-suru",
      },
      {
        word: "動く",
        reading: "うごく",
        romaji: "ugoku",
        meaning: { id: "bergerak", en: "to move (intransitive)" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-tsuzuku": {
    meaning: {
      id: "berlanjut, meneruskan, terus-menerus",
      en: "continue, follow, series",
    },
    examples: [
      {
        word: "続ける",
        reading: "つづける",
        romaji: "tsuzukeru",
        meaning: { id: "melanjutkan (transitif)", en: "to continue (transitive)" },
        refId: "vocab-n4-tsuzukeru",
      },
      {
        word: "続く",
        reading: "つづく",
        romaji: "tsuzuku",
        meaning: { id: "berlanjut (intransitif)", en: "to continue (intransitive)" },
        refId: "vocab-n4-tsuzuku",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-nareru": {
    meaning: {
      id: "terbiasa, kebiasaan",
      en: "accustomed, get used to, habit",
    },
    examples: [
      {
        word: "慣れる",
        reading: "なれる",
        romaji: "nareru",
        meaning: { id: "terbiasa", en: "to get used to" },
        refId: "vocab-n4-nareru",
      },
      {
        word: "習慣",
        reading: "しゅうかん",
        romaji: "shuukan",
        meaning: { id: "kebiasaan", en: "habit, custom" },
        refId: "vocab-n4-shuukan",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },

  // ── n4-s1-u04-plans-volitional (8 Kanji: 予 定 決 変 相 談 参 会) ──────────
  "kanji-n4-yo": {
    meaning: {
      id: "sebelumnya, jadwal, perkiraan",
      en: "beforehand, previous, schedule",
    },
    examples: [
      {
        word: "予定",
        reading: "よてい",
        romaji: "yotei",
        meaning: { id: "jadwal, rencana pasti", en: "schedule, plan" },
        refId: "vocab-n4-yotei",
      },
      {
        word: "予習する",
        reading: "よしゅうする",
        romaji: "yoshuu-suru",
        meaning: { id: "mempersiapkan pelajaran", en: "to prepare for a lesson" },
        refId: "vocab-n4-yoshuu-suru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-tei": {
    meaning: {
      id: "tetap, menetapkan, pasti",
      en: "determine, fix, establish",
    },
    examples: [
      {
        word: "予定",
        reading: "よてい",
        romaji: "yotei",
        meaning: { id: "jadwal, rencana pasti", en: "schedule, plan" },
        refId: "vocab-n4-yotei",
      },
      {
        word: "決定",
        reading: "けってい",
        romaji: "kettei",
        meaning: { id: "keputusan, penetapan", en: "decision, determination" },
        refId: "vocab-n4-kettei",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-kimeru": {
    meaning: {
      id: "memutuskan, menetapkan",
      en: "decide, determine, fix",
    },
    examples: [
      {
        word: "決める",
        reading: "きめる",
        romaji: "kimeru",
        meaning: { id: "memutuskan (transitif)", en: "to decide (transitive)" },
        refId: "vocab-n4-kimeru",
      },
      {
        word: "決まる",
        reading: "きまる",
        romaji: "kimaru",
        meaning: { id: "diputuskan (intransitif)", en: "to be decided (intransitive)" },
        refId: "vocab-n4-kimaru",
      },
      {
        word: "決定",
        reading: "けってい",
        romaji: "kettei",
        meaning: { id: "keputusan", en: "decision" },
        refId: "vocab-n4-kettei",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-hen": {
    meaning: {
      id: "berubah, mengubah, aneh",
      en: "change, alter, unusual",
    },
    examples: [
      {
        word: "変える",
        reading: "かえる",
        romaji: "kaeru",
        meaning: { id: "mengubah (transitif)", en: "to change (transitive)" },
        refId: "vocab-n4-kaeru-change",
      },
      {
        word: "変わる",
        reading: "かわる",
        romaji: "kawaru",
        meaning: { id: "berubah (intransitif)", en: "to change (intransitive)" },
        refId: "vocab-n4-kawaru",
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-sou": {
    meaning: {
      id: "saling, bersama, berdiskusi",
      en: "mutual, together, inter-",
    },
    examples: [
      {
        word: "相談する",
        reading: "そうだんする",
        romaji: "soudan-suru",
        meaning: { id: "berkonsultasi, berdiskusi", en: "to consult, to discuss" },
        refId: "vocab-n4-soudan-suru",
      },
      {
        word: "相手",
        reading: "あいて",
        romaji: "aite",
        meaning: { id: "lawan bicara, rekan", en: "partner, other party" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-dan": {
    meaning: {
      id: "berbincang, diskusi, pembicaraan",
      en: "discuss, talk, conversation",
    },
    examples: [
      {
        word: "相談する",
        reading: "そうだんする",
        romaji: "soudan-suru",
        meaning: { id: "berkonsultasi, berdiskusi", en: "to consult, to discuss" },
        refId: "vocab-n4-soudan-suru",
      },
      {
        word: "冗談",
        reading: "じょうだん",
        romaji: "joudan",
        meaning: { id: "candaan, gurauan", en: "joke" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-san-join": {
    meaning: {
      id: "ikut serta, hadir, berpartisipasi",
      en: "participate, attend, join",
    },
    examples: [
      {
        word: "参加する",
        reading: "さんかする",
        romaji: "sanka-suru",
        meaning: { id: "ikut serta, berpartisipasi", en: "to participate, to join" },
        refId: "vocab-n4-sanka-suru",
      },
      {
        word: "参考",
        reading: "さんこう",
        romaji: "sankou",
        meaning: { id: "referensi, acuan", en: "reference" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "kanji-n4-kai-meet": {
    meaning: {
      id: "bertemu, rapat, perkumpulan",
      en: "meet, meeting, gathering",
    },
    examples: [
      {
        word: "会議",
        reading: "かいぎ",
        romaji: "kaigi",
        meaning: { id: "rapat, pertemuan", en: "meeting, conference" },
        refId: "vocab-n4-kaigi",
      },
      {
        word: "会話",
        reading: "かいわ",
        romaji: "kaiwa",
        meaning: { id: "percakapan", en: "conversation" },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
};

export const KANJI_N4_S1_U01_IDS = [
  "kanji-n4-naosu",
  "kanji-n4-kyaku",
  "kanji-n4-in",
  "kanji-n4-an",
  "kanji-n4-kei",
  "kanji-n4-ken",
  "kanji-n4-sagasu",
] as const;

export const KANJI_N4_S1_U01: readonly KanjiEntry[] = applyKanjiOverlay(
  IMPORTED_KANJI_N4_S1.filter((entry) =>
    (KANJI_N4_S1_U01_IDS as readonly string[]).includes(entry.id),
  ),
  KANJI_N4_S1_OVERLAY,
);

export const KANJI_N4_S1_U02_IDS = [
  "kanji-n4-hiraku",
  "kanji-n4-shimaru",
  "kanji-n4-kieru",
  "kanji-n4-oeru",
  "kanji-n4-tomeru",
  "kanji-n4-narabu",
  "kanji-n4-kowasu",
  "kanji-n4-ochiru",
] as const;

export const KANJI_N4_S1_U02: readonly KanjiEntry[] = applyKanjiOverlay(
  IMPORTED_KANJI_N4_S1.filter((entry) =>
    (KANJI_N4_S1_U02_IDS as readonly string[]).includes(entry.id),
  ),
  KANJI_N4_S1_OVERLAY,
);

export const KANJI_N4_S1_U03_IDS = [
  "kanji-n4-shuu",
  "kanji-n4-tashika",
  "kanji-n4-ren",
  "kanji-n4-un",
  "kanji-n4-dou",
  "kanji-n4-tsuzuku",
  "kanji-n4-nareru",
] as const;

export const KANJI_N4_S1_U03: readonly KanjiEntry[] = applyKanjiOverlay(
  IMPORTED_KANJI_N4_S1.filter((entry) =>
    (KANJI_N4_S1_U03_IDS as readonly string[]).includes(entry.id),
  ),
  KANJI_N4_S1_OVERLAY,
);

export const KANJI_N4_S1_U04_IDS = [
  "kanji-n4-yo",
  "kanji-n4-tei",
  "kanji-n4-kimeru",
  "kanji-n4-hen",
  "kanji-n4-sou",
  "kanji-n4-dan",
  "kanji-n4-san-join",
  "kanji-n4-kai-meet",
] as const;

export const KANJI_N4_S1_U04: readonly KanjiEntry[] = applyKanjiOverlay(
  IMPORTED_KANJI_N4_S1.filter((entry) =>
    (KANJI_N4_S1_U04_IDS as readonly string[]).includes(entry.id),
  ),
  KANJI_N4_S1_OVERLAY,
);

export const KANJI_N4_S1_ALL: readonly KanjiEntry[] = [
  ...KANJI_N4_S1_U01,
  ...KANJI_N4_S1_U02,
  ...KANJI_N4_S1_U03,
  ...KANJI_N4_S1_U04,
];
