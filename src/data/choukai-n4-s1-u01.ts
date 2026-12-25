import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (
  surface: string,
  romaji?: string,
  reading?: string,
  preserveFurigana?: boolean,
): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
  ...(preserveFurigana ? { preserveFurigana: true } : {}),
});

/** Marks irregular/ateji readings so beyond-n5 preserves furigana. */
const sf = (surface: string, romaji: string, reading: string): TokenSegment =>
  s(surface, romaji, reading, true);

/**
 * JLPT N4 Stage 1 Unit 1 multi-voice choukai backed by MP3 synthesized via
 * scripts/generate-n4-s1-audio.py at N4 cadence (-3% base, 250–400 ms pauses).
 */
export const CHOUKAI_N4_S1_U01: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n4-s1-u01-baito-interview",
    title: {
      id: "Orientasi Baito Pertama Raka bersama Miki & Kenji",
      en: "Raka's First Baito Orientation with Miki & Kenji",
    },
    context: {
      id: "Dengarkan percakapan saat Miki mengecek hal-hal yang bisa dilakukan Raka pada hari pertama kerja paruh waktu di kafe, lalu Kenji mengatur pendampingan shift.",
      en: "Listen to Miki checking what Raka can handle on his first cafe shift, followed by Kenji arranging shift mentoring.",
    },
    jlptLevel: "N4",
    segments: [
      s("ミキ：ラカさん、", "Miki: Raka-san,"),
      sf("今日", "kyou", "きょう"),
      s("から", "kara"),
      s("よろしく", "yoroshiku"),
      s("お願いします。", "onegai shimasu.", "おねがいします"),
      s("まず、", "Mazu,"),
      s("できる", "dekiru"),
      s("ことを", "koto o"),
      s("確認", "kakunin", "かくにん"),
      s("しますね。\n", "shimasu ne.\n"),
      s("ラカ：はい。", "Raka: Hai."),
      s("英語", "Eigo", "えいご"),
      s("と", "to"),
      s("インドネシア語", "Indoneshiago", "いんどねしあご"),
      s("が", "ga"),
      s("話せますし、", "hanasemasu shi,", "はなせますし"),
      s("重たい", "omotai", "おもたい"),
      s("箱", "hako", "はこ"),
      s("も", "mo"),
      sf("一人", "hitori", "ひとり"),
      s("で", "de"),
      s("運べます。\n", "hakobemasu.\n", "はこべます"),
      s("ミキ：", "Miki:"),
      s("助かります。", "Tasukarimasu.", "たすかります"),
      s("レジ", "Reji", "れじ"),
      s("は", "wa"),
      s("どうですか。\n", "dou desu ka.\n"),
      s("ラカ：すみません、", "Raka: Sumimasen,"),
      s("カフェの", "kafe no"),
      s("経験", "keiken", "けいけん"),
      s("が", "ga"),
      s("ないので、", "nai node,"),
      s("まだ", "mada"),
      sf("一人", "hitori", "ひとり"),
      s("では", "de wa"),
      s("できません。\n", "dekimasen.\n"),
      s("ケンジ：", "Kenji:"),
      s("大丈夫", "Daijoubu", "だいじょうぶ"),
      s("ですよ。", "desu yo."),
      s("金曜", "Kinyou", "きんよう"),
      s("の", "no"),
      s("夜", "yoru", "よる"),
      s("は", "wa"),
      s("ぼくが", "boku ga"),
      s("横", "yoko", "よこ"),
      s("で", "de"),
      s("教えます", "oshiemasu", "おしえます"),
      s("から、", "kara,"),
      s("土曜", "doyou", "どよう"),
      s("の", "no"),
      s("昼", "hiru", "ひる"),
      s("から", "kara"),
      s("案内", "annai", "あんない"),
      s("を", "o"),
      s("お願い", "onegai", "おねがい"),
      s("できますか。\n", "dekimasu ka.\n"),
      s("ラカ：はい、がんばります！", "Raka: Hai, ganbarimasu!"),
    ],
    audio: { url: "/audio/choukai-n4/choukai-n4-s1-u01-baito-interview.mp3" },
    ttsScript: {
      text: "ミキ：ラカさん、今日から よろしくお願いします。まず、できる ことを 確認しますね。 ラカ：はい。英語と インドネシア語が 話せますし、重たい 箱も 一人で 運べます。 ミキ：助かります。レジは どうですか。 ラカ：すみません、カフェの 経験が ないので、まだ 一人では できません。 ケンジ：大丈夫ですよ。金曜の 夜は ぼくが 横で 教えますから、土曜の 昼から 案内を お願いできますか。 ラカ：はい、がんばります！",
      rate: 0.97,
    },
    questions: [
      {
        id: "choukai-n4-s1-u01-q1",
        type: "listening",
        prompt: {
          id: "Berdasarkan audio, hal apa yang BELUM bisa dilakukan Raka sendirian?",
          en: "According to the audio, what can Raka NOT do alone yet?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Berbicara bahasa Inggris dengan pelanggan",
              en: "Speaking English with customers",
            },
          },
          {
            id: "b",
            label: {
              id: "Mengangkat kotak yang berat",
              en: "Carrying heavy boxes",
            },
          },
          {
            id: "c",
            label: {
              id: "Mengoperasikan mesin kasir (レジ)",
              en: "Operating the cash register",
            },
          },
          {
            id: "d",
            label: {
              id: "Berbicara bahasa Indonesia",
              en: "Speaking Indonesian",
            },
          },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Saat Miki bertanya 「レジはどうですか」, Raka menjawab 「カフェの経験がないので、まだ一人ではできません」. Bahasa Inggris, Indonesia, dan mengangkat kotak berat sudah bisa ia lakukan sendiri.",
          en: "When Miki asks about the register, Raka says he lacks cafe experience and cannot handle it alone yet. He can already speak English/Indonesian and carry heavy boxes.",
        },
        audio: { url: "/audio/choukai-n4/choukai-n4-s1-u01-baito-interview.mp3" },
        refIds: [
          "grammar-n4-potential-form",
          "vocab-n4-reji",
          "vocab-n4-keiken",
        ],
      },
      {
        id: "choukai-n4-s1-u01-q2",
        type: "listening",
        prompt: {
          id: "Kapan Kenji akan mengajari Raka secara langsung di samping kasir?",
          en: "When will Kenji teach Raka right beside the register?",
        },
        options: [
          {
            id: "a",
            label: { id: "Kamis siang", en: "Thursday afternoon" },
          },
          {
            id: "b",
            label: { id: "Jumat malam", en: "Friday evening" },
          },
          {
            id: "c",
            label: { id: "Sabtu siang", en: "Saturday afternoon" },
          },
          {
            id: "d",
            label: { id: "Minggu malam", en: "Sunday evening" },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kenji berkata 「金曜の夜はぼくが横で教えますから」 (Jumat malam saya akan mengajari di sebelahmu). Opsi Sabtu siang adalah jadwal Raka mulai memandu pelanggan (土曜の昼から案内をお願いします).",
          en: "Kenji says he will coach beside Raka on Friday evening. Saturday afternoon is when Raka starts guiding customers.",
        },
        audio: { url: "/audio/choukai-n4/choukai-n4-s1-u01-baito-interview.mp3" },
        refIds: ["vocab-n4-annai-suru", "vocab-n4-shifuto"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
];
