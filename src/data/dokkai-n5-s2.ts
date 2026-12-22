import type { DokkaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Original Stage 2 (n5-s2) mini reading passages (dokkai) starring the Hibi Story Cast.
 */
export const DOKKAI_N5_S2: readonly DokkaiEntry[] = [
  {
    id: "dokkai-n5-s2-u01-room-map",
    title: {
      id: "Denah Kamar Baru Raka",
      en: "Raka's New Room Layout",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ここ", "Koko"), s("は", "wa"), s("ラカ", "Raka"), s("の", "no"), s("部屋", "heya", "へや"), s("です。", "desu."),
      s("窓", "Mado", "まど"), s("の", "no"), s("下", "shita", "した"), s("に", "ni"), s("机", "tsukue", "つくえ"), s("と", "to"), s("椅子", "isu", "いす"), s("が", "ga"), s("あります。", "arimasu."),
      s("机", "Tsukue", "つくえ"), s("の", "no"), s("上", "ue", "うえ"), s("に", "ni"), s("本", "hon", "ほん"), s("や", "ya"), s("辞書", "jisho", "じしょ"), s("が", "ga"), s("あります。", "arimasu."),
      s("棚", "Tana", "たな"), s("は", "wa"), s("机", "tsukue", "つくえ"), s("の", "no"), s("右", "migi", "みぎ"), s("に", "ni"), s("あります。", "arimasu."),
      s("庭", "Niwa", "にわ"), s("に", "ni"), s("小", "chii", "ちい"), s("さい", "sai"), s("猫", "neko", "ねこ"), s("が", "ga"), s("います。", "imasu."),
    ],
    translation: {
      id: "Ini adalah kamar Raka. Di bawah jendela ada meja dan kursi. Di atas meja ada buku, kamus, dan lainnya. Rak berada di sebelah kanan meja. Di halaman ada seekor kucing kecil.",
      en: "This is Raka's room. Under the window are a desk and a chair. On the desk are books, a dictionary, and so on. The shelf is to the right of the desk. There is a small cat in the garden.",
    },
    questions: [
      {
        id: "dokkai-n5-s2-u01-q1",
        type: "reading",
        prompt: {
          id: "Di mana letak rak (棚) di kamar Raka?",
          en: "Where is the shelf located in Raka's room?",
        },
        options: [
          { id: "a", label: { id: "Di bawah jendela", en: "Under the window" } },
          { id: "b", label: { id: "Di sebelah kanan meja", en: "To the right of the desk" } },
          { id: "c", label: { id: "Di halaman", en: "In the garden" } },
          { id: "d", label: { id: "Di atas meja", en: "On top of the desk" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kalimat 「棚は机の右にあります」 menyatakan rak berada di sebelah kanan meja.",
          en: "The text says the shelf is to the right of the desk.",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s2-u02-sunday-memo",
    title: {
      id: "Catatan Rutinitas Hari Minggu Siti",
      en: "Siti's Sunday Routine Memo",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("日曜日", "Nichiyoubi", "にちようび"), s("は", "wa"), s("いつも", "itsumo"), s("八時", "hachiji", "はちじ"), s("に", "ni"), s("起", "o", "お"), s("きます。", "kimasu."),
      s("朝", "Asa", "あさ"), s("ご飯", "gohan", "ごはん"), s("を", "o"), s("食", "ta", "た"), s("べてから、", "bete kara,"),
      s("部屋", "heya", "へや"), s("を", "o"), s("掃除", "souji", "そうじ"), s("します。", "shimasu."),
      s("昨日", "Kinou", "きのう"), s("は", "wa"), s("雨", "ame", "あめ"), s("でしたから、", "deshita kara,"),
      s("洗濯", "sentaku", "せんたく"), s("しませんでした。", "shimasen deshita."),
      s("今日", "Kyou", "きょう"), s("の", "no"), s("午後", "gogo", "ごご"), s("は", "wa"), s("洗濯", "sentaku", "せんたく"), s("して、", "shite,"),
      s("料理", "ryouri", "りょうり"), s("も", "mo"), s("します。", "shimasu."),
    ],
    translation: {
      id: "Pada hari Minggu saya selalu bangun pukul delapan. Setelah sarapan, saya membersihkan kamar. Kemarin hujan, jadi saya tidak mencuci baju. Siang ini saya akan mencuci baju dan juga memasak.",
      en: "On Sundays I always wake up at eight. After eating breakfast, I clean my room. Yesterday it rained, so I didn't do laundry. This afternoon I will do laundry and cook as well.",
    },
    questions: [
      {
        id: "dokkai-n5-s2-u02-q1",
        type: "reading",
        prompt: {
          id: "Mengapa kemarin Siti tidak mencuci baju?",
          en: "Why didn't Siti do laundry yesterday?",
        },
        options: [
          { id: "a", label: { id: "Karena bekerja", en: "Because she worked" } },
          { id: "b", label: { id: "Karena kemarin hujan", en: "Because it rained yesterday" } },
          { id: "c", label: { id: "Karena tidur siang", en: "Because she napped" } },
          { id: "d", label: { id: "Karena pergi ke taman", en: "Because she went to the park" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Tertulis 「昨日は雨でしたから、洗濯しませんでした」 (karena kemarin hujan, tidak mencuci baju).",
          en: "The memo explicitly states it rained yesterday.",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s2-u03-route-note",
    title: {
      id: "Pesan Rute Menuju Kampus",
      en: "Route Note to Campus",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ", "Raka"), s("さんへ。", "san e."),
      s("駅", "Eki", "えき"), s("で", "de"), s("電車", "densha", "でんしゃ"), s("に", "ni"), s("乗", "no", "の"), s("って", "tte"), s("ください。", "kudasai."),
      s("新宿", "Shinjuku", "しんじゅく"), s("で", "de"), s("地下鉄", "chikatetsu", "ちかてつ"), s("に", "ni"), s("乗", "no", "の"), s("り換", "rika", "りか"), s("えます。", "emasu."),
      s("大学", "Daigaku", "だいがく"), s("の", "no"), s("近", "chika", "ちか"), s("くで", "ku de"), s("降", "o", "お"), s("ります。", "rimasu."),
      s("東", "Higashi", "ひがし"), s("の", "no"), s("出口", "deguchi", "でぐち"), s("から", "kara"), s("歩", "aru", "ある"), s("いて", "ite"), s("五分", "gofun", "ごふん"), s("です。", "desu."),
    ],
    translation: {
      id: "Untuk Raka. Silakan naik kereta di stasiun. Di Shinjuku, ganti ke kereta bawah tanah. Turun di dekat universitas. Dari pintu keluar timur jalan kaki lima menit.",
      en: "To Raka. Get on the train at the station. Transfer to the subway at Shinjuku. Get off near the university. It is a five-minute walk from the east exit.",
    },
    questions: [
      {
        id: "dokkai-n5-s2-u03-q1",
        type: "reading",
        prompt: {
          id: "Dari pintu keluar mana Raka harus berjalan kaki ke kampus?",
          en: "From which exit should Raka walk to campus?",
        },
        options: [
          { id: "a", label: { id: "Pintu keluar timur (東の出口)", en: "East exit" } },
          { id: "b", label: { id: "Pintu keluar barat (西の出口)", en: "West exit" } },
          { id: "c", label: { id: "Gerbang tiket selatan", en: "South ticket gate" } },
          { id: "d", label: { id: "Halte bus depan bank", en: "Bus stop in front of the bank" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Pesan menyebut 「東の出口から歩いて五分です」.",
          en: "The note says it's a five-minute walk from the east exit.",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s2-u04-weekend-plan",
    title: {
      id: "Rencana Akhir Pekan di Kota",
      en: "Weekend Plans in Town",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("土曜日", "Doyoubi", "どようび"), s("は", "wa"), s("ハルカ", "Haruka"), s("さん", "san"), s("と", "to"), s("美術館", "bijutsukan", "びじゅつかん"), s("へ", "e"), s("行", "i", "い"), s("きます。", "kimasu."),
      s("昼", "Hiru", "ひる"), s("ご飯", "gohan", "ごはん"), s("は", "wa"), s("駅", "eki", "えき"), s("の", "no"), s("近", "chika", "ちか"), s("くの", "ku no"), s("店", "mise", "みせ"), s("で", "de"), s("食", "ta", "た"), s("べます。", "bemasu."),
      s("私", "Watashi", "わたし"), s("は", "wa"), s("箸", "hashi", "はし"), s("で", "de"), s("食", "ta", "た"), s("べます。", "bemasu."),
      s("午後", "Gogo", "ごご"), s("は", "wa"), s("喫茶店", "kissaten", "きっさてん"), s("で", "de"), s("コーヒー", "koohii"), s("や", "ya"), s("ケーキ", "keeki"), s("など", "nado"), s("を", "o"), s("頼", "tano", "たの"), s("みます。", "mimasu."),
    ],
    translation: {
      id: "Pada hari Sabtu saya pergi ke museum seni bersama Haruka. Kami makan siang di toko dekat stasiun. Saya makan menggunakan sumpit. Siangnya kami memesan kopi, kue, dan lainnya di kedai kopi.",
      en: "On Saturday I am going to the art museum with Haruka. We will eat lunch at a shop near the station. I eat with chopsticks. In the afternoon we will order things like coffee and cake at a cafe.",
    },
    questions: [
      {
        id: "dokkai-n5-s2-u04-q1",
        type: "reading",
        prompt: {
          id: "Di mana mereka akan memesan kopi dan kue pada sore hari?",
          en: "Where will they order coffee and cake in the afternoon?",
        },
        options: [
          { id: "a", label: { id: "Di bank", en: "At the bank" } },
          { id: "b", label: { id: "Di kedai kopi (喫茶店)", en: "At a coffee shop" } },
          { id: "c", label: { id: "Di museum seni", en: "At the art museum" } },
          { id: "d", label: { id: "Di kantor pos", en: "At the post office" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kalimat terakhir menyatakan 「午後は喫茶店でコーヒーやケーキなどを頼みます」.",
          en: "The last sentence says they will order coffee and cake at a coffee shop.",
        },
      },
    ],
  },
];
