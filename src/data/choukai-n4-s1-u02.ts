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
 * JLPT N4 Stage 1 Unit 2 multi-voice choukai backed by MP3 synthesized via
 * scripts/generate-n4-s1-audio.py at N4 cadence (-3% base, 250–400 ms pauses).
 */
export const CHOUKAI_N4_S1_U02: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n4-s1-u02-closing-check",
    title: {
      id: "Cek Tutup Kafe bersama Kenji & Miki",
      en: "Cafe Closing Check with Kenji & Miki",
    },
    context: {
      id: "Dengarkan percakapan Raka, Kenji, dan Miki saat memeriksa kondisi kafe sebelum pulang pada minggu pertama shift malam.",
      en: "Listen to Raka, Kenji, and Miki checking the cafe before locking up during Raka's first week of evening shifts.",
    },
    jlptLevel: "N4",
    segments: [
      s("ケンジ：ラカさん、", "Kenji: Raka-san,"),
      sf("今日", "kyou", "きょう"),
      s("の", "no"),
      s("片付け", "katazuke", "かたづけ"),
      s("は", "wa"),
      s("もう", "mou"),
      s("終えましたか。\n", "oemashita ka.\n", "おえましたか"),
      s("ラカ：はい。", "Raka: Hai."),
      s("テーブル", "Teeburu"),
      s("の", "no"),
      s("いす", "isu"),
      s("は", "wa"),
      s("並べて", "narabete", "ならべて"),
      s("ありますし、", "arimasu shi,"),
      s("外", "soto", "そと"),
      s("の", "no"),
      s("電灯", "dentou", "でんとう"),
      s("も", "mo"),
      s("消して", "keshite", "けして"),
      s("あります。\n", "arimasu.\n"),
      s("ケンジ：", "Kenji:"),
      s("助かります。", "Tasukarimasu.", "たすかります"),
      s("あれ、", "Are,"),
      s("奥", "oku", "おく"),
      s("の", "no"),
      s("窓", "mado", "まど"),
      s("が", "ga"),
      s("まだ", "mada"),
      s("開いて", "aite", "あいて"),
      s("いますね。\n", "imasu ne.\n"),
      s("ミキ：あ、", "Miki: A,"),
      s("それは", "sore wa"),
      s("わたしが", "watashi ga"),
      s("少し", "sukoshi", "すこし"),
      s("空気", "kuuki", "くうき"),
      s("を", "o"),
      s("入れ替えたくて", "irekaetakute", "いれかえたくて"),
      s("開けて", "akete", "あけて"),
      s("あるんです。", "aru n desu."),
      s("でも", "Demo"),
      s("もう", "mou"),
      s("帰る", "kaeru", "かえる"),
      s("から、", "kara,"),
      s("閉めて", "shimete", "しめて"),
      s("くださいね。\n", "kudasai ne.\n"),
      s("ラカ：わかりました。", "Raka: Wakarimashita."),
      s("あと、", "Ato,"),
      s("レジ", "reji", "れじ"),
      s("の", "no"),
      s("下", "shita", "した"),
      s("に", "ni"),
      s("予約", "yoyaku", "よやく"),
      s("の", "no"),
      s("カード", "kaado"),
      s("が", "ga"),
      s("落ちて", "ochite", "おちて"),
      s("いました。", "imashita."),
      s("エアコン", "Eakon"),
      s("を", "o"),
      s("止めて", "tomete", "とめて"),
      s("から", "kara"),
      s("窓", "mado", "まど"),
      s("を", "o"),
      s("閉めますね。\n", "shimemasu ne.\n", "しめますね"),
      s("ミキ：ありがとう。", "Miki: Arigatou."),
      sf("今日", "Kyou", "きょう"),
      s("は", "wa"),
      sf("二人", "futari", "ふたり"),
      s("とも", "tomo"),
      s("おつかれさま。", "otsukaresama."),
    ],
    audio: { url: "/audio/choukai-n4/choukai-n4-s1-u02-closing-check.mp3" },
    ttsScript: {
      text: "ケンジ：ラカさん、今日の 片付けは もう 終えましたか。 ラカ：はい。テーブルの いすは 並べて ありますし、外の 電灯も 消して あります。 ケンジ：助かります。あれ、奥の 窓が まだ 開いていますね。 ミキ：あ、それは わたしが 少し 空気を 入れ替えたくて 開けて あるんです。でも もう 帰るから、閉めて くださいね。 ラカ：わかりました。あと、レジの 下に 予約の カードが 落ちて いました。エアコンを 止めてから 窓を 閉めますね。 ミキ：ありがとう。今日は 二人とも おつかれさま。",
      rate: 0.97,
    },
    questions: [
      {
        id: "choukai-n4-s1-u02-q1",
        type: "listening",
        prompt: {
          id: "Mengapa jendela di bagian belakang masih terbuka saat Kenji memeriksanya?",
          en: "Why was the back window still open when Kenji checked?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Karena jendelanya rusak sehingga tidak bisa ditutup",
              en: "Because the window is broken and will not close",
            },
          },
          {
            id: "b",
            label: {
              id: "Karena Miki sengaja membukanya untuk mengganti udara ruangan",
              en: "Because Miki deliberately opened it to air out the room",
            },
          },
          {
            id: "c",
            label: {
              id: "Karena Raka lupa menata kursi di dekat jendela",
              en: "Because Raka forgot to line up the chairs by the window",
            },
          },
          {
            id: "d",
            label: {
              id: "Karena masih ada pelanggan yang duduk di bagian belakang",
              en: "Because a customer is still sitting in the back",
            },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Miki menjelaskan 「わたしが少し空気を入れ替えたくて開けてあるんです」 (saya sengaja membukanya agar udara berganti). Tidak ada jendela yang rusak, kursi sudah ditata Raka (並べてあります), dan tidak ada pelanggan yang tersisa karena kafe sudah bersiap tutup.",
          en: "Miki explicitly explains she opened it on purpose to air out the room (開けてあるんです). The window is not broken, the chairs are already arranged, and they are closing up.",
        },
        audio: { url: "/audio/choukai-n4/choukai-n4-s1-u02-closing-check.mp3" },
        refIds: ["grammar-n4-te-aru", "grammar-n4-te-aru-vs-te-iru"],
      },
      {
        id: "choukai-n4-s1-u02-q2",
        type: "listening",
        prompt: {
          id: "Apa yang akan dilakukan Raka tepat SEBELUM menutup jendela belakang?",
          en: "What will Raka do right BEFORE closing the back window?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Mematikan lampu listrik di luar",
              en: "Turn off the outside electric light",
            },
          },
          {
            id: "b",
            label: {
              id: "Menata kursi di meja pelanggan",
              en: "Line up the chairs at the tables",
            },
          },
          {
            id: "c",
            label: {
              id: "Mematikan AC (エアコンを止める)",
              en: "Turn off the air conditioner",
            },
          },
          {
            id: "d",
            label: {
              id: "Menempelkan pengumuman di papan",
              en: "Post a notice on the bulletin board",
            },
          },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Raka berkata 「エアコンを止めてから窓を閉めますね」 (setelah mematikan AC, saya tutup jendelanya). Lampu luar dan penataan kursi sudah selesai dikerjakan sebelumnya, dan papan pengumuman tidak disebut dalam audio.",
          en: "Raka says he will turn off the air conditioner first and then close the window. The outside light and chair arrangement were already completed, and the bulletin board is not mentioned.",
        },
        audio: { url: "/audio/choukai-n4/choukai-n4-s1-u02-closing-check.mp3" },
        refIds: ["vocab-n4-eakon", "vocab-n4-tomeru", "vocab-n4-ochiru"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
];
