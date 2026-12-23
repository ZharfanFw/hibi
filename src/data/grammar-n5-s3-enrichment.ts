import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

type GrammarEnrichment = Pick<
  GrammarEntry,
  "formation" | "commonMistakes" | "confusedWithIds" | "relatedIds" | "examples"
>;

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Pedagogical enrichment for Stage 3 (n5-s3) grammar patterns:
 * i-adj vs na-adj, 好き/きれい/有名 traps, いい irregular forms,
 * past tense, reasons, comparisons, counters, wants & invitations.
 */
export const GRAMMAR_N5_S3_ENRICHMENT: Readonly<Record<string, GrammarEnrichment>> = {
  "grammar-n5-i-adj": {
    formation: {
      id: "Positif: い-adj + です ｜ Negatif: 〜い → 〜くないです (pengecualian: いい → よくないです) ｜ + Nomina: い-adj + N",
      en: "Aff: i-adj + desu | Neg: drop い + 〜kunai desu (いい → よくないです) | + Noun: i-adj + N",
    },
    commonMistakes: [
      {
        wrong: "この本はいいじゃないです。 / いくないです。",
        right: "この本はよくないです。",
        explanation: {
          id: "いい adalah pengecualian: bentuk negatifnya よくないです (lampau: よかった / よくなかった), bukan いくない atau いいじゃない.",
          en: "いい is irregular: negative is よくないです (past: よかった / よくなかった).",
        },
      },
      {
        wrong: "おいしいのラーメン",
        right: "おいしいラーメン",
        explanation: {
          id: "Kata sifat-い langsung menempel ke kata benda tanpa partikel の atau な.",
          en: "i-Adjectives modify nouns directly without の or な.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-na-adj", "grammar-n5-i-adj-past"],
    relatedIds: ["grammar-n5-amari-zenzen-neg"],
    examples: [
      {
        segments: [s("この", "Kono"), s("ラーメン", "raamen"), s("は", "wa"), s("とても", "totemo"), s("おいしい", "oishii"), s("です。", "desu.")],
        translation: { id: "Ramen ini sangat enak.", en: "This ramen is very delicious." },
      },
      {
        segments: [s("今日", "Kyou", "きょう"), s("の", "no"), s("天気", "tenki", "てんき"), s("は", "wa"), s("よくない", "yokunai"), s("です。", "desu.")],
        translation: { id: "Cuaca hari ini tidak bagus.", en: "The weather is not good today." },
      },
      {
        segments: [s("広い", "Hiroi", "ひろい"), s("公園", "kouen", "こうえん"), s("で", "de"), s("散歩します。", "sanpo shimasu.", "さんぽします")],
        translation: { id: "Saya berjalan-jalan di taman yang luas.", en: "I take a walk in a spacious park." },
      },
    ],
  },
  "grammar-n5-na-adj": {
    formation: {
      id: "Positif: な-adj + です ｜ Negatif: な-adj + じゃないです / ではありません ｜ + Nomina: な-adj + な + N",
      en: "Aff: na-adj + desu | Neg: na-adj + ja nai desu / dewa arimasen | + Noun: na-adj + na + N",
    },
    commonMistakes: [
      {
        wrong: "きれい部屋 / きれくないです",
        right: "きれいな部屋 / きれいじゃないです",
        explanation: {
          id: "Hati-hati! きれい, 有名 (ゆうめい), dan 好き (すき) walau berakhiran bunyi i tetap kata sifat-な, jadi memakai な sebelum nomina dan じゃない untuk negatif.",
          en: "Watch out: きれい, 有名, and 好き are na-adjectives despite their spelling.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-i-adj", "grammar-n5-deshita-jyanakatta"],
    relatedIds: ["grammar-n5-ga-suki"],
    examples: [
      {
        segments: [s("京都", "Kyouto", "きょうと"), s("は", "wa"), s("有名な", "yuumei na", "ゆうめいな"), s("町", "machi", "まち"), s("です。", "desu.")],
        translation: { id: "Kyoto adalah kota yang terkenal.", en: "Kyoto is a famous city." },
      },
      {
        segments: [s("この", "Kono"), s("部屋", "heya", "へや"), s("は", "wa"), s("あまり", "amari"), s("静かじゃない", "shizuka ja nai", "しずかじゃない"), s("です。", "desu.")],
        translation: { id: "Kamar ini tidak begitu tenang.", en: "This room is not very quiet." },
      },
      {
        segments: [s("きれいな", "Kirei na"), s("花", "hana", "はな"), s("を", "o"), s("見ました。", "mimashita.", "みました")],
        translation: { id: "Saya melihat bunga yang indah.", en: "I saw pretty flowers." },
      },
    ],
  },
  "grammar-n5-i-adj-past": {
    formation: {
      id: "Lampau (+): 〜い → 〜かったです ｜ Lampau (-): 〜い → 〜くなかったです (いい → よかったです / よくなかったです)",
      en: "Past (+): 〜katta desu | Past (-): 〜kunakatta desu (いい → よかったです / よくなかったです)",
    },
    commonMistakes: [
      {
        wrong: "昨日、暑いです / 暑いでした。",
        right: "昨日、暑かったです。",
        explanation: {
          id: "Kata sifat-い tidak memakai でした untuk lampau! Ganti い menjadi かったです.",
          en: "Never attach でした to an i-adjective; replace い with かったです.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-deshita-jyanakatta", "grammar-n5-i-adj"],
    relatedIds: ["grammar-n5-kara-reason"],
    examples: [
      {
        segments: [s("昨日", "Kinou", "きのう"), s("は", "wa"), s("とても", "totemo"), s("暑かった", "atsukatta", "あつかった"), s("です。", "desu.")],
        translation: { id: "Kemarin sangat panas.", en: "Yesterday was very hot." },
      },
      {
        segments: [s("テスト", "Tesuto"), s("は", "wa"), s("難しくなかった", "muzukashikunakatta", "むずかしくなかった"), s("です。", "desu.")],
        translation: { id: "Tesnya tidak sulit.", en: "The test was not difficult." },
      },
      {
        segments: [s("旅行", "Ryokou", "りょこう"), s("の", "no"), s("天気", "tenki", "てんき"), s("は", "wa"), s("よかった", "yokatta"), s("です。", "desu.")],
        translation: { id: "Cuaca saat perjalanan kemarin bagus.", en: "The weather on the trip was good." },
      },
    ],
  },
  "grammar-n5-deshita-jyanakatta": {
    formation: {
      id: "N / な-adj + でした (lampau +) ｜ じゃなかったです / ではありませんでした (lampau -)",
      en: "N / na-adj + deshita (past +) | ja nakatta desu / dewa arimasen deshita (past -)",
    },
    commonMistakes: [
      {
        wrong: "昨日は暇かった です。",
        right: "昨日は暇でした。",
        explanation: {
          id: "Kata sifat-な dan kata benda memakai でした / じゃなかったです, bukan 〜かったです.",
          en: "Use でした / じゃなかったです for na-adjectives and nouns, never 〜かったです.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-i-adj-past", "grammar-n5-na-adj"],
    relatedIds: ["grammar-n5-masu-past"],
    examples: [
      {
        segments: [s("日曜日", "Nichiyoubi", "にちようび"), s("は", "wa"), s("暇", "hima", "ひま"), s("でした。", "deshita.")],
        translation: { id: "Hari Minggu kemarin saya senggang.", en: "I was free on Sunday." },
      },
      {
        segments: [s("先週", "Senshuu", "せんしゅう"), s("の", "no"), s("町", "machi", "まち"), s("は", "wa"), s("賑やかじゃなかった", "nigiyaka ja nakatta", "にぎやかじゃなかった"), s("です。", "desu.")],
        translation: { id: "Kota minggu lalu tidak ramai.", en: "The town was not lively last week." },
      },
    ],
  },
  "grammar-n5-kara-reason": {
    formation: {
      id: "Kalimat Alasan + から、Kalimat Hasil",
      en: "Reason clause + kara, Result clause",
    },
    commonMistakes: [
      {
        wrong: "寒いでしたから、コートを着ます。",
        right: "寒いですから / 寒かったから、コートを着ます。",
        explanation: {
          id: "Sebelum から jangan pakai 寒いでした; gunakan 寒いですから (sopan) atau 寒いから / 寒かったから.",
          en: "Use 〜いから / 〜かったですから before から, never 〜いでしたから.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-kara-made"],
    relatedIds: ["grammar-n5-i-adj-past"],
    examples: [
      {
        segments: [s("暑い", "Atsui", "あつい"), s("から、", "kara,"), s("冷たい", "tsumetai", "つめたい"), s("お茶", "ocha", "おちゃ"), s("を", "o"), s("飲みます。", "nomimasu.", "のみます")],
        translation: { id: "Karena panas, saya minum teh dingin.", en: "Because it is hot, I drink cold tea." },
      },
      {
        segments: [s("仕事", "Shigoto", "しごと"), s("が", "ga"), s("忙しい", "isogashii", "いそがしい"), s("ですから、", "desu kara,"), s("行けません。", "ikemasen.", "いけません")],
        translation: { id: "Karena pekerjaan sibuk, saya tidak bisa pergi.", en: "Because work is busy, I cannot go." },
      },
    ],
  },
  "grammar-n5-ga-furu": {
    formation: {
      id: "雨 (hujan) / 雪 (salju) + が 降ります",
      en: "ame (rain) / yuki (snow) + ga furimasu",
    },
    commonMistakes: [
      {
        wrong: "雨が来ます。",
        right: "雨が降ります。",
        explanation: {
          id: "Untuk turun hujan atau salju, bahasa Jepang selalu memakai kata kerja 降ります (ふります) dengan partikel が.",
          en: "Always use が降ります for rain or snow falling.",
        },
      },
    ],
    relatedIds: ["grammar-n5-kara-reason"],
    examples: [
      {
        segments: [s("今日", "Kyou", "きょう"), s("の", "no"), s("午後", "gogo", "ごご"), s("、", ","), s("雨", "ame", "あめ"), s("が", "ga"), s("降ります。", "furimasu.", "ふります")],
        translation: { id: "Siang ini akan turun hujan.", en: "It will rain this afternoon." },
      },
      {
        segments: [s("冬", "Fuyu", "ふゆ"), s("に", "ni"), s("雪", "yuki", "ゆき"), s("が", "ga"), s("降りました。", "furimashita.", "ふりました")],
        translation: { id: "Pada musim dingin turun salju.", en: "It snowed in winter." },
      },
    ],
  },
  "grammar-n5-yori-houga": {
    formation: {
      id: "A は B より + Adj です ｜ B より A の方が + Adj です",
      en: "A wa B yori + Adj desu | B yori A no hou ga + Adj desu",
    },
    commonMistakes: [
      {
        wrong: "電車がバスより速いの方がです。",
        right: "バスより電車の方が速いです。",
        explanation: {
          id: "より mengikuti pembanding ('daripada B'), sedangkan の方が mengikuti pilihan yang unggul ('A yang lebih...').",
          en: "Attach より to the baseline item and の方が to the higher-ranked item.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-no-naka-de"],
    relatedIds: ["grammar-n5-i-adj"],
    examples: [
      {
        segments: [s("夏", "Natsu", "なつ"), s("より", "yori"), s("秋", "aki", "あき"), s("の", "no"), s("方", "hou", "ほう"), s("が", "ga"), s("涼しい", "suzushii", "すずしい"), s("です。", "desu.")],
        translation: { id: "Musim gugur lebih sejuk daripada musim panas.", en: "Autumn is cooler than summer." },
      },
      {
        segments: [s("この", "Kono"), s("カレー", "karee"), s("は", "wa"), s("昨日", "kinou", "きのう"), s("の", "no"), s("カレー", "karee"), s("より", "yori"), s("辛い", "karai", "からい"), s("です。", "desu.")],
        translation: { id: "Kari ini lebih pedas daripada kari kemarin.", en: "This curry is spicier than yesterday's curry." },
      },
    ],
  },
  "grammar-n5-no-naka-de": {
    formation: {
      id: "Kategori + の中で + Pilihan / Kata Tanya + が 一番 + Adj です",
      en: "Category + no naka de + Option / Question word + ga ichiban + Adj desu",
    },
    commonMistakes: [
      {
        wrong: "季節の中でどれが好きですか。(kurang 一番)",
        right: "季節の中でいつ / どれが一番好きですか。",
        explanation: {
          id: "Untuk superlatif ('paling ... di antara'), selalu pasangkan の中で dengan が一番.",
          en: "Pair の中で with が一番 for superlative comparisons.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-yori-houga"],
    relatedIds: ["grammar-n5-ga-suki"],
    examples: [
      {
        segments: [s("日本", "Nihon", "にほん"), s("の", "no"), s("食べ物", "tabemono", "たべもの"), s("の", "no"), s("中で", "naka de", "なかで"), s("寿司", "sushi", "すし"), s("が", "ga"), s("一番", "ichiban", "いちばん"), s("好き", "suki", "すき"), s("です。", "desu.")],
        translation: { id: "Di antara makanan Jepang, saya paling suka sushi.", en: "Among Japanese foods, I like sushi the most." },
      },
      {
        segments: [s("一年", "Ichinen", "いちねん"), s("の", "no"), s("中で", "naka de", "なかで"), s("冬", "fuyu", "ふゆ"), s("が", "ga"), s("一番", "ichiban", "いちばん"), s("寒い", "samui", "さむい"), s("です。", "desu.")],
        translation: { id: "Dalam satu tahun, musim dingin yang paling dingin.", en: "Winter is the coldest season of the year." },
      },
    ],
  },
  "grammar-n5-counter-basic": {
    formation: {
      id: "N + を + Angka + Satuan (つ/人/本/枚/台/回) + V",
      en: "Noun + o + Number + Counter (つ/人/本/枚/台/回) + Verb",
    },
    commonMistakes: [
      {
        wrong: "りんごを三つ買いました → りんごをさんつ買いました",
        right: "りんごを三つ (みっつ) 買いました。 / コーヒーを二杯 (にはい) 飲みます。",
        explanation: {
          id: "Satuan つ memakai hitungan asli Jepang (ひとつ〜とお), sedangkan 人 (ひとり/ふたり/さんにん), 本 (いっぽん/さんぼん), 枚 (いちまい), 台 (いちだい), 回 (いっかい) punya perubahan bunyi tertentu.",
          en: "Remember irregular readings like 一人(ひとり), 二人(ふたり), 一本(いっぽん), 三本(さんぼん), and 一回(いっかい).",
        },
      },
    ],
    relatedIds: ["grammar-n5-wo-kudasai"],
    examples: [
      {
        segments: [s("コーヒー", "Koohii"), s("を", "o"), s("二つ", "futatsu", "ふたつ"), s("ください。", "kudasai.")],
        translation: { id: "Tolong dua kopi.", en: "Two coffees, please." },
      },
      {
        segments: [s("ペン", "Pen"), s("を", "o"), s("三本", "sanbon", "さんぼん"), s("と", "to"), s("紙", "kami", "かみ"), s("を", "o"), s("二枚", "nimai", "にまい"), s("買いました。", "kaimashita.", "かいました")],
        translation: { id: "Saya membeli tiga batang pulpen dan dua lembar kertas.", en: "I bought three pens and two sheets of paper." },
      },
      {
        segments: [s("一週間", "Isshuukan", "いっしゅうかん"), s("に", "ni"), s("二回", "nikai", "にかい"), s("プール", "puuru"), s("へ", "e"), s("行きます。", "ikimasu.", "いきます")],
        translation: { id: "Saya pergi ke kolam renang dua kali seminggu.", en: "I go to the pool twice a week." },
      },
    ],
  },
  "grammar-n5-ga-suki": {
    formation: {
      id: "Orang は + Hal + が 好きです / 嫌いです / 上手です / 下手です",
      en: "Person wa + Thing + ga suki / kirai / jouzu / heta desu",
    },
    commonMistakes: [
      {
        wrong: "わたしは寿司を好きです。 / 好きくないです。",
        right: "わたしは寿司が好きです。 / 好きじゃないです。",
        explanation: {
          id: "Objek kesukaan/kemahiran memakai partikel が (bukan を). 好き/嫌い/上手/下手 semua adalah kata sifat-な.",
          en: "Always mark the liked/skilled item with が, never を. All four are na-adjectives.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-i-adj", "grammar-n5-tai-form"],
    relatedIds: ["grammar-n5-na-adj", "grammar-n5-no-naka-de"],
    examples: [
      {
        segments: [s("ハルカ", "Haruka"), s("は", "wa"), s("甘い", "amai", "あまい"), s("もの", "mono"), s("が", "ga"), s("大好き", "daisuki", "だいすき"), s("です。", "desu.")],
        translation: { id: "Haruka sangat suka makanan manis.", en: "Haruka loves sweet things." },
      },
      {
        segments: [s("シティ", "Siti"), s("さん", "san"), s("は", "wa"), s("料理", "ryouri", "りょうり"), s("が", "ga"), s("上手", "jouzu", "じょうず"), s("です。", "desu.")],
        translation: { id: "Siti pandai memasak.", en: "Siti is good at cooking." },
      },
    ],
  },
  "grammar-n5-tai-form": {
    formation: {
      id: "V-ます (buang ます) + たいです ｜ Negatif: 〜たくないです ｜ Lampau: 〜たかったです",
      en: "V-stem + tai desu | Neg: 〜takunai desu | Past: 〜takatta desu",
    },
    commonMistakes: [
      {
        wrong: "日本へ行くたいです。",
        right: "日本へ行きたいです。",
        explanation: {
          id: "Tempelkan たい ke bentuk stem-ます (行き + たい), bukan bentuk kamus. Bentuk 〜たい berubah seperti kata sifat-い.",
          en: "Attach たい to the masu-stem (行き), not dictionary form. 〜たい conjugates like an i-adjective.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-hoshii"],
    relatedIds: ["grammar-n5-i-adj", "grammar-n5-ni-purpose"],
    examples: [
      {
        segments: [s("今日", "Kyou", "きょう"), s("は", "wa"), s("寿司", "sushi", "すし"), s("が", "ga"), s("食べたい", "tabetai", "たべたい"), s("です。", "desu.")],
        translation: { id: "Hari ini saya ingin makan sushi.", en: "Today I want to eat sushi." },
      },
      {
        segments: [s("週末", "Shuumatsu", "しゅうまつ"), s("に", "ni"), s("映画", "eiga", "えいが"), s("を", "o"), s("見たい", "mitai", "みたい"), s("です。", "desu.")],
        translation: { id: "Akhir pekan saya ingin menonton film.", en: "I want to watch a movie on the weekend." },
      },
    ],
  },
  "grammar-n5-hoshii": {
    formation: {
      id: "Benda + が 欲しいです (ingin memiliki benda) ｜ Negatif: 欲しくないです",
      en: "Noun + ga hoshii desu (want a thing) | Neg: hoshikunai desu",
    },
    commonMistakes: [
      {
        wrong: "寿司を欲しいです。 / 食べる欲しいです。",
        right: "新しいカメラが欲しいです。 / 寿司が食べたいです。",
        explanation: {
          id: "欲しい hanya untuk menginginkan BENDA (+ が). Untuk keinginan melakukan AKSI gunakan 〜たい.",
          en: "Use 欲しい (+ が) only for nouns; use 〜たい for wanting to do an action.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-tai-form"],
    relatedIds: ["grammar-n5-i-adj"],
    examples: [
      {
        segments: [s("わたし", "Watashi"), s("は", "wa"), s("新しい", "atarashii", "あたらしい"), s("傘", "kasa", "かさ"), s("が", "ga"), s("欲しい", "hoshii", "ほしい"), s("です。", "desu.")],
        translation: { id: "Saya ingin payung baru.", en: "I want a new umbrella." },
      },
      {
        segments: [s("大きい", "Ookii", "おおきい"), s("かばん", "kaban"), s("は", "wa"), s("欲しくない", "hoshikunai", "ほしくない"), s("です。", "desu.")],
        translation: { id: "Saya tidak ingin tas besar.", en: "I do not want a big bag." },
      },
    ],
  },
  "grammar-n5-mashou": {
    formation: {
      id: "V-stem + ましょう (ayo!) ｜ V-stem + ましょうか (bagaimana kalau kita / saya bantu?)",
      en: "V-stem + mashou (let's!) | V-stem + mashou ka (shall we / shall I?)",
    },
    commonMistakes: [
      {
        wrong: "一緒に行くましょう。",
        right: "一緒に行きましょう。",
        explanation: {
          id: "Ganti 〜ます langsung menjadi 〜ましょう (bukan menempel pada bentuk kamus).",
          en: "Replace 〜ます with 〜ましょう directly on the masu-stem.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-masen-ka"],
    relatedIds: ["grammar-n5-tai-form"],
    examples: [
      {
        segments: [s("駅前", "Ekimae", "えきまえ"), s("の", "no"), s("喫茶店", "kissaten", "きっさてん"), s("で", "de"), s("会いましょう。", "aimashou.", "あいましょう")],
        translation: { id: "Mari bertemu di kafe depan stasiun.", en: "Let's meet at the café in front of the station." },
      },
      {
        segments: [s("少し", "Sukoshi", "すこし"), s("休みましょうか。", "yasumimashou ka.", "やすみましょうか")],
        translation: { id: "Bagaimana kalau kita istirahat sebentar?", en: "Shall we take a short rest?" },
      },
    ],
  },
  "grammar-n5-masen-ka": {
    formation: {
      id: "V-stem + ませんか (maukah Anda ... bersama?)",
      en: "V-stem + masen ka (won't you ... with me?)",
    },
    commonMistakes: [
      {
        wrong: "はい、行きません。(menolak dengan はい)",
        right: "いいですね、行きましょう。 / ちょっと…(menolak halus)",
        explanation: {
          id: "〜ませんか adalah ajakan sopan, bukan pertanyaan negatif literal. Terima dengan いいですね / 行きましょう.",
          en: "〜ませんか is a polite invitation; accept with いいですね or decline softly with ちょっと…",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-mashou"],
    relatedIds: ["grammar-n5-ni-purpose"],
    examples: [
      {
        segments: [s("土曜日", "Doyoubi", "どようび"), s("、", ","), s("一緒に", "issho ni", "いっしょに"), s("映画", "eiga", "えいが"), s("を", "o"), s("見ませんか。", "mimasen ka.", "みませんか")],
        translation: { id: "Maukah menonton film bersama hari Sabtu?", en: "Won't you watch a movie together on Saturday?" },
      },
      {
        segments: [s("昼ご飯", "Hirugohan", "ひるごはん"), s("を", "o"), s("食べに行きませんか。", "tabe ni ikimasen ka.", "たべにいきませんか")],
        translation: { id: "Maukah pergi makan siang?", en: "Won't you go get lunch?" },
      },
    ],
  },
  "grammar-n5-ni-purpose": {
    formation: {
      id: "Tempat + へ/に + [V-stem / N aktivitas] + に + 行きます/来ます/帰ります",
      en: "Place + e/ni + [V-stem / action noun] + ni + ikimasu / kimasu / kaerimasu",
    },
    commonMistakes: [
      {
        wrong: "映画を見るに行きます。",
        right: "映画を見に行きます。",
        explanation: {
          id: "Gunakan V-stem (見, 食べ, 買い) atau kata benda aktivitas (買い物, 勉強) sebelum に 行きます.",
          en: "Attach に to the masu-stem or action noun before a motion verb.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ni-iku"],
    relatedIds: ["grammar-n5-tai-form", "grammar-n5-masen-ka"],
    examples: [
      {
        segments: [s("本屋", "Honya", "ほんや"), s("へ", "e"), s("辞書", "jisho", "じしょ"), s("を", "o"), s("買い", "kai", "かい"), s("に", "ni"), s("行きます。", "ikimasu.", "いきます")],
        translation: { id: "Saya pergi ke toko buku untuk membeli kamus.", en: "I go to the bookstore to buy a dictionary." },
      },
      {
        segments: [s("ハルカ", "Haruka"), s("と", "to"), s("買い物", "kaimono", "かいもの"), s("に", "ni"), s("行きました。", "ikimashita.", "いきました")],
        translation: { id: "Saya pergi berbelanja bersama Haruka.", en: "I went shopping with Haruka." },
      },
    ],
  },
  "grammar-n5-amari-zenzen-neg": {
    formation: {
      id: "あまり (tidak begitu) / 全然 (sama sekali tidak) + Negatif",
      en: "amari (not very) / zenzen (not at all) + Negative",
    },
    commonMistakes: [
      {
        wrong: "この本はあまり面白いです。",
        right: "この本はあまり面白くないです。",
        explanation: {
          id: "あまり dan 全然 wajib berpasangan dengan bentuk negatif (〜くない / 〜じゃない / 〜ません).",
          en: "Always pair あまり and 全然 with a negative predicate.",
        },
      },
    ],
    relatedIds: ["grammar-n5-i-adj", "grammar-n5-na-adj"],
    examples: [
      {
        segments: [s("この", "Kono"), s("部屋", "heya", "へや"), s("は", "wa"), s("あまり", "amari"), s("広くない", "hirokunai", "ひろくない"), s("です。", "desu.")],
        translation: { id: "Kamar ini tidak begitu luas.", en: "This room is not very spacious." },
      },
      {
        segments: [s("昨日", "Kinou", "きのう"), s("は", "wa"), s("全然", "zenzen", "ぜんぜん"), s("寒くなかった", "samukunakatta", "さむくなかった"), s("です。", "desu.")],
        translation: { id: "Kemarin sama sekali tidak dingin.", en: "Yesterday was not cold at all." },
      },
    ],
  },
  "grammar-n5-wa-ga-desu": {
    formation: {
      id: "N1 (topik) は N2 (bagian/atribut) が + Kata Sifat / です",
      en: "N1 (topic) wa N2 (feature/part) ga + Adjective / desu",
    },
    commonMistakes: [
      {
        wrong: "ハルカさんは髪は長いです。",
        right: "ハルカさんは髪が長いです。",
        explanation: {
          id: "Saat menjelaskan ciri atau bagian dari suatu topik (rambut, mata, suasana, dll.), gunakan は untuk topik utama dan が untuk atribut yang dijelaskan.",
          en: "Use は for the overall topic and が for the specific feature being described.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-wa-desu", "grammar-n5-i-adj"],
    relatedIds: ["grammar-n5-na-adj"],
    examples: [
      {
        segments: [s("ハルカさん", "Haruka-san"), s("は", "wa"), s("髪", "kami", "かみ"), s("が", "ga"), s("長い", "nagai", "ながい"), s("です。", "desu.")],
        translation: { id: "Rambut Haruka panjang.", en: "Haruka has long hair." },
      },
      {
        segments: [s("この", "Kono"), s("町", "machi", "まち"), s("は", "wa"), s("食べ物", "tabemono", "たべもの"), s("が", "ga"), s("おいしい", "oishii"), s("です。", "desu.")],
        translation: { id: "Kota ini makanannya enak.", en: "This town has delicious food." },
      },
    ],
  },
  "grammar-n5-naru-change": {
    formation: {
      id: "い-adj: 〜い → 〜くなります ｜ な-adj / Nomina: 〜になります",
      en: "i-adj: 〜i → 〜ku narimasu | na-adj / Noun: 〜ni narimasu",
    },
    commonMistakes: [
      {
        wrong: "だんだん寒いのになります。",
        right: "だんだん寒くなります。",
        explanation: {
          id: "Untuk kata sifat-い, ubah akhiran い menjadi く lalu tambahkan なります; jangan memakai に.",
          en: "Change the final い of i-adjectives to く before なります instead of using に.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-i-adj", "grammar-n5-na-adj"],
    relatedIds: ["grammar-n5-yori-houga"],
    examples: [
      {
        segments: [s("だんだん", "Dandan"), s("涼しく", "suzushiku", "すずしく"), s("なりました。", "narimashita.")],
        translation: { id: "Udara berangsur-angsur menjadi sejuk.", en: "It gradually became cool." },
      },
      {
        segments: [s("部屋", "Heya", "へや"), s("が", "ga"), s("きれいに", "kirei ni"), s("なりました。", "narimashita.")],
        translation: { id: "Kamarnya menjadi bersih.", en: "The room became clean." },
      },
    ],
  },
  "grammar-n5-sugiru-too": {
    formation: {
      id: "V-ます (buang ます) + すぎる ｜ い-adj (buang い) + すぎる ｜ な-adj + すぎる",
      en: "V-masu stem + sugiru | i-adj stem + sugiru | na-adj + sugiru",
    },
    commonMistakes: [
      {
        wrong: "このスープは熱いですぎます。",
        right: "このスープは熱すぎます。",
        explanation: {
          id: "Buang akhiran い pada kata sifat-い (atau ます pada kata kerja) sebelum menempelkan すぎる; jangan sisipkan です.",
          en: "Drop the final い (or ます) before attaching すぎる; never include です.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-i-adj", "grammar-n5-na-adj"],
    relatedIds: ["grammar-n5-amari-zenzen-neg"],
    examples: [
      {
        segments: [s("昨日", "Kinou", "きのう"), s("は", "wa"), s("食べすぎました。", "tabesugimashita.", "たべすぎました")],
        translation: { id: "Kemarin saya makan terlalu banyak.", en: "Yesterday I ate too much." },
      },
      {
        segments: [s("この", "Kono"), s("ラーメン", "raamen"), s("は", "wa"), s("辛すぎます。", "karasugimasu.", "からすぎます")],
        translation: { id: "Ramen ini terlalu pedas.", en: "This ramen is too spicy." },
      },
    ],
  },
};
