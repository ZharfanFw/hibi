import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

type GrammarEnrichment = Pick<
  GrammarEntry,
  "formation" | "commonMistakes" | "confusedWithIds" | "relatedIds" | "examples" | "isBridge"
>;

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Pedagogical enrichment for Stage 5 (n5-s5-u01..u04) grammar patterns:
 * plain forms & register shifting, time clauses (前に/後で/てから/とき/ながら),
 * opinions/quotes/〜んです/〜たり〜たり/〜たことがある, and N5→N4 Bridge Patterns.
 */
export const GRAMMAR_N5_S5_ENRICHMENT: Readonly<Record<string, GrammarEnrichment>> = {
  "grammar-n5-plain-form-verbs": {
    formation: {
      id: "Konversi sopan → biasa: V-ます → V-kamus ｜ V-ません → V-ない ｜ V-ました → V-た ｜ V-ませんでした → V-なかった. Untuk kata benda & な-adj: です → だ ｜ じゃありません → じゃない ｜ でした → だった. Untuk い-adj: hapus です saja (高いです → 高い).",
      en: "Polite → plain: V-masu → dictionary | V-masen → V-nai | V-mashita → V-ta | V-masendeshita → V-nakatta. Nouns/na-adj: desu → da | ja arimasen → ja nai | deshita → datta. i-adj: just drop desu.",
    },
    commonMistakes: [
      {
        wrong: "この本は高いだ。",
        right: "この本は高い。",
        explanation: {
          id: "Jangan pernah menempelkan だ setelah kata sifat-い (い-adj). Cukup hapus です untuk membentuk ragam biasa.",
          en: "Never attach だ after an i-adjective; simply drop です for plain style.",
        },
      },
      {
        wrong: "きのう、映画を見ないた。",
        right: "きのう、映画を見なかった。",
        explanation: {
          id: "Lampau negatif dari V-ない adalah 〜なかった (buang い → かった), bukan 〜ないた.",
          en: "The past negative of V-nai is 〜なかった, not 〜ないた.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-kedo-contrast", "grammar-n5-to-omoimasu"],
    relatedIds: ["grammar-n5-n-desu", "grammar-n5-to-iimasu"],
    examples: [
      {
        segments: [s("あした、", "Ashita,"), s("京都", "Kyouto", "きょうと"), s("へ", "e"), s("行く。", "iku.", "いく")],
        translation: {
          id: "Besok pergi ke Kyoto. (kasual, ke teman dekat)",
          en: "I am going to Kyoto tomorrow. (casual)",
        },
      },
      {
        segments: [s("きのう", "Kinou"), s("は", "wa"), s("時間", "jikan", "じかん"), s("が", "ga"), s("なかった。", "nakatta.")],
        translation: {
          id: "Kemarin tidak ada waktu. (bentuk biasa lampau negatif)",
          en: "I did not have time yesterday. (plain past negative)",
        },
      },
    ],
  },
  "grammar-n5-kedo-contrast": {
    formation: {
      id: "Sopan: [Klausa sopan] が/けど、[Klausa 2]. ｜ Kasual: [Klausa biasa] けど、[Klausa 2]. Pada kata benda & な-adj kasual, sering ditulis だけど.",
      en: "Polite: [polite clause] ga/kedo, [clause 2]. Casual: [plain clause] kedo, [clause 2]. Nouns/na-adj often use だ + けど.",
    },
    commonMistakes: [
      {
        wrong: "テストはむずかしいだけど、おもしろい。",
        right: "テストはむずかしいけど、おもしろい。",
        explanation: {
          id: "い-adj langsung diikuti けど tanpa だ. だけど hanya dipakai untuk kata benda dan kata sifat-な.",
          en: "i-adjectives attach directly to けど without だ.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-demo-shikashi-conjunction"],
    relatedIds: ["grammar-n5-plain-form-verbs"],
    examples: [
      {
        segments: [
          s("この", "Kono"),
          s("部屋", "heya", "へや"),
          s("は", "wa"),
          s("静か", "shizuka", "しずか"),
          s("だけど、", "dakedo,"),
          s("ちょっと", "chotto"),
          s("寒い。", "samui.", "さむい"),
        ],
        translation: {
          id: "Kamar ini tenang, tapi agak dingin.",
          en: "This room is quiet, but a bit cold.",
        },
      },
      {
        segments: [
          s("すみません", "Sumimasen"),
          s("が、", "ga,"),
          s("もう", "mou"),
          s("一度", "ichido", "いちど"),
          s("言って", "itte", "いって"),
          s("ください。", "kudasai."),
        ],
        translation: {
          id: "Permisi, bisa tolong ucapkan sekali lagi?",
          en: "Excuse me, could you please say that once more?",
        },
      },
    ],
  },
  "grammar-n5-mashou-ka": {
    formation: {
      id: "V-stem (buang ます) + ましょうか。Dipakai saat pembicara menawarkan bantuan ('biar saya ...?') atau mengusulkan aksi bersama secara ramah.",
      en: "V-stem (drop ます) + ましょうか. Used to politely offer help ('shall I ...?') or gently propose doing something.",
    },
    commonMistakes: [
      {
        wrong: "お茶を飲みましょうか。（padahal maksudnya 'mau minum teh bersama?' dengan lembut）",
        right: "いっしょにお茶を飲みませんか。",
        explanation: {
          id: "〜ましょうか cenderung menawarkan aksi atau menyarankan dengan keputusan cepat; untuk mengundang teman secara sopan tanpa terkesan memaksa, 〜ませんか lebih halus.",
          en: "〜ましょうか offers help or makes a direct suggestion; 〜ませんか is softer for inviting someone.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-mashou"],
    relatedIds: ["grammar-n5-plain-form-verbs"],
    examples: [
      {
        segments: [s("窓", "Mado", "まど"), s("を", "o"), s("開けましょうか。", "akemashou ka.", "あけましょうか")],
        translation: {
          id: "Biar saya bukakan jendelanya?",
          en: "Shall I open the window?",
        },
      },
      {
        segments: [s("駅", "Eki", "えき"), s("まで", "made"), s("迎えに", "mukae ni", "むかえに"), s("行きましょうか。", "ikimashou ka.", "いきましょうか")],
        translation: {
          id: "Mau saya jemput sampai stasiun?",
          en: "Shall I go pick you up at the station?",
        },
      },
    ],
  },
  "grammar-n5-demo-shikashi-conjunction": {
    formation: {
      id: "Letakkan di awal kalimat kedua: [Kalimat 1]。でも／しかし、[Kalimat 2]. でも bersifat percakapan harian; しかし lebih formal/tertulis (dokkai).",
      en: "Place at the start of sentence 2: [Sentence 1]. Demo / Shikashi, [Sentence 2]. でも is conversational; しかし is formal/written.",
    },
    commonMistakes: [
      {
        wrong: "忙しいしかし、勉強します。",
        right: "忙しいです。しかし、勉強します。",
        explanation: {
          id: "でも dan しかし adalah kata hubung antarkalimat (berdiri setelah titik 。). Untuk menyambung dua klausa dalam satu kalimat, gunakan が atau けど.",
          en: "でも and しかし connect separate sentences. Use が or けど inside a single sentence.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-kedo-contrast"],
    relatedIds: ["grammar-n5-plain-form-verbs"],
    examples: [
      {
        segments: [
          s("日本", "Nihon", "にほん"),
          s("の", "no"),
          s("冬", "fuyu", "ふゆ"),
          s("は", "wa"),
          s("寒い", "samui", "さむい"),
          s("です。", "desu."),
          s("でも、", "Demo,"),
          s("空", "sora", "そら"),
          s("が", "ga"),
          s("きれいです。", "kirei desu."),
        ],
        translation: {
          id: "Musim dingin di Jepang dingin. Tapi langitnya indah.",
          en: "Winter in Japan is cold. However, the sky is clear and pretty.",
        },
      },
      {
        segments: [
          s("たくさん", "Takusan"),
          s("練習", "renshuu", "れんしゅう"),
          s("しました。", "shimashita."),
          s("しかし、", "Shikashi,"),
          s("まだ", "mada"),
          s("むずかしい", "muzukashii"),
          s("です。", "desu."),
        ],
        translation: {
          id: "Saya sudah banyak berlatih. Namun, masih terasa sulit.",
          en: "I practiced a lot. However, it is still difficult.",
        },
      },
    ],
  },
  "grammar-n5-mae-ni": {
    formation: {
      id: "V-kamus + 前に ｜ N + の + 前に ｜ Durasi + 前に. Kata kerja di depan 前に SELALU berbentuk kamus (meski kejadian utamanya lampau).",
      en: "V-dictionary + 前に | N + の + 前に | Duration + 前に. The verb before 前に is ALWAYS in dictionary form, even for past events.",
    },
    commonMistakes: [
      {
        wrong: "寝た前に、本を読みました。",
        right: "寝る前に、本を読みました。",
        explanation: {
          id: "Meski kalimatnya lampau (読みました), kata kerja sebelum 前に tetap memakai bentuk kamus (寝る前に), bukan 寝た前に.",
          en: "Even when the main clause is past tense, keep the verb before 前に in dictionary form.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ato-de", "grammar-n5-te-kara"],
    relatedIds: ["grammar-n5-toki"],
    examples: [
      {
        segments: [
          s("授業", "Jugyou", "じゅぎょう"),
          s("の", "no"),
          s("前に、", "mae ni,"),
          s("漢字", "kanji", "かんじ"),
          s("を", "o"),
          s("確認", "kakunin", "かくにん"),
          s("します。", "shimasu."),
        ],
        translation: {
          id: "Sebelum kelas dimulai, saya mengecek kanji.",
          en: "Before class, I review the kanji.",
        },
      },
      {
        segments: [
          s("日本", "Nihon", "にほん"),
          s("へ", "e"),
          s("来る", "kuru", "くる"),
          s("前に、", "mae ni,"),
          s("ひらがなを", "hiragana o"),
          s("覚えました。", "oboemashita.", "おぼえました"),
        ],
        translation: {
          id: "Sebelum datang ke Jepang, saya sudah menghafal hiragana.",
          en: "Before coming to Japan, I memorized hiragana.",
        },
      },
    ],
  },
  "grammar-n5-ato-de": {
    formation: {
      id: "V-た + 後で ｜ N + の + 後で. Kata kerja di depan 後で SELALU berbentuk 〜た (lampau biasa), meski aksi utamanya belum terjadi.",
      en: "V-ta + 後で | N + の + 後で. The verb before 後で is ALWAYS in 〜た form, even for future events.",
    },
    commonMistakes: [
      {
        wrong: "食べる後で、歯を磨きます。",
        right: "食べた後で、歯を磨きます。",
        explanation: {
          id: "Jangan pakai bentuk kamus sebelum 後で! Karena aksi pertama selesai lebih dulu, wajib gunakan 〜た (食べた後で).",
          en: "Do not use dictionary form before 後で; always use the 〜た form.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-mae-ni", "grammar-n5-te-kara"],
    relatedIds: ["grammar-n5-toki"],
    examples: [
      {
        segments: [
          s("仕事", "Shigoto", "しごと"),
          s("の", "no"),
          s("後で、", "ato de,"),
          s("ケンジさんと", "Kenji-san to"),
          s("食事", "shokuji", "しょくじ"),
          s("します。", "shimasu."),
        ],
        translation: {
          id: "Setelah bekerja, saya makan bersama Kenji.",
          en: "After work, I will have a meal with Kenji.",
        },
      },
      {
        segments: [
          s("映画", "Eiga", "えいが"),
          s("を", "o"),
          s("見た", "mita", "みた"),
          s("後で、", "ato de,"),
          s("感想", "kansou", "かんそう"),
          s("を", "o"),
          s("話しました。", "hanashimashita.", "はなしました"),
        ],
        translation: {
          id: "Setelah menonton film, kami membicarakan kesannya.",
          en: "After watching the movie, we talked about our impressions.",
        },
      },
    ],
  },
  "grammar-n5-te-kara": {
    formation: {
      id: "V1-て + から、V2. Menegaskan urutan ketat bahwa V2 baru terjadi tepat setelah V1 benar-benar selesai.",
      en: "V1-te + から, V2. Emphasizes strict sequence: V2 happens immediately after V1 is completed.",
    },
    commonMistakes: [
      {
        wrong: "手を洗うから、食べます。（ini berarti 'karena mencuci tangan'）",
        right: "手を洗ってから、食べます。",
        explanation: {
          id: "V-kamus + から menyatakan alasan ('karena'), sedangkan V-て + から menyatakan urutan waktu ('setelah'). Perbedaannya sangat besar!",
          en: "Plain verb + から means 'because', while te-form + から means 'after doing'.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ato-de", "grammar-n5-mae-ni"],
    relatedIds: ["grammar-n5-te-form-sequence"],
    examples: [
      {
        segments: [
          s("手", "Te", "て"),
          s("を", "o"),
          s("洗ってから、", "aratte kara,", "あらってから"),
          s("ご飯", "gohan", "ごはん"),
          s("を", "o"),
          s("食べます。", "tabemasu.", "たべます"),
        ],
        translation: {
          id: "Setelah mencuci tangan, saya makan.",
          en: "After washing my hands, I eat.",
        },
      },
      {
        segments: [
          s("宿題", "Shukudai", "しゅくだい"),
          s("を", "o"),
          s("してから、", "shite kara,"),
          s("ゲームを", "geemu o"),
          s("します。", "shimasu."),
        ],
        translation: {
          id: "Setelah selesai mengerjakan PR, baru saya main gim.",
          en: "I will play games only after finishing my homework.",
        },
      },
    ],
  },
  "grammar-n5-toki": {
    formation: {
      id: "V-kamus/V-た/V-ない + とき ｜ い-adj + とき ｜ な-adj + な + とき ｜ N + の + とき.",
      en: "V-dict/V-ta/V-nai + とき | i-adj + とき | na-adj + な + とき | N + の + とき.",
    },
    commonMistakes: [
      {
        wrong: "ひまとき、音楽を聞きます。",
        right: "ひまなとき、音楽を聞きます。",
        explanation: {
          id: "Kata sifat-な wajib memakai な sebelum とき (ひまなとき), sedangkan kata benda wajib memakai の (こどものとき).",
          en: "Na-adjectives require な before とき, and nouns require の.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-mae-ni", "grammar-n5-ato-de"],
    relatedIds: ["grammar-n5-nagara"],
    examples: [
      {
        segments: [
          s("暇", "Hima", "ひま"),
          s("な", "na"),
          s("とき、", "toki,"),
          s("公園", "kouen", "こうえん"),
          s("で", "de"),
          s("本", "hon", "ほん"),
          s("を", "o"),
          s("読みます。", "yomimasu.", "よみます"),
        ],
        translation: {
          id: "Saat luang, saya membaca buku di taman.",
          en: "When I have free time, I read books at the park.",
        },
      },
      {
        segments: [
          s("道", "Michi", "みち"),
          s("に", "ni"),
          s("迷った", "mayotta", "まよった"),
          s("とき、", "toki,"),
          s("シティさんに", "Siti-san ni"),
          s("連絡", "renraku", "れんらく"),
          s("しました。", "shimashita."),
        ],
        translation: {
          id: "Ketika tersesat di jalan, saya menghubungi Siti.",
          en: "When I got lost, I contacted Siti.",
        },
      },
    ],
  },
  "grammar-n5-nagara": {
    isBridge: true,
    formation: {
      id: "Bridge Pattern (N5→N4) · V1-stem (buang ます) + ながら、V2. Aksi V1 adalah aksi sampingan/latar; aksi utama adalah V2 dan subjek keduanya wajib sama.",
      en: "Bridge Pattern (N5→N4) · V1-stem + ながら, V2. V1 is the background action and V2 is the main action by the same subject.",
    },
    commonMistakes: [
      {
        wrong: "音楽を聞いてながら、勉強します。",
        right: "音楽を聞きながら、勉強します。",
        explanation: {
          id: "ながら tidak menempel ke bentuk 〜て, melainkan ke V-stem (ききます → きき + ながら).",
          en: "ながら attaches to the masu-stem, never to the te-form.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-kara", "grammar-n5-toki"],
    relatedIds: ["grammar-n5-mae-ni"],
    examples: [
      {
        segments: [
          s("音楽", "Ongaku", "おんがく"),
          s("を", "o"),
          s("聞きながら、", "kikinagara,", "ききながら"),
          s("勉強", "benkyou", "べんきょう"),
          s("します。", "shimasu."),
        ],
        translation: {
          id: "Saya belajar sambil mendengarkan musik.",
          en: "I study while listening to music.",
        },
      },
      {
        segments: [
          s("ハルカさんと", "Haruka-san to"),
          s("お茶", "ocha", "おちゃ"),
          s("を", "o"),
          s("飲みながら、", "nominagara,", "のみながら"),
          s("話しました。", "hanashimashita.", "はなしました"),
        ],
        translation: {
          id: "Saya mengobrol sambil minum teh bersama Haruka.",
          en: "I chatted with Haruka while drinking tea.",
        },
      },
    ],
  },
  "grammar-n5-to-omoimasu": {
    formation: {
      id: "[Klausa bentuk biasa] + と 思います / と思う. Untuk kata benda & な-adj, gunakan だ sebelum と (雨だと思います).",
      en: "[Plain clause] + と 思います / と思う. Use だ before と for nouns and na-adjectives.",
    },
    commonMistakes: [
      {
        wrong: "あしたは雨と思います。",
        right: "あしたは雨だと思います。",
        explanation: {
          id: "Untuk kata benda (雨) dan kata sifat-な (静か), wajib sisipkan だ sebelum と 思います.",
          en: "Include だ before と 思います when quoting a noun or na-adjective.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-to-iimasu"],
    relatedIds: ["grammar-n5-plain-form-verbs", "grammar-n5-n-desu"],
    examples: [
      {
        segments: [
          s("日本語", "Nihongo", "にほんご"),
          s("の", "no"),
          s("文法", "bunpou", "ぶんぽう"),
          s("は", "wa"),
          s("おもしろい", "omoshiroi"),
          s("と", "to"),
          s("思います。", "omoimasu.", "おもいます"),
        ],
        translation: {
          id: "Menurut saya, tata bahasa Jepang itu menarik.",
          en: "I think Japanese grammar is interesting.",
        },
      },
      {
        segments: [
          s("あしたは", "Ashita wa"),
          s("たぶん", "tabun"),
          s("晴れる", "hareru", "はれる"),
          s("と", "to"),
          s("思う。", "omou.", "おもう"),
        ],
        translation: {
          id: "Kayaknya besok bakal cerah deh. (kasual)",
          en: "I think it will probably be sunny tomorrow. (casual)",
        },
      },
    ],
  },
  "grammar-n5-to-iimasu": {
    formation: {
      id: "Kutipan langsung: 「…」と 言います ｜ Kutipan tak langsung: [Klausa biasa] + と 言いました. Juga dipakai untuk menyebut istilah: 「…」は 日本語で 〜 と 言います。",
      en: "Direct quote: 「…」と 言います | Indirect quote: [Plain clause] + と 言いました.",
    },
    commonMistakes: [
      {
        wrong: "先生はテストがあると言います。（jika ucapan terjadi kemarin）",
        right: "先生はテストがあると言いました。",
        explanation: {
          id: "Isi kutipan tetap bentuk biasa kini (がある), sedangkan kata kerja 言いました yang mengikuti waktu saat kalimat diucapkan.",
          en: "Keep the quoted tense as originally spoken; put 言いました in past tense when reporting past speech.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-to-omoimasu"],
    relatedIds: ["grammar-n5-plain-form-verbs"],
    examples: [
      {
        segments: [
          s("ケンジさんは", "Kenji-san wa"),
          s("「あした", "\"Ashita"),
          s("休む」", "yasumu\"", "やすむ"),
          s("と", "to"),
          s("言いました。", "iimashita.", "いいました"),
        ],
        translation: {
          id: "Kenji berkata bahwa besok dia libur.",
          en: "Kenji said that he is taking tomorrow off.",
        },
      },
      {
        segments: [
          s("「Terima kasih」は", "\"Terima kasih\" wa"),
          s("日本語", "Nihongo", "にほんご"),
          s("で", "de"),
          s("「ありがとう」", "\"arigatou\""),
          s("と", "to"),
          s("言います。", "iimasu.", "いいます"),
        ],
        translation: {
          id: "'Terima kasih' dalam bahasa Jepang disebut 'arigatou'.",
          en: "'Terima kasih' is called 'arigatou' in Japanese.",
        },
      },
    ],
  },
  "grammar-n5-n-desu": {
    formation: {
      id: "V/い-adj biasa + んです (kasual: んだ) ｜ N/な-adj + なんです (ganti だ menjadi な). Dipakai untuk menjelaskan alasan, latar belakang, atau meminta penjelasan (〜んですか).",
      en: "Plain V/i-adj + んです (casual: んだ) | N/na-adj + なんです. Explains background/reasons or asks for clarification.",
    },
    commonMistakes: [
      {
        wrong: "きょうは休みだんです。",
        right: "きょうは休みなんです。",
        explanation: {
          id: "Setelah kata benda (休み) dan kata sifat-な, だ berubah menjadi な sebelum んです (なんです).",
          en: "Change だ to な before んです for nouns and na-adjectives.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-to-omoimasu"],
    relatedIds: ["grammar-n5-plain-form-verbs"],
    examples: [
      {
        segments: [
          s("どうして", "Doushite"),
          s("遅れた", "okureta", "おくれた"),
          s("んですか。", "n desu ka."),
        ],
        translation: {
          id: "Kenapa kamu terlambat? (meminta penjelasan)",
          en: "Why were you late?",
        },
      },
      {
        segments: [
          s("バスが", "Basu ga"),
          s("来なかった", "konakatta", "こなかった"),
          s("んです。", "n desu."),
        ],
        translation: {
          id: "Soalnya busnya tidak datang. (menjelaskan alasan)",
          en: "It is because the bus did not come.",
        },
      },
    ],
  },
  "grammar-n5-tari-tari-suru": {
    formation: {
      id: "V1-たり、V2-たり + します / しました (kasual: する / した). Ambil bentuk 〜た lalu tambah り; kala waktu hanya ditentukan di akhir (します/しました).",
      en: "V1-tari, V2-tari + します/しました. Form 〜た + り for each example action; tense is set on する.",
    },
    commonMistakes: [
      {
        wrong: "週末は映画を見たり、買い物したりです。",
        right: "週末は映画を見たり、買い物をしたりします。",
        explanation: {
          id: "Setelah 〜たり harus ditutup dengan する (します/しました), bukan です saja.",
          en: "Close a 〜たり〜たり list with する (します/しました), not plain です.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-form-sequence"],
    relatedIds: ["grammar-n5-ta-koto-ga-aru"],
    examples: [
      {
        segments: [
          s("日曜日", "Nichiyoubi", "にちようび"),
          s("は", "wa"),
          s("掃除", "souji", "そうじ"),
          s("を", "o"),
          s("したり、", "shitari,"),
          s("洗濯", "sentaku", "せんたく"),
          s("を", "o"),
          s("したり", "shitari"),
          s("します。", "shimasu."),
        ],
        translation: {
          id: "Pada hari Minggu saya melakukan kegiatan seperti bersih-bersih dan mencuci baju.",
          en: "On Sundays I do things like cleaning and laundry.",
        },
      },
      {
        segments: [
          s("京都", "Kyouto", "きょうと"),
          s("で", "de"),
          s("写真", "shashin", "しゃしん"),
          s("を", "o"),
          s("撮ったり、", "tottari,", "とったり"),
          s("お土産", "omiyage", "おみやげ"),
          s("を", "o"),
          s("買ったり", "kattari", "かったり"),
          s("した。", "shita."),
        ],
        translation: {
          id: "Di Kyoto aku foto-foto, beli oleh-oleh, dan lain-lain.",
          en: "In Kyoto I took photos, bought souvenirs, and so on.",
        },
      },
    ],
  },
  "grammar-n5-ta-koto-ga-aru": {
    formation: {
      id: "V-た + ことが あります / ありません (kasual: ある / ない). Menyatakan pengalaman hidup ('pernah / belum pernah').",
      en: "V-ta + ことが あります / ありません. Expresses life experience ('have / have never done').",
    },
    commonMistakes: [
      {
        wrong: "寿司を食べることがあります。（artinya 'kadang-kadang makan sushi'）",
        right: "寿司を食べたことがあります。",
        explanation: {
          id: "Untuk pengalaman ('pernah'), wajib gunakan bentuk 〜た (食べたことがあります). Bentuk kamus + ことがあります bermakna 'kadang-kadang'.",
          en: "Use V-ta + ことがあります for 'have experienced'. Dictionary form changes the meaning to 'sometimes'.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-tari-tari-suru"],
    relatedIds: ["grammar-n5-te-miru"],
    examples: [
      {
        segments: [
          s("富士山", "Fujisan", "ふじさん"),
          s("に", "ni"),
          s("登った", "nobotta", "のぼった"),
          s("ことが", "koto ga"),
          s("ありますか。", "arimasu ka."),
        ],
        translation: {
          id: "Apakah kamu pernah mendaki Gunung Fuji?",
          en: "Have you ever climbed Mount Fuji?",
        },
      },
      {
        segments: [
          s("はい、", "Hai,"),
          s("一度", "ichido", "いちど"),
          s("だけ", "dake"),
          s("行った", "itta", "いった"),
          s("ことが", "koto ga"),
          s("あります。", "arimasu."),
        ],
        translation: {
          id: "Ya, saya pernah pergi sekali saja.",
          en: "Yes, I have been there just once.",
        },
      },
    ],
  },
  "grammar-n5-koto-ga-dekiru": {
    isBridge: true,
    formation: {
      id: "Bridge Pattern (N5→N4) · V-kamus + ことが できます / できません (kasual: ことができる / できない) ｜ N + が できます.",
      en: "Bridge Pattern (N5→N4) · V-dictionary + ことが できます | N + が できます.",
    },
    commonMistakes: [
      {
        wrong: "日本語を話すことができます。（partikel masih OK, namun lebih umum が untuk objek kemampuan）",
        right: "漢字を読むことができます。",
        explanation: {
          id: "Pastikan kata kerja sebelum ことができます selalu berbentuk kamus (読む, 使う, 話す), bukan bentuk 〜ます.",
          en: "Always use the dictionary form before ことができます, never the ます-form.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-mo-ii"],
    relatedIds: ["grammar-n5-te-miru"],
    examples: [
      {
        segments: [
          s("ここで", "Koko de"),
          s("カード", "kaado"),
          s("を", "o"),
          s("使う", "tsukau", "つかう"),
          s("ことが", "koto ga"),
          s("できます。", "dekimasu."),
        ],
        translation: {
          id: "Di sini bisa menggunakan kartu.",
          en: "You can use a card here.",
        },
      },
      {
        segments: [
          s("ラカさんは", "Raka-san wa"),
          s("ひらがなを", "hiragana o"),
          s("読む", "yomu", "よむ"),
          s("ことが", "koto ga"),
          s("できます。", "dekimasu."),
        ],
        translation: {
          id: "Raka sudah bisa membaca hiragana.",
          en: "Raka can read hiragana.",
        },
      },
    ],
  },
  "grammar-n5-nakereba-narimasen": {
    isBridge: true,
    formation: {
      id: "Bridge Pattern (N5→N4) · V-ない (hapus い) + ければ なりません (kasual: 〜なければならない / 〜なきゃ).",
      en: "Bridge Pattern (N5→N4) · V-nai (drop い) + ければ なりません (casual: 〜なければならない).",
    },
    commonMistakes: [
      {
        wrong: "薬を飲まないければなりません。",
        right: "薬を飲まなければなりません。",
        explanation: {
          id: "Hapus huruf い dari 〜ない sebelum menambahkan ければなりません (飲まない → 飲まなければなりません).",
          en: "Drop the final い of 〜ない before attaching ければなりません.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-nakute-mo-ii", "grammar-n5-te-wa-ikemasen"],
    relatedIds: ["grammar-n5-hou-ga-ii"],
    examples: [
      {
        segments: [
          s("毎日", "Mainichi", "まいにち"),
          s("薬", "kusuri", "くすり"),
          s("を", "o"),
          s("飲まなければ", "nomanakereba", "のまなければ"),
          s("なりません。", "narimasen."),
        ],
        translation: {
          id: "Setiap hari harus minum obat.",
          en: "I have to take medicine every day.",
        },
      },
      {
        segments: [
          s("あした", "Ashita"),
          s("までに", "made ni"),
          s("レポートを", "repooto o"),
          s("出さなければ", "dasanakereba", "ださなければ"),
          s("ならない。", "naranai."),
        ],
        translation: {
          id: "Besok aku harus mengumpulkan laporan. (kasual)",
          en: "I have to submit the report by tomorrow. (casual)",
        },
      },
    ],
  },
  "grammar-n5-nakute-mo-ii": {
    isBridge: true,
    formation: {
      id: "Bridge Pattern (N5→N4) · V-ない (hapus い) + くても いいです (kasual: 〜なくてもいい).",
      en: "Bridge Pattern (N5→N4) · V-nai (drop い) + くても いいです (casual: 〜なくてもいい).",
    },
    commonMistakes: [
      {
        wrong: "あしたは来なくてもいけません。",
        right: "あしたは来なくてもいいです。",
        explanation: {
          id: "Jangan tertukar dengan 〜てはいけません (larangan). 〜なくてもいい berarti 'tidak perlu / tidak wajib', sedangkan 〜てはいけません berarti 'dilarang'.",
          en: "Do not confuse with 〜てはいけません (prohibition). 〜なくてもいい means 'do not have to'.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-nakereba-narimasen", "grammar-n5-te-wa-ikemasen"],
    relatedIds: ["grammar-n5-te-mo-ii"],
    examples: [
      {
        segments: [
          s("あしたは", "Ashita wa"),
          s("来なくても", "konakute mo", "こなくても"),
          s("いいです。", "ii desu."),
        ],
        translation: {
          id: "Besok tidak perlu datang.",
          en: "You do not have to come tomorrow.",
        },
      },
      {
        segments: [
          s("靴", "Kutsu", "くつ"),
          s("を", "o"),
          s("脱がなくても", "nuganakute mo", "ぬがなくても"),
          s("いいですよ。", "ii desu yo."),
        ],
        translation: {
          id: "Tidak usah melepas sepatu tidak apa-apa kok.",
          en: "You do not have to take off your shoes.",
        },
      },
    ],
  },
  "grammar-n5-hou-ga-ii": {
    isBridge: true,
    formation: {
      id: "Bridge Pattern (N5→N4) · Saran melakukan: V-た + ほうがいいです ｜ Saran tidak melakukan: V-ない + ほうがいいです.",
      en: "Bridge Pattern (N5→N4) · Advice to do: V-ta + ほうがいいです | Advice not to do: V-nai + ほうがいいです.",
    },
    commonMistakes: [
      {
        wrong: "早く寝るほうがいいです。",
        right: "早く寝たほうがいいです。",
        explanation: {
          id: "Untuk saran positif, bentuk 〜た (寝たほうがいい) jauh lebih natural dan menjadi standar JLPT dibanding bentuk kamus.",
          en: "Use the 〜た form for positive advice with ほうがいい.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-nakereba-narimasen"],
    relatedIds: ["grammar-n5-tsumori"],
    examples: [
      {
        segments: [
          s("熱", "Netsu", "ねつ"),
          s("が", "ga"),
          s("ありますから、", "arimasu kara,"),
          s("早く", "hayaku", "はやく"),
          s("寝た", "neta", "ねた"),
          s("ほうがいいです。", "hou ga ii desu."),
        ],
        translation: {
          id: "Karena kamu demam, sebaiknya tidur lebih cepat.",
          en: "Since you have a fever, you should go to bed early.",
        },
      },
      {
        segments: [
          s("夜", "Yoru", "よる"),
          s("おそく", "osoku"),
          s("コーヒーを", "koohii o"),
          s("飲まない", "nomanai", "のまない"),
          s("ほうがいいよ。", "hou ga ii yo."),
        ],
        translation: {
          id: "Malam-malam sebaiknya jangan minum kopi deh. (kasual)",
          en: "You should not drink coffee late at night. (casual)",
        },
      },
    ],
  },
  "grammar-n5-tsumori": {
    isBridge: true,
    formation: {
      id: "Bridge Pattern (N5→N4) · V-kamus / V-ない + つもりです (kasual: つもりだ). Menyatakan niat/rencana pribadi pembicara.",
      en: "Bridge Pattern (N5→N4) · V-dictionary / V-nai + つもりです (casual: つもりだ).",
    },
    commonMistakes: [
      {
        wrong: "あした映画を見たつもりです。（artinya 'merasa seolah sudah menonton'）",
        right: "あした映画を見るつもりです。",
        explanation: {
          id: "Untuk rencana mendatang, selalu pakai bentuk kamus atau 〜ない (見るつもり / 見ないつもり).",
          en: "For future plans, always use dictionary form or 〜ない form before つもりです.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-tai-form"],
    relatedIds: ["grammar-n5-hou-ga-ii", "grammar-n5-te-miru"],
    examples: [
      {
        segments: [
          s("夏休み", "Natsuyasumi", "なつやすみ"),
          s("に", "ni"),
          s("国", "kuni", "くに"),
          s("へ", "e"),
          s("帰る", "kaeru", "かえる"),
          s("つもりです。", "tsumori desu."),
        ],
        translation: {
          id: "Saat liburan musim panas saya berniat pulang ke negara asal.",
          en: "I plan to go back to my home country during summer vacation.",
        },
      },
      {
        segments: [
          s("来週", "Raishuu", "らいしゅう"),
          s("は", "wa"),
          s("どこも", "dokomo"),
          s("行かない", "ikanai", "いかない"),
          s("つもり。", "tsumori."),
        ],
        translation: {
          id: "Minggu depan rencananya nggak ke mana-mana. (kasual)",
          en: "I do not plan to go anywhere next week. (casual)",
        },
      },
    ],
  },
  "grammar-n5-te-miru": {
    isBridge: true,
    formation: {
      id: "Bridge Pattern (N5→N4) · V-て + みます / みた (kasual: みる / みて). Menyatakan mencoba melakukan sesuatu untuk mengetahui hasilnya.",
      en: "Bridge Pattern (N5→N4) · V-te + みます / みた. Expresses trying something out to see how it goes.",
    },
    commonMistakes: [
      {
        wrong: "この服を着るみます。",
        right: "この服を着てみます。",
        explanation: {
          id: "みる harus menempel pada bentuk 〜て (着てみます, 食べてみます), bukan bentuk kamus.",
          en: "Attach みる to the te-form, never directly to the dictionary form.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ta-koto-ga-aru"],
    relatedIds: ["grammar-n5-koto-ga-dekiru", "grammar-n5-tsumori"],
    examples: [
      {
        segments: [
          s("この", "Kono"),
          s("ラーメン", "raamen"),
          s("を", "o"),
          s("食べて", "tabete", "たべて"),
          s("みます。", "mimasu."),
        ],
        translation: {
          id: "Saya akan mencoba makan ramen ini.",
          en: "I will try eating this ramen.",
        },
      },
      {
        segments: [
          s("日本語", "Nihongo", "にほんご"),
          s("で", "de"),
          s("メールを", "meeru o"),
          s("書いて", "kaite", "かいて"),
          s("みた。", "mita."),
        ],
        translation: {
          id: "Aku tadi coba menulis email pakai bahasa Jepang. (kasual)",
          en: "I tried writing an email in Japanese. (casual)",
        },
      },
    ],
  },
};
