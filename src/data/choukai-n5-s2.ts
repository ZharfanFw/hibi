import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Bundled Stage 2 (n5-s2) listening clips backed by multi-voice edge-tts MP3s
 * under `public/audio/choukai-n5/`.
 */
export const CHOUKAI_N5_S2: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n5-s2-u01-room-check",
    title: {
      id: "Mencari Kunci di Kamar",
      en: "Finding the Key in the Room",
    },
    context: {
      id: "Raka menanyakan letak kunci kepada Siti di asrama.",
      en: "Raka asks Siti where the key is in the dorm.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ：", "Raka:"),
      s("シティ", "Siti"), s("さん、", "san,"), s("鍵", "kagi", "かぎ"), s("は", "wa"), s("どこ", "doko"), s("に", "ni"), s("あります", "arimasu"), s("か。", "ka."),
      s("シティ：", "Siti:"),
      s("机", "Tsukue", "つくえ"), s("の", "no"), s("上", "ue", "うえ"), s("に", "ni"), s("あります", "arimasu"), s("よ。", "yo."),
      s("ラカ：", "Raka:"),
      s("ありがとう。", "Arigatou."), s("あっ、", "Ah,"), s("猫", "neko", "ねこ"), s("は", "wa"), s("どこ", "doko"), s("に", "ni"), s("います", "imasu"), s("か。", "ka."),
      s("シティ：", "Siti:"),
      s("庭", "Niwa", "にわ"), s("に", "ni"), s("います。", "imasu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s2-u01-room-check.mp3",
      transcript: {
        id: "ラカ：シティさん、かぎは どこに ありますか。 シティ：つくえの うえに ありますよ。 ラカ：ありがとう。あっ、ねこは どこに いますか。 シティ：にわに います。",
        en: "Raka: Siti, where is the key? Siti: It's on the desk. Raka: Thanks. Oh, where is the cat? Siti: It's in the garden.",
      },
    },
    ttsScript: {
      text: "シティさん、かぎは どこに ありますか。つくえの うえに ありますよ。ありがとう。あっ、ねこは どこに いますか。にわに います。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s2-u01-q1",
        type: "listening",
        prompt: {
          id: "Di mana kunci berada?",
          en: "Where is the key?",
        },
        options: [
          { id: "a", label: { id: "Di atas meja", en: "On the desk" } },
          { id: "b", label: { id: "Di halaman", en: "In the garden" } },
          { id: "c", label: { id: "Di dalam tas", en: "Inside the bag" } },
          { id: "d", label: { id: "Di bawah kursi", en: "Under the chair" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Siti menjawab 「つくえの うえに ありますよ」 (di atas meja). Di halaman adalah posisi kucing (います).",
          en: "Siti says the key is on the desk; the cat is in the garden.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s2-u02-yesterday-routine",
    title: {
      id: "Cerita Aktivitas Kemarin",
      en: "Talking About Yesterday",
    },
    context: {
      id: "Haruka bertanya kepada Raka tentang kegiatannya kemarin.",
      en: "Haruka asks Raka what he did yesterday.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ハルカ：", "Haruka:"),
      s("昨日", "Kinou", "きのう"), s("は", "wa"), s("勉強", "benkyou", "べんきょう"), s("しました", "shimashita"), s("か。", "ka."),
      s("ラカ：", "Raka:"),
      s("いいえ、", "Iie,"), s("全然", "zenzen", "ぜんぜん"), s("勉強", "benkyou", "べんきょう"), s("しませんでした。", "shimasen deshita."),
      s("部屋", "Heya", "へや"), s("を", "o"), s("掃除", "souji", "そうじ"), s("しました。", "shimashita."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s2-u02-yesterday-routine.mp3",
      transcript: {
        id: "ハルカ：きのうは べんきょうしましたか。 ラカ：いいえ、ぜんぜん べんきょうしませんでした。へやを そうじしました。",
        en: "Haruka: Did you study yesterday? Raka: No, I didn't study at all. I cleaned my room.",
      },
    },
    ttsScript: {
      text: "きのうは べんきょうしましたか。いいえ、ぜんぜん べんきょうしませんでした。へやを そうじしました。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s2-u02-q1",
        type: "listening",
        prompt: {
          id: "Apa yang dilakukan Raka kemarin?",
          en: "What did Raka do yesterday?",
        },
        options: [
          { id: "a", label: { id: "Belajar lama", en: "Studied a lot" } },
          { id: "b", label: { id: "Membersihkan kamar", en: "Cleaned his room" } },
          { id: "c", label: { id: "Mencuci baju", en: "Did laundry" } },
          { id: "d", label: { id: "Memasak makan malam", en: "Cooked dinner" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Raka mengatakan tidak belajar sama sekali (全然勉強しませんでした), melainkan membersihkan kamar (部屋を掃除しました).",
          en: "Raka didn't study at all; he cleaned his room.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s2-u03-transit-time",
    title: {
      id: "Berangkat ke Bandara",
      en: "Going to the Airport",
    },
    context: {
      id: "Raka menanyakan cara dan lama perjalanan ke bandara kepada Kenji.",
      en: "Raka asks Kenji how to get to the airport and how long it takes.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ：", "Raka:"),
      s("空港", "Kuukou", "くうこう"), s("へ", "e"), s("何", "nan", "なん"), s("で", "de"), s("行", "i", "い"), s("きますか。", "kimasu ka."),
      s("ケンジ：", "Kenji:"),
      s("電車", "Densha", "でんしゃ"), s("で", "de"), s("行", "i", "い"), s("きます。", "kimasu."),
      s("一時間", "Ichijikan", "いちじかん"), s("ぐらい", "gurai"), s("かかります。", "kakarimasu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s2-u03-transit-time.mp3",
      transcript: {
        id: "ラカ：くうこうへ なんで いきますか。 ケンジ：でんしゃで いきます。いちじかんぐらい かかります。",
        en: "Raka: How do you go to the airport? Kenji: By train. It takes about one hour.",
      },
    },
    ttsScript: {
      text: "くうこうへ なんで いきますか。でんしゃで いきます。いちじかんぐらい かかります。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s2-u03-q1",
        type: "listening",
        prompt: {
          id: "Berapa lama perjalanan ke bandara naik kereta?",
          en: "How long does it take to reach the airport by train?",
        },
        options: [
          { id: "a", label: { id: "Kira-kira 15 menit", en: "About 15 minutes" } },
          { id: "b", label: { id: "Kira-kira 30 menit", en: "About 30 minutes" } },
          { id: "c", label: { id: "Kira-kira 1 jam", en: "About 1 hour" } },
          { id: "d", label: { id: "Kira-kira 2 jam", en: "About 2 hours" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Kenji menjawab 「でんしゃで いきます。いちじかんぐらい かかります」 (sekitar 1 jam).",
          en: "Kenji says it takes about one hour by train.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s2-u04-cafe-plan",
    title: {
      id: "Janji di Kedai Kopi",
      en: "Meeting at the Cafe",
    },
    context: {
      id: "Siti dan Miki membahas rencana akhir pekan dan cara makan.",
      en: "Siti and Miki talk about meeting at a coffee shop and eating.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("シティ：", "Siti:"),
      s("土曜日", "Doyoubi", "どようび"), s("、", ","), s("一緒", "issho", "いっしょ"), s("に", "ni"), s("喫茶店", "kissaten", "きっさてん"), s("で", "de"), s("話", "hana", "はな"), s("しませんか。", "shimasen ka."),
      s("ミキ：", "Miki:"),
      s("いい", "Ii"), s("ですね。", "desu ne."), s("駅", "Eki", "えき"), s("の", "no"), s("前", "mae", "まえ"), s("の", "no"), s("店", "mise", "みせ"), s("で", "de"), s("会", "a", "あ"), s("いましょう。", "imashou."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s2-u04-cafe-plan.mp3",
      transcript: {
        id: "シティ：どようび、いっしょに きっさてんで はなしませんか。 ミキ：いいですね。えきの まえの みせで あいましょう。",
        en: "Siti: Shall we chat at a coffee shop together on Saturday? Miki: Sounds good. Let's meet at the shop in front of the station.",
      },
    },
    ttsScript: {
      text: "どようび、いっしょに きっさてんで はなしませんか。いいですね。えきの まえの みせで あいましょう。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s2-u04-q1",
        type: "listening",
        prompt: {
          id: "Di mana mereka sepakat untuk bertemu?",
          en: "Where do they agree to meet?",
        },
        options: [
          { id: "a", label: { id: "Di toko depan stasiun", en: "At the shop in front of the station" } },
          { id: "b", label: { id: "Di dalam museum seni", en: "Inside the art museum" } },
          { id: "c", label: { id: "Di samping bank", en: "Next to the bank" } },
          { id: "d", label: { id: "Di halte bus", en: "At the bus stop" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Miki menjawab 「えきの まえの みせで あいましょう」 (mari bertemu di toko depan stasiun).",
          en: "Miki suggests meeting at the shop in front of the station.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s2-r01-particle-check",
    title: {
      id: "Rangkuman Rute & Aktivitas Raka",
      en: "Raka's Day & Particle Check",
    },
    context: {
      id: "Raka menceritakan perjalanan dan aktivitasnya hari ini kepada Kenji.",
      en: "Raka tells Kenji about his commute and activity today.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ：", "Raka:"),
      s("朝", "Asa", "あさ"), s("、", ","), s("バス", "basu"), s("で", "de"), s("駅", "eki", "えき"), s("へ", "e"), s("行", "i", "い"), s("きました。", "kimashita."),
      s("ケンジ：", "Kenji:"),
      s("図書館", "Toshokan", "としょかん"), s("で", "de"), s("勉強", "benkyou", "べんきょう"), s("しました", "shimashita"), s("か。", "ka."),
      s("ラカ：", "Raka:"),
      s("はい、", "Hai,"), s("そこ", "soko"), s("に", "ni"), s("シティ", "Siti"), s("さん", "san"), s("も", "mo"), s("いました。", "imashita."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s2-r01-particle-check.mp3",
      transcript: {
        id: "ラカ：あさ、バスで えきへ いきました。 ケンジ：としょかんで べんきょうしましたか。 ラカ：はい、そこに シティさんも いました。",
        en: "Raka: This morning I went to the station by bus. Kenji: Did you study at the library? Raka: Yes, Siti was there too.",
      },
    },
    ttsScript: {
      text: "あさ、バスで えきへ いきました。としょかんで べんきょうしましたか。はい、そこに シティさんも いました。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s2-r01-q1",
        type: "listening",
        prompt: {
          id: "Siapa lagi yang berada di perpustakaan bersama Raka?",
          en: "Who else was at the library with Raka?",
        },
        options: [
          { id: "a", label: { id: "Siti", en: "Siti" } },
          { id: "b", label: { id: "Haruka", en: "Haruka" } },
          { id: "c", label: { id: "Miki", en: "Miki" } },
          { id: "d", label: { id: "Tidak ada siapa pun", en: "Nobody" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Raka berkata 「そこに シティさんも いました」 (di sana Siti juga ada).",
          en: "Raka confirms that Siti was there too.",
        },
      },
    ],
  },
];
