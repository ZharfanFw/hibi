import type { DokkaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Original Stage 3 (n5-s3) mini reading passages (dokkai):
 * café review, weather diary, menu comparison, and Haruka's outing invitation.
 */
export const DOKKAI_N5_S3: readonly DokkaiEntry[] = [
  {
    id: "dokkai-n5-s3-u01-cafe-review",
    title: {
      id: "Ulasan Kafe Baru di Dekat Stasiun",
      en: "Review of a New Café Near the Station",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("駅", "Eki", "えき"), s("の", "no"), s("前", "mae", "まえ"), s("に", "ni"), s("新しい", "atarashii", "あたらしい"), s("喫茶店", "kissaten", "きっさてん"), s("が", "ga"), s("あります。", "arimasu."),
      s("店", "Mise", "みせ"), s("は", "wa"), s("あまり", "amari"), s("広くない", "hirokunai", "ひろくない"), s("ですが、", "desu ga,"), s("とても", "totemo"), s("きれいな", "kirei na"), s("場所", "basho", "ばしょ"), s("です。", "desu."),
      s("日曜日", "Nichiyoubi", "にちようび"), s("は", "wa"), s("賑やか", "nigiyaka", "にぎやか"), s("ですが、", "desu ga,"), s("朝", "asa", "あさ"), s("は", "wa"), s("静か", "shizuka", "しずか"), s("です。", "desu."),
      s("甘い", "Amai", "あまい"), s("ケーキ", "keeki"), s("は", "wa"), s("とても", "totemo"), s("おいしい", "oishii"), s("です。", "desu."),
    ],
    translation: {
      id: "Di depan stasiun ada kafe baru. Tokonya tidak begitu luas, tetapi tempat yang sangat bersih dan indah. Hari Minggu ramai, tetapi pagi hari tenang. Kue manisnya sangat enak.",
      en: "There is a new café in front of the station. The shop is not very spacious, but it is a very clean, pretty place. Sundays are lively, while mornings are quiet. The sweet cake is very delicious.",
    },
    questions: [
      {
        id: "dokkai-n5-s3-u01-q1",
        type: "reading",
        prompt: {
          id: "Bagaimana suasana kafe tersebut pada pagi hari?",
          en: "What is the café like in the morning?",
        },
        options: [
          { id: "a", label: { id: "Tenang (静か)", en: "Quiet" } },
          { id: "b", label: { id: "Ramai (賑やか)", en: "Lively / crowded" } },
          { id: "c", label: { id: "Luas (広い)", en: "Spacious" } },
          { id: "d", label: { id: "Pedas (辛い)", en: "Spicy" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Kalimat 「朝は静かです」 menyatakan pagi hari di kafe tersebut tenang.",
          en: "The text says 「朝は静かです」 (quiet in the morning).",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s3-u02-weather-diary",
    title: {
      id: "Catatan Cuaca Akhir Pekan",
      en: "Weekend Weather Diary",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("土曜日", "Doyoubi", "どようび"), s("は", "wa"), s("朝", "asa", "あさ"), s("から", "kara"), s("雨", "ame", "あめ"), s("が", "ga"), s("降りました。", "furimashita.", "ふりました"),
      s("とても", "Totemo"), s("寒かった", "samukatta", "さむかった"), s("から、", "kara,"), s("家", "ie", "いえ"), s("で", "de"), s("映画", "eiga", "えいが"), s("を", "o"), s("見ました。", "mimashita.", "みました"),
      s("日曜日", "Nichiyoubi", "にちようび"), s("は", "wa"), s("晴れ", "hare", "はれ"), s("でした。", "deshita."),
      s("天気", "Tenki", "てんき"), s("が", "ga"), s("よかった", "yokatta"), s("ですから、", "desu kara,"), s("ハルカ", "Haruka"), s("と", "to"), s("公園", "kouen", "こうえん"), s("へ", "e"), s("行きました。", "ikimashita.", "いきました"),
    ],
    translation: {
      id: "Hari Sabtu hujan turun sejak pagi. Karena sangat dingin, saya menonton film di rumah. Hari Minggu cerah. Karena cuacanya bagus, saya pergi ke taman bersama Haruka.",
      en: "On Saturday it rained from the morning. Because it was very cold, I watched a movie at home. Sunday was sunny. Because the weather was good, I went to the park with Haruka.",
    },
    questions: [
      {
        id: "dokkai-n5-s3-u02-q1",
        type: "reading",
        prompt: {
          id: "Mengapa penulis menonton film di rumah pada hari Sabtu?",
          en: "Why did the writer watch a movie at home on Saturday?",
        },
        options: [
          { id: "a", label: { id: "Karena sangat dingin dan hujan", en: "Because it was very cold and rainy" } },
          { id: "b", label: { id: "Karena cuacanya cerah", en: "Because the weather was sunny" } },
          { id: "c", label: { id: "Karena sibuk di kantor", en: "Because of busy work" } },
          { id: "d", label: { id: "Karena taman tutup", en: "Because the park was closed" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Kalimat 「雨が降りました。とても寒かったから、家で映画を見ました」 menjelaskan alasannya.",
          en: "The diary says it rained and was very cold.",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s3-u03-menu-compare",
    title: {
      id: "Menu Restoran & Pesanan Kelompok",
      en: "Restaurant Menu & Group Order",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("メニュー", "Menyuu"), s("を", "o"), s("見", "mi", "み"), s("ましょう。", "mashou."),
      s("寿司", "Sushi", "すし"), s("は", "wa"), s("カレー", "karee"), s("より", "yori"), s("少し", "sukoshi", "すこし"), s("高い", "takai", "たかい"), s("です。", "desu."),
      s("この", "Kono"), s("店", "mise", "みせ"), s("の", "no"), s("中で", "naka de", "なかで"), s("鶏肉", "toriniku", "とりにく"), s("の", "no"), s("カレー", "karee"), s("が", "ga"), s("一番", "ichiban", "いちばん"), s("人気", "ninki", "にんき"), s("です。", "desu."),
      s("わたし", "Watashi"), s("たち", "tachi"), s("は", "wa"), s("カレー", "karee"), s("を", "o"), s("三つ", "mittsu", "みっつ"), s("と", "to"), s("お茶", "ocha", "おちゃ"), s("を", "o"), s("三杯", "sanbai", "さんばい"), s("注文しました。", "chuumon shimashita.", "ちゅうもんしました"),
    ],
    translation: {
      id: "Mari lihat menunya. Sushi sedikit lebih mahal daripada kari. Di restoran ini, kari ayam yang paling populer. Kami memesan tiga porsi kari dan tiga gelas teh.",
      en: "Let's look at the menu. Sushi is a little more expensive than curry. In this restaurant, chicken curry is the most popular. We ordered three curries and three cups of tea.",
    },
    questions: [
      {
        id: "dokkai-n5-s3-u03-q1",
        type: "reading",
        prompt: {
          id: "Berapa porsi kari yang mereka pesan?",
          en: "How many curries did they order?",
        },
        options: [
          { id: "a", label: { id: "Dua (二つ)", en: "Two" } },
          { id: "b", label: { id: "Tiga (三つ)", en: "Three" } },
          { id: "c", label: { id: "Empat (四つ)", en: "Four" } },
          { id: "d", label: { id: "Satu (一つ)", en: "One" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Tertulis 「カレーを三つ」 (tiga porsi kari) dan 「お茶を三杯」 (tiga gelas teh).",
          en: "The text says 「カレーを三つ」 (three curries).",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s3-u04-haruka-invite",
    title: {
      id: "Pesan Ajakan dari Haruka",
      en: "An Invitation Message from Haruka",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ", "Raka"), s("さん、", "san,"), s("土曜日", "doyoubi", "どようび"), s("は", "wa"), s("暇", "hima", "ひま"), s("ですか。", "desu ka."),
      s("駅前", "Ekimae", "えきまえ"), s("の", "no"), s("本屋", "honya", "ほんや"), s("へ", "e"), s("買い物", "kaimono", "かいもの"), s("に", "ni"), s("行きませんか。", "ikimasen ka.", "いきませんか"),
      s("その", "Sono"), s("あと、", "ato,"), s("寿司", "sushi", "すし"), s("が", "ga"), s("食べたい", "tabetai", "たべたい"), s("です。", "desu."),
      s("わたし", "Watashi"), s("は", "wa"), s("魚", "sakana", "さかな"), s("の", "no"), s("寿司", "sushi", "すし"), s("が", "ga"), s("大好き", "daisuki", "だいすき"), s("です。", "desu."),
    ],
    translation: {
      id: "Raka, apakah kamu senggang hari Sabtu? Maukah pergi berbelanja ke toko buku di depan stasiun? Setelah itu, saya ingin makan sushi. Saya sangat suka sushi ikan.",
      en: "Raka, are you free on Saturday? Won't you go shopping at the bookstore in front of the station? After that, I want to eat sushi. I really love fish sushi.",
    },
    questions: [
      {
        id: "dokkai-n5-s3-u04-q1",
        type: "reading",
        prompt: {
          id: "Apa yang ingin dilakukan Haruka setelah berbelanja di toko buku?",
          en: "What does Haruka want to do after shopping at the bookstore?",
        },
        options: [
          { id: "a", label: { id: "Menonton film", en: "Watch a movie" } },
          { id: "b", label: { id: "Makan sushi", en: "Eat sushi" } },
          { id: "c", label: { id: "Minum kopi", en: "Drink coffee" } },
          { id: "d", label: { id: "Pergi ke taman", en: "Go to the park" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Haruka menulis 「そのあと、寿司が食べたいです」 (setelah itu ingin makan sushi).",
          en: "Haruka says she wants to eat sushi afterwards.",
        },
      },
    ],
  },
];
