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
 * Pedagogical enrichment for Stage 4A (n5-s4-u01..u03) grammar patterns:
 * te-form conjugation engine (Group 1/2/3 + 行く exception),
 * polite requests & directions, sequential actions,
 * 〜ています (progressive vs resulting state), and 知っています vs 分かります.
 */
export const GRAMMAR_N5_S4_ENRICHMENT: Readonly<Record<string, GrammarEnrichment>> = {
  "grammar-n5-te-form-sequence": {
    formation: {
      id: "Rumus 〜て — Grup 1: う・つ・る → 〜って ｜ む・ぶ・ぬ → 〜んで ｜ く → 〜いて (pengecualian: 行く → 行って) ｜ ぐ → 〜いで ｜ す → 〜して ‖ Grup 2 (ichidan): buang る → 〜て ‖ Grup 3: する → して, 来る → 来て (きて). Rangkai aksi: V1-て、V2-て、V3。",
      en: "Te-form rules — Group 1: う/つ/る → って | む/ぶ/ぬ → んで | く → いて (exception: 行く → 行って) | ぐ → いで | す → して || Group 2: drop る → て || Group 3: する → して, 来る → 来て. Sequence: V1-te, V2-te, V3.",
    },
    commonMistakes: [
      {
        wrong: "駅へ行いて、友だちに会います。",
        right: "駅へ行って、友だちに会います。",
        explanation: {
          id: "Pengecualian paling penting di N5! 行く (いく) berakhiran く tetapi bentuk 〜て-nya adalah 行って (いって), bukan 行いて.",
          en: "Key N5 exception: 行く conjugates to 行って (itte), never 行いて.",
        },
      },
      {
        wrong: "部屋に入て、靴を脱ぎます。",
        right: "部屋に入って、靴を脱ぎます。",
        explanation: {
          id: "Hati-hati kata kerja Grup 1 yang berakhiran いる/える seperti 入る (はいる), 切る (きる), 帰る (かえる). Bentuk 〜て-nya memakai 〜って (入って, 切って, 帰って).",
          en: "Watch out for Group 1 verbs ending in -iru/-eru like 入る, 切る, and 帰る: they take 〜って.",
        },
      },
      {
        wrong: "朝起きて、顔を洗って、ごはんを食べました。（bila maksudnya hanya lampau di akhir）",
        right: "朝起きて、顔を洗って、ごはんを食べました。",
        explanation: {
          id: "Pada rangkaian V1-て、V2-て、V3, kala waktu (lampau/sekarang/ajakan) hanya ditentukan oleh kata kerja terakhir (V3). Jangan mengubah V1 atau V2 menjadi 〜た.",
          en: "In a 〜て chain, tense is set solely by the final verb.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-kudasai-direction", "grammar-n5-te-imasu-progressive"],
    relatedIds: ["grammar-n5-te-imasu-state"],
    examples: [
      {
        segments: [
          s("朝", "Asa", "あさ"),
          s("、窓", "mado", "まど"),
          s("を", "o"),
          s("開けて", "akete", "あけて"),
          s("、電気", "denki", "でんき"),
          s("を", "o"),
          s("つけました。", "tsukemashita."),
        ],
        translation: {
          id: "Pagi hari saya membuka jendela, lalu menyalakan lampu.",
          en: "In the morning I opened the window and turned on the light.",
        },
      },
      {
        segments: [
          s("コンビニ", "Konbini"),
          s("へ", "e"),
          s("行って", "itte", "いって"),
          s("、お金", "okane", "おかね"),
          s("を", "o"),
          s("払って", "haratte", "はらって"),
          s("、パン", "pan"),
          s("を", "o"),
          s("買いました。", "kaimashita.", "かいました"),
        ],
        translation: {
          id: "Saya pergi ke minimarket, membayar uang, lalu membeli roti.",
          en: "I went to the convenience store, paid, and bought bread.",
        },
      },
      {
        segments: [
          s("タクシー", "Takushii"),
          s("を", "o"),
          s("呼んで", "yonde", "よんで"),
          s("、急いで", "isoide", "いそいで"),
          s("駅", "eki", "えき"),
          s("へ", "e"),
          s("行きます。", "ikimasu.", "いきます"),
        ],
        translation: {
          id: "Saya memanggil taksi, lalu bergegas pergi ke stasiun.",
          en: "I call a taxi and hurry to the station.",
        },
      },
    ],
  },
  "grammar-n5-te-kudasai-direction": {
    formation: {
      id: "Permintaan sopan: V-て + ください ｜ Arah jalan: [Jalan/Jembatan/Tikungan] を + まっすぐ行って / 右・左へ曲がって / 渡って + ください",
      en: "Polite request: V-te + kudasai | Directions: [street/bridge/corner] を + go straight / turn right-left / cross + kudasai",
    },
    commonMistakes: [
      {
        wrong: "この道にまっすぐ行ってください。",
        right: "この道をまっすぐ行ってください。",
        explanation: {
          id: "Saat melewati atau menyusuri jalan, jembatan, atau sudut untuk berbelok (行く・渡る・曲がる), gunakan partikel を, bukan に.",
          en: "Use を (not に) for the path, bridge, or corner traversed with 行く, 渡る, or 曲がる.",
        },
      },
      {
        wrong: "窓を開けください。",
        right: "窓を開けてください。",
        explanation: {
          id: "ください menempel pada bentuk 〜て (開けてください), bukan bentuk 〜ます (開けます) atau stem (開け).",
          en: "Attach ください to the 〜て form, never the stem alone.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-form-sequence", "grammar-n5-wo-kudasai"],
    relatedIds: ["grammar-n5-ni-iku"],
    examples: [
      {
        segments: [
          s("この", "Kono"),
          s("通り", "toori", "とおり"),
          s("を", "o"),
          s("まっすぐ", "massugu"),
          s("行って", "itte", "いって"),
          s("ください。", "kudasai."),
        ],
        translation: {
          id: "Silakan jalan lurus mengikuti jalan besar ini.",
          en: "Please go straight along this street.",
        },
      },
      {
        segments: [
          s("二つ目", "Futatsume", "ふたつめ"),
          s("の", "no"),
          s("信号", "shingou", "しんごう"),
          s("を", "o"),
          s("右", "migi", "みぎ"),
          s("へ", "e"),
          s("曲がって", "magatte", "まがって"),
          s("ください。", "kudasai."),
        ],
        translation: {
          id: "Silakan belok kanan di lampu lalu lintas kedua.",
          en: "Please turn right at the second traffic light.",
        },
      },
      {
        segments: [
          s("橋", "Hashi", "はし"),
          s("を", "o"),
          s("渡って", "watatte", "わたって"),
          s("、角", "kado", "かど"),
          s("の", "no"),
          s("地図", "chizu", "ちず"),
          s("を", "o"),
          s("見て", "mite", "みて"),
          s("ください。", "kudasai."),
        ],
        translation: {
          id: "Silakan seberangi jembatan lalu lihat peta di sudut jalan.",
          en: "Please cross the bridge and check the map on the corner.",
        },
      },
    ],
  },
  "grammar-n5-te-imasu-progressive": {
    formation: {
      id: "Aksi sedang berlangsung: V-て + います ｜ Negatif: V-て + いません ｜ Pertanyaan: 今、何をしていますか。",
      en: "Ongoing action: V-te + imasu | Neg: V-te + imasen | Question: What are you doing now?",
    },
    commonMistakes: [
      {
        wrong: "今、図書館で勉強します。（bila maksudnya sedang terjadi sekarang）",
        right: "今、図書館で勉強しています。",
        explanation: {
          id: "Bentuk 〜ます menyatakan kebiasaan atau rencana masa depan. Untuk aksi yang sedang terjadi saat berbicara (sekarang/今), wajib gunakan 〜ています.",
          en: "Plain 〜ます expresses habits or future actions. Use 〜ています for actions happening right now.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-imasu-state"],
    relatedIds: ["grammar-n5-te-form-sequence"],
    examples: [
      {
        segments: [
          s("今", "Ima", "いま"),
          s("、ラカ", "Raka"),
          s("は", "wa"),
          s("図書館", "toshokan", "としょかん"),
          s("で", "de"),
          s("本", "hon", "ほん"),
          s("を", "o"),
          s("読んで", "yonde", "よんで"),
          s("います。", "imasu."),
        ],
        translation: {
          id: "Sekarang Raka sedang membaca buku di perpustakaan.",
          en: "Right now Raka is reading a book in the library.",
        },
      },
      {
        segments: [
          s("シティ", "Siti"),
          s("さん", "san"),
          s("は", "wa"),
          s("ケンジ", "Kenji"),
          s("さん", "san"),
          s("と", "to"),
          s("話して", "hanashite", "はなして"),
          s("います。", "imasu."),
        ],
        translation: {
          id: "Siti sedang berbicara dengan Kenji.",
          en: "Siti is talking with Kenji.",
        },
      },
      {
        segments: [
          s("デパート", "Depaato"),
          s("の", "no"),
          s("入口", "iriguchi", "いりぐち"),
          s("で", "de"),
          s("待って", "matte", "まって"),
          s("います。", "imasu."),
        ],
        translation: {
          id: "Saya sedang menunggu di pintu masuk toserba.",
          en: "I am waiting at the department store entrance.",
        },
      },
    ],
  },
  "grammar-n5-te-imasu-state": {
    formation: {
      id: "Keadaan hasil/status/pakaian: V(perubahan)-て + います ｜ Contoh kata kerja status: 住む→住んでいる, 結婚する→結婚している, 着る→着ている, 履く→履いている, かぶる→かぶっている, かける→かけている, 知る→知っている",
      en: "Resulting state / wearing: V-te + imasu (e.g., 住んでいます, 結婚しています, 着ています, 履いています, かぶっています, かけています, 知っています)",
    },
    commonMistakes: [
      {
        wrong: "東京に住みます。（bila maksudnya saat ini tinggal di Tokyo）",
        right: "東京に住んでいます。",
        explanation: {
          id: "Dalam bahasa Jepang, tinggal di suatu tempat, status menikah, dan sedang mengenakan pakaian/kacamata dianggap keadaan hasil yang terus berlangsung, jadi memakai 〜ています.",
          en: "Living somewhere, being married, and wearing clothes/glasses are expressed as resulting states with 〜ています.",
        },
      },
      {
        wrong: "シャツを履いています。 / 靴を着ています。",
        right: "シャツを着ています。 / 靴を履いています。",
        explanation: {
          id: "Kata kerja 'memakai' dibedakan menurut area tubuh: 着る (baju atas), 履く (celana/rok/sepatu/kaus kaki), かぶる (topi), かける (kacamata).",
          en: "Japanese separates 'wear' verbs by body area: 着る (upper), 履く (lower/shoes), かぶる (hat), かける (glasses).",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-imasu-progressive", "grammar-n5-no-koto-ga-wakaru"],
    relatedIds: ["grammar-n5-te-form-sequence"],
    examples: [
      {
        segments: [
          s("わたし", "Watashi"),
          s("は", "wa"),
          s("駅", "eki", "えき"),
          s("の", "no"),
          s("近く", "chikaku", "ちかく"),
          s("に", "ni"),
          s("住んで", "sunde", "すんで"),
          s("います。", "imasu."),
        ],
        translation: {
          id: "Saya tinggal di dekat stasiun.",
          en: "I live near the station.",
        },
      },
      {
        segments: [
          s("ハルカ", "Haruka"),
          s("は", "wa"),
          s("白い", "shiroi", "しろい"),
          s("シャツ", "shatsu"),
          s("と", "to"),
          s("長い", "nagai", "ながい"),
          s("スカート", "sukaato"),
          s("を", "o"),
          s("着たり履いたりしています。", "kitari haitari shite imasu."),
        ],
        translation: {
          id: "Haruka sering memakai kemeja putih dan rok panjang.",
          en: "Haruka wears a white shirt and a long skirt.",
        },
      },
      {
        segments: [
          s("ケンジ", "Kenji"),
          s("さん", "san"),
          s("は", "wa"),
          s("眼鏡", "megane", "めがね"),
          s("を", "o"),
          s("かけて", "kakete"),
          s("います。", "imasu."),
        ],
        translation: {
          id: "Kenji memakai kacamata.",
          en: "Kenji wears glasses.",
        },
      },
    ],
  },
  "grammar-n5-no-koto-ga-wakaru": {
    formation: {
      id: "Mengetahui fakta/orang: N を 知っています ｜ Negatif: N を 知りません（bukan 知っていません！） ‖ Memahami makna/bahasa: N が 分かります ｜ Negatif: N が 分かりません",
      en: "Knowing facts/people: N を 知っています | Neg: N を 知りません (NOT 知っていません!) || Understanding: N が 分かります | Neg: N が 分かりません",
    },
    commonMistakes: [
      {
        wrong: "いいえ、知っていません。",
        right: "いいえ、知りません。",
        explanation: {
          id: "Jebakan klasik N5! Bentuk positif 'tahu' adalah 知っています, tetapi bentuk negatifnya WAJIB 知りません, bukan 知っていません.",
          en: "Classic N5 trap: affirmative is 知っています, but negative is 知りません (never 知っていません).",
        },
      },
      {
        wrong: "日本語を知っています。（bila maksudnya bisa memahami bahasa Jepang）",
        right: "日本語が分かります。",
        explanation: {
          id: "Gunakan 分かります (partikel が) untuk kemampuan memahami bahasa atau penjelasan; gunakan 知っています (partikel を) untuk mengetahui fakta, alamat, nomor telepon, atau mengenal seseorang.",
          en: "Use が 分かります for comprehension/languages and を 知っています for knowing facts or people.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-imasu-state"],
    relatedIds: ["grammar-n5-te-imasu-progressive"],
    examples: [
      {
        segments: [
          s("新しい", "Atarashii", "あたらしい"),
          s("会社", "kaisha", "かいしゃ"),
          s("の", "no"),
          s("住所", "juusho", "じゅうしょ"),
          s("を", "o"),
          s("知って", "shitte", "しって"),
          s("いますか。", "imasu ka."),
        ],
        translation: {
          id: "Apakah Anda tahu alamat perusahaan yang baru?",
          en: "Do you know the address of the new company?",
        },
      },
      {
        segments: [
          s("いいえ", "Iie"),
          s("、知りません。", "shirimasen.", "しりません"),
          s("地図", "Chizu", "ちず"),
          s("を", "o"),
          s("見て", "mite", "みて"),
          s("ください。", "kudasai."),
        ],
        translation: {
          id: "Tidak, saya tidak tahu. Silakan lihat peta.",
          en: "No, I do not know. Please check the map.",
        },
      },
      {
        segments: [
          s("この", "Kono"),
          s("漢字", "kanji", "かんじ"),
          s("の", "no"),
          s("意味", "imi", "いみ"),
          s("が", "ga"),
          s("分かりますか。", "wakarimasu ka.", "わかりますか"),
        ],
        translation: {
          id: "Apakah Anda mengerti arti kanji ini?",
          en: "Do you understand the meaning of this kanji?",
        },
      },
    ],
  },
};
