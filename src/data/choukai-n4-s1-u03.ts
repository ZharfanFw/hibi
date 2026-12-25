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
 * JLPT N4 Stage 1 Unit 3 multi-voice choukai backed by MP3 synthesized via
 * scripts/generate-n4-s1-audio.py at N4 cadence (-3% base, 250–400 ms pauses).
 */
export const CHOUKAI_N4_S1_U03: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n4-s1-u03-study-baito-balance",
    title: {
      id: "Mengatur Kuliah & Baito bersama Raka, Siti & Kenji",
      en: "Balancing Classes & Baito with Raka, Siti & Kenji",
    },
    context: {
      id: "Dengarkan percakapan Raka, Siti, dan Kenji tentang cara mempersiapkan materi kuliah, mengatur catatan shift, dan menjaga kebiasaan bangun pagi di tahun kedua.",
      en: "Listen to Raka, Siti, and Kenji discuss class prep, shift notes, and early-rising habits in sophomore year.",
    },
    jlptLevel: "N4",
    segments: [
      s("ラカ：シティさん、", "Raka: Siti-san,"),
      sf("今日", "kyou", "きょう"),
      s("の", "no"),
      s("授業", "jugyou", "じゅぎょう"),
      s("の", "no"),
      s("予習", "yoshuu", "よしゅう"),
      s("は", "wa"),
      s("もう", "mou"),
      s("終わりましたか。\n", "owarimashita ka.\n", "おわりましたか"),
      s("シティ：はい。", "Siti: Hai."),
      sf("昨日", "Kinou", "きのう"),
      s("、", ","),
      s("先生", "sensei", "せんせい"),
      s("の", "no"),
      s("説明", "setsumei", "せつめい"),
      s("を", "o"),
      s("録音して", "rokuon shite", "ろくおんして"),
      s("おいたので、", "oita node,"),
      s("今朝", "kesa", "けさ"),
      s("復習", "fukushuu", "ふくしゅう"),
      s("できましたよ。\n", "dekimashita yo.\n"),
      s("ケンジ：すごいですね。", "Kenji: Sugoi desu ne."),
      s("二年生", "Ninensei", "にねんせい"),
      s("に", "ni"),
      s("なって、", "natte,"),
      s("授業", "jugyou", "じゅぎょう"),
      s("と", "to"),
      s("アルバイト", "arubaito"),
      s("が", "ga"),
      s("続きますよね。\n", "tsuzukimasu yo ne.\n", "つづきますよね"),
      s("ラカ：そうなんです。", "Raka: Sou nan desu."),
      s("前", "Mae", "まえ"),
      s("は", "wa"),
      s("よく", "yoku"),
      s("遅刻", "chikoku", "ちこく"),
      s("しそうに", "shisou ni"),
      s("なりましたが、", "narimashita ga,"),
      s("最近", "saikin", "さいきん"),
      s("は", "wa"),
      s("早起きする", "hayaoki suru", "はやおきする"),
      s("ように", "you ni"),
      s("しています。\n", "shite imasu.\n"),
      s("シティ：わたしも、", "Siti: Watashi mo,"),
      s("シフト", "shifuto", "しふと"),
      s("の", "no"),
      s("前に", "mae ni", "まえに"),
      s("メモ", "memo"),
      s("を", "o"),
      s("整理して", "seiri shite", "せいりして"),
      s("おく", "oku"),
      s("ように", "you ni"),
      s("しました。", "shimashita."),
      s("おかげで、", "Okage de,"),
      s("連絡", "renraku", "れんらく"),
      s("を", "o"),
      s("忘れる", "wasureru", "わすれる"),
      s("こと", "koto"),
      s("が", "ga"),
      s("なく", "naku"),
      s("なりました。\n", "narimashita.\n"),
      s("ケンジ：いいですね。", "Kenji: Ii desu ne."),
      sf("明日", "Ashita", "あした"),
      s("の", "no"),
      s("休憩", "kyuukei", "きゅうけい"),
      s("時間", "jikan", "じかん"),
      s("に、", "ni,"),
      s("一緒", "issho", "いっしょ"),
      s("に", "ni"),
      s("テスト", "tesuto"),
      s("の", "no"),
      s("準備", "junbi", "じゅんび"),
      s("を", "o"),
      s("確認しましょう。", "kakunin shimashou.", "かくにんしましょう"),
    ],
    audio: { url: "/audio/choukai-n4/choukai-n4-s1-u03-study-baito-balance.mp3" },
    ttsScript: {
      text: "ラカ：シティさん、今日の 授業の 予習は もう 終わりましたか。 シティ：はい。昨日、先生の 説明を 録音して おいたので、今朝 復習できましたよ。 ケンジ：すごいですね。二年生に なって、授業と アルバイトが 続きますよね。 ラカ：そうなんです。前は よく 遅刻しそうに なりましたが、最近は 早起きする ように しています。 シティ：わたしも、シフトの 前に メモを 整理して おく ように しました。おかげで、連絡を 忘れる ことが なくなりました。 ケンジ：いいですね。明日の 休憩時間に、一緒に テストの 準備を 確認しましょう。",
      rate: 0.97,
    },
    questions: [
      {
        id: "choukai-n4-s1-u03-q1",
        type: "listening",
        prompt: {
          id: "Apa yang sudah dilakukan Siti kemarin sehingga pagi ini ia bisa mengulas pelajaran?",
          en: "What did Siti do yesterday in advance so she could review this morning?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Merekam penjelasan dosen terlebih dahulu",
              en: "Recorded the professor's explanation in advance",
            },
          },
          {
            id: "b",
            label: {
              id: "Meminta catatan dari Kenji saat jam istirahat",
              en: "Borrowed Kenji's notes during break time",
            },
          },
          {
            id: "c",
            label: {
              id: "Libur bekerja paruh waktu sepanjang minggu",
              en: "Took the whole week off from her part-time job",
            },
          },
          {
            id: "d",
            label: {
              id: "Menghubungi manajer untuk menunda jadwal ujian",
              en: "Contacted the manager to postpone the exam",
            },
          },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Siti menjawab 「昨日、先生の説明を録音しておいたので、今朝復習できましたよ」 — ia merekam penjelasan dosen sebelumnya agar pagi ini bisa mengulas materi. Kenji baru mengajak mengecek persiapan ujian saat istirahat besok, bukan meminjamkan catatan kemarin.",
          en: "Siti states she recorded the professor's explanation yesterday (録音しておいた) so she could review this morning. Kenji only suggests reviewing test prep together during tomorrow's break.",
        },
        audio: { url: "/audio/choukai-n4/choukai-n4-s1-u03-study-baito-balance.mp3" },
        refIds: ["grammar-n4-te-oku", "vocab-n4-rokuon-suru", "vocab-n4-fukushuu-suru"],
      },
      {
        id: "choukai-n4-s1-u03-q2",
        type: "listening",
        prompt: {
          id: "Perubahan apa yang dialami Siti setelah membiasakan merapikan memo sebelum shift?",
          en: "What changed for Siti after she started organizing memos before her shift?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Ia berhenti masuk kerja shift malam",
              en: "She stopped working evening shifts",
            },
          },
          {
            id: "b",
            label: {
              id: "Ia tidak lagi terlambat ke kelas pagi",
              en: "She stopped being late to morning classes",
            },
          },
          {
            id: "c",
            label: {
              id: "Ia tidak lagi lupa menghubungi",
              en: "She no longer forgets to send messages/updates",
            },
          },
          {
            id: "d",
            label: {
              id: "Ia tidak lagi perlu mengikuti ujian semester",
              en: "She no longer has to take the semester exam",
            },
          },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Siti berkata 「おかげで、連絡を忘れることがなくなりました」 — ia tidak lagi lupa menghubungi. Yang berusaha bangun pagi karena dulu hampir telat adalah Raka, bukan Siti.",
          en: "Siti says 「連絡を忘れることがなくなりました」 ('I no longer forget to contact people'). Raka is the one who used to nearly arrive late.",
        },
        audio: { url: "/audio/choukai-n4/choukai-n4-s1-u03-study-baito-balance.mp3" },
        refIds: ["grammar-n4-naku-naru", "grammar-n4-you-ni-suru", "vocab-n4-renraku-suru"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
];
