import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Stage 5 (n5-s5) multi-voice choukai listening items backed by MP3 files
 * generated via scripts/generate-stage5-audio.py.
 */
export const CHOUKAI_N5_S5: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n5-s5-u01-plain-chat",
    title: {
      id: "Obrolan Kasual Raka & Haruka Setelah Kelas",
      en: "Casual Chat Between Raka & Haruka After Class",
    },
    context: {
      id: "Haruka mengajak Raka mampir ke kedai kopi setelah kelas. Dengarkan bentuk biasa yang dipakai antarteman.",
      en: "Haruka invites Raka to stop by a cafe after class. Listen for plain forms used between friends.",
    },
    jlptLevel: "N5",
    segments: [
      s("ハルカ：ラカ、きょうの テスト、どうだった？", "Haruka: Raka, kyou no tesuto, dou datta?"),
      s("ラカ：ちょっと むずかしかった けど、ぜんぶ 書けた よ。", "Raka: Chotto muzukashikatta kedo, zenbu kaketa yo."),
      s("ハルカ：よかった！ これから カフェに 行かない？", "Haruka: Yokatta! Korekara kafe ni ikanai?"),
      s("ラカ：いいね。でも、きょうは ちょっと 眠い から、早く 帰る よ。", "Raka: Ii ne. Demo, kyou wa chotto nemui kara, hayaku kaeru yo."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s5-u01-plain-chat.mp3" },
    ttsScript: {
      text: "ハルカ：ラカ、きょうの テスト、どうだった？ ラカ：ちょっと むずかしかった けど、ぜんぶ 書けた よ。 ハルカ：よかった！ これから カフェに 行かない？ ラカ：いいね。でも、きょうは ちょっと 眠い から、早く 帰る よ。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s5-u01-q1",
        type: "listening",
        prompt: {
          id: "Mengapa Raka tidak ikut ke kafe bersama Haruka hari ini?",
          en: "Why is Raka not going to the cafe with Haruka today?",
        },
        options: [
          { id: "a", label: { id: "Karena Raka lupa membawa uang", en: "Because Raka forgot his wallet" } },
          { id: "b", label: { id: "Karena Raka agak mengantuk sehingga mau pulang cepat", en: "Because he is a bit sleepy and will go home early" } },
          { id: "c", label: { id: "Karena kafenya tutup hari ini", en: "Because the cafe is closed today" } },
          { id: "d", label: { id: "Karena Raka harus mengerjakan ujian lagi", en: "Because he has to retake the test" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Raka mengatakan 「きょうは ちょっと 眠い から、早く 帰る よ。」 (hari ini agak mengantuk, jadi mau pulang cepat).",
          en: "Raka says he is a bit sleepy today, so he is going home early.",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s5-u01-plain-chat.mp3" },
        refIds: ["grammar-n5-plain-form-verbs", "grammar-n5-kedo-contrast"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s5-u02-schedule-order",
    title: {
      id: "Urutan Rencana Siti & Raka",
      en: "Order of Plans for Siti & Raka",
    },
    context: {
      id: "Dengarkan urutan aktivitas sebelum, sesudah, dan sambil yang dibicarakan Siti.",
      en: "Listen carefully to the order of activities using before, after, and while.",
    },
    jlptLevel: "N5",
    segments: [
      s("シティ：ラカさん、あした 図書館へ 行く 前に、いっしょに 昼ご飯を 食べませんか。", "Siti: Raka-san, ashita toshokan e iku mae ni, issho ni hirugohan o tabemasen ka."),
      s("ラカ：はい。食べてから、ノートを 買いに 行きます。", "Raka: Hai. Tabete kara, nooto o kai ni ikimasu."),
      s("シティ：いいですね。その 後で、音楽を 聞きながら 勉強しましょう。", "Siti: Ii desu ne. Sono ato de, ongaku o kikinagara benkyou shimashou."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s5-u02-schedule-order.mp3" },
    ttsScript: {
      text: "シティ：ラカさん、あした 図書館へ 行く 前に、いっしょに 昼ご飯を 食べませんか。 ラカ：はい。食べてから、ノートを 買いに 行きます。 シティ：いいですね。その 後で、音楽を 聞きながら 勉強しましょう。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s5-u02-q1",
        type: "listening",
        prompt: {
          id: "Urutan aktivitas besok yang benar adalah...",
          en: "What is the correct order of tomorrow's activities?",
        },
        options: [
          { id: "a", label: { id: "Belajar → makan siang → beli buku catatan", en: "Study → lunch → buy notebook" } },
          { id: "b", label: { id: "Makan siang → beli buku catatan → belajar sambil dengar musik", en: "Lunch → buy notebook → study while listening to music" } },
          { id: "c", label: { id: "Beli buku catatan → pulang → makan siang", en: "Buy notebook → go home → lunch" } },
          { id: "d", label: { id: "Ke perpustakaan → tidur → makan siang", en: "Library → sleep → lunch" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Mereka sepakat: makan siang sebelum ke perpustakaan (行く前に), setelah makan membeli catatan (食べてから), lalu belajar sambil mendengarkan musik (聞きながら).",
          en: "First lunch, then buying a notebook after eating, then studying while listening to music.",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s5-u02-schedule-order.mp3" },
        refIds: ["grammar-n5-mae-ni", "grammar-n5-te-kara", "grammar-n5-nagara"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s5-u03-opinions",
    title: {
      id: "Pendapat tentang Liburan & Pengalaman",
      en: "Opinions on Holidays & Experience",
    },
    context: {
      id: "Kenji bertanya tentang pengalaman Raka di Jepang.",
      en: "Kenji asks about Raka's experiences in Japan.",
    },
    jlptLevel: "N5",
    segments: [
      s("ケンジ：ラカさんは 京都に 行った ことが ありますか。", "Kenji: Raka-san wa Kyouto ni itta koto ga arimasu ka."),
      s("ラカ：はい、一度 だけ あります。写真を 撮ったり、お寺を 見たり しました。", "Raka: Hai, ichido dake arimasu. Shashin o tottari, otera o mitari shimashita."),
      s("ケンジ：どう 思いましたか。", "Kenji: Dou omoimashita ka."),
      s("ラカ：とても 静かで きれいだと 思いました。", "Raka: Totemo shizuka de kirei da to omoimashita."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s5-u03-opinions.mp3" },
    ttsScript: {
      text: "ケンジ：ラカさんは 京都に 行った ことが ありますか。 ラカ：はい、一度 だけ あります。写真を 撮ったり、お寺を 見たり しました。 ケンジ：どう 思いましたか。 ラカ：とても 静かで きれいだと 思いました。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s5-u03-q1",
        type: "listening",
        prompt: {
          id: "Bagaimana kesan Raka tentang Kyoto?",
          en: "What was Raka's impression of Kyoto?",
        },
        options: [
          { id: "a", label: { id: "Ramai dan mahal", en: "Crowded and expensive" } },
          { id: "b", label: { id: "Sangat tenang dan indah", en: "Very quiet and pretty" } },
          { id: "c", label: { id: "Terlalu panas dan jauh", en: "Too hot and far" } },
          { id: "d", label: { id: "Raka belum pernah ke Kyoto", en: "Raka has never been to Kyoto" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Raka menyatakan pendapatnya dengan 〜と思いました: 「とても 静かで きれいだと 思いました。」",
          en: "Raka uses 〜と思いました to say it was very quiet and pretty.",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s5-u03-opinions.mp3" },
        refIds: ["grammar-n5-ta-koto-ga-aru", "grammar-n5-tari-tari-suru", "grammar-n5-to-omoimasu"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s5-u04-advice-plans",
    title: {
      id: "Saran & Rencana Liburan Musim Panas",
      en: "Advice & Summer Vacation Plans",
    },
    context: {
      id: "Dengarkan saran Miki dan rencana perjalanan Raka.",
      en: "Listen to Miki's advice and Raka's travel plans.",
    },
    jlptLevel: "N5",
    segments: [
      s("ミキ：夏休みは どこかへ 行く つもりですか。", "Miki: Natsuyasumi wa dokoka e iku tsumori desu ka."),
      s("ラカ：はい、大阪へ 行って みる つもりです。", "Raka: Hai, Oosaka e itte miru tsumori desu."),
      s("ミキ：いいですね。でも、新幹線は 早く 予約しなければ なりませんよ。", "Miki: Ii desu ne. Demo, Shinkansen wa hayaku yoyaku shinakereba narimasen yo."),
      s("ラカ：分かりました。あした 予約した ほうが いいですね。", "Raka: Wakarimashita. Ashita yoyaku shita hou ga ii desu ne."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s5-u04-advice-plans.mp3" },
    ttsScript: {
      text: "ミキ：夏休みは どこかへ 行く つもりですか。 ラカ：はい、大阪へ 行って みる つもりです。 ミキ：いいですね。でも、新幹線は 早く 予約しなければ なりませんよ。 ラカ：分かりました。あした 予約した ほうが いいですね。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s5-u04-q1",
        type: "listening",
        prompt: {
          id: "Apa saran Miki kepada Raka?",
          en: "What does Miki advise Raka to do?",
        },
        options: [
          { id: "a", label: { id: "Membatalkan perjalanan ke Osaka", en: "Cancel the trip to Osaka" } },
          { id: "b", label: { id: "Harus memesan tiket Shinkansen lebih awal", en: "Book Shinkansen tickets early" } },
          { id: "c", label: { id: "Tidak perlu membawa koper", en: "No need to bring luggage" } },
          { id: "d", label: { id: "Pergi naik bus malam", en: "Take an overnight bus" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Miki mengingatkan dengan 〜なければなりません: 「新幹線は 早く 予約しなければ なりませんよ。」",
          en: "Miki reminds Raka that he must reserve the Shinkansen early.",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s5-u04-advice-plans.mp3" },
        refIds: ["grammar-n5-tsumori", "grammar-n5-nakereba-narimasen", "grammar-n5-hou-ga-ii"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s5-r01-review-check",
    title: {
      id: "Review Stage 5: Alasan, Aturan & Rencana",
      en: "Stage 5 Review: Reasons, Rules & Plans",
    },
    context: {
      id: "Percakapan campuran ragam sopan, alasan 〜んです, urutan waktu, dan Bridge Pattern.",
      en: "Mixed review dialogue with 〜んです, time order, and Bridge Patterns.",
    },
    jlptLevel: "N5",
    segments: [
      s("ケンジ：ラカさん、どうして きょう 早く 帰る んですか。", "Kenji: Raka-san, doushite kyou hayaku kaeru n desu ka."),
      s("ラカ：あした 漢字の テストが ある んです。帰ってから、すぐ 勉強しなければ なりません。", "Raka: Ashita kanji no tesuto ga aru n desu. Kaette kara, sugu benkyou shinakereba narimasen."),
      s("ケンジ：分かりました。でも、むり を しないで、早く 寝た ほうが いいですよ。", "Kenji: Wakarimashita. Demo, muri o shinaide, hayaku neta hou ga ii desu yo."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s5-r01-review-check.mp3" },
    ttsScript: {
      text: "ケンジ：ラカさん、どうして きょう 早く 帰る んですか。 ラカ：あした 漢字の テストが ある んです。帰ってから、すぐ 勉強しなければ なりません。 ケンジ：分かりました。でも、むりを しないで、早く 寝た ほうが いいですよ。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s5-r01-q1",
        type: "listening",
        prompt: {
          id: "Kenapa Raka ingin pulang lebih cepat hari ini?",
          en: "Why is Raka going home early today?",
        },
        options: [
          { id: "a", label: { id: "Karena besok ada tes kanji dan ia harus segera belajar setelah pulang", en: "Because there is a kanji test tomorrow and he must study right after getting home" } },
          { id: "b", label: { id: "Karena ia sakit perut", en: "Because he has a stomachache" } },
          { id: "c", label: { id: "Karena mau menonton film dengan Haruka", en: "Because he is watching a movie with Haruka" } },
          { id: "d", label: { id: "Karena tidak ada tes minggu ini", en: "Because there are no tests this week" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Raka menjelaskan alasannya dengan 〜んです: besok ada tes kanji, dan setelah pulang (帰ってから) ia harus belajar.",
          en: "Raka explains with 〜んです that he has a kanji test tomorrow and must study after getting home.",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s5-r01-review-check.mp3" },
        refIds: ["grammar-n5-n-desu", "grammar-n5-te-kara", "grammar-n5-nakereba-narimasen"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
];
