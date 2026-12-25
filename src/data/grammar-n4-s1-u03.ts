import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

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
 * JLPT N4 Stage 1 Unit 3 (n4-s1-u03-prep-and-habits) grammar entries.
 * Cross-links N5 Bridge Patterns (`grammar-n5-naru-change`, `grammar-n5-mae-ni`,
 * `grammar-n5-te-form-sequence`, `grammar-n5-tsumori`, `grammar-n5-amari-zenzen-neg`),
 * u01 (`grammar-n4-potential-form`), and u02 (`grammar-n4-te-aru`).
 */
export const GRAMMAR_N4_S1_U03: readonly GrammarEntry[] = [
  {
    id: "grammar-n4-te-oku",
    pattern: "V-て おく（kasual: 〜とく / 〜どく）",
    title: {
      id: "Persiapan Sebelumnya & Membiarkan Siap (〜ておく)",
      en: "Doing in Advance & Leaving Ready (〜ておく)",
    },
    explanation: {
      id: "Pola 「V-ておく」 dipakai untuk menyatakan tindakan yang dilakukan terlebih dahulu demi persiapan di masa depan (misalnya menyiapkan materi sebelum seminar, merekam kuliah untuk diulas, atau menyampaikan pesan lebih awal). Bisa juga berarti membiarkan suatu keadaan tetap seperti itu untuk sementara (contoh: jendela dibiarkan terbuka dulu). Berbeda dengan 「〜てある」 di Unit 2 yang memotret *hasil keadaan*, 「〜ておく」 menekankan *tindakan* pelaku yang melakukannya.",
      en: "V-ておく expresses doing an action in advance to prepare for something later (preparing handouts, recording a lecture, passing on a message), or leaving something as is for a purpose. Unlike Unit 2's 〜てある (which focuses on the resulting state), 〜ておく emphasizes the preparatory action itself.",
    },
    notes: {
      id: "Dalam percakapan santai sehari-hari (seperti Raka dan Haruka), 「〜ておく」 hampir selalu dipendekkan menjadi 「〜とく」, dan 「〜でおく」 menjadi 「〜どく」: 録音しておく → 録音しとく, 整理しておく → 整理しとく, 読んでおく → 読んどく, 書いておく → 書いとく. Di situasi sopan atau ujian tertulis, tetap gunakan bentuk baku 「〜ておきます / 〜ておきました」.",
      en: "In casual speech, 〜ておく contracts to 〜とく and 〜でおく contracts to 〜どく (e.g., 録音しとく, 整理しとく, 読んどく). Keep the full 〜ておきます / 〜ておきました in polite speech and written exams.",
    },
    formation: {
      id: "V-て + おく / おきます / おきました ｜ Kasual: V-ておく → V-とく (例: 確認しとく, 伝えとく), V-でおく → V-どく (例: 読んどく). ｜ Bentuk negatif: V-ておかない / 〜ないでおく (membiarkan tidak dilakukan).",
      en: "V-て + おく / おきます / おきました | Casual contraction: 〜ておく → 〜とく, 〜でおく → 〜どく. | Negative/leaving undone: V-ておかない / 〜ないでおく.",
    },
    commonMistakes: [
      {
        wrong: "テストの前に、資料を整理しておいています。",
        right: "テストの前に、資料を整理しておきます。",
        explanation: {
          id: "Untuk menyatakan rencana persiapan yang akan dilakukan atau rutinitas, gunakan 〜ておきます (bukan progresif ×〜ておいています). Jika sudah selesai disiapkan, gunakan 〜ておきました.",
          en: "Use 〜ておきます for planned or habitual advance prep, and 〜ておきました when already done. Avoid ×〜ておいています for future prep.",
        },
      },
      {
        wrong: "（kepada dosen/manajer）明日のシフトを確認しときます。",
        right: "明日のシフトを確認しておきます。",
        explanation: {
          id: "Bentuk kontraksi 〜とく hanya cocok di ragam santai bersama teman sebaya. Saat berbicara kepada manajer atau dosen, wajib pakai bentuk baku 〜ておきます.",
          en: "Contractions like 〜とく belong to casual conversation. Use standard 〜ておきます when speaking politely to a manager or professor.",
        },
      },
      {
        wrong: "掲示板にメモが貼っておきます。",
        right: "掲示板にメモを貼っておきます。 / 掲示板にメモが貼ってあります。",
        explanation: {
          id: "Karena 〜ておく menekankan tindakan pelaku, objeknya tetap memakai を (メモを貼っておきます). Jika ingin mendeskripsikan kondisi memo yang sudah tertempel dengan が, ganti polanya menjadi 〜てあります.",
          en: "〜ておく focuses on the agent's action and keeps を (メモを貼っておきます). Use 〜てあります with が to describe the resulting state.",
        },
      },
    ],
    confusedWithIds: ["grammar-n4-te-aru", "grammar-n5-te-form-sequence"],
    relatedIds: ["grammar-n5-mae-ni", "grammar-n4-you-ni-suru", "grammar-n5-te-kara"],
    examples: [
      {
        segments: [
          sf("明日", "Ashita", "あした"),
          s("の", "no"),
          s("授業", "jugyou", "じゅぎょう"),
          s("の", "no"),
          s("ために、", "tame ni,"),
          s("新しい", "atarashii", "あたらしい"),
          s("章", "shou", "しょう"),
          s("を", "o"),
          s("予習して", "yoshuu shite", "よしゅうして"),
          s("おきます。", "okimasu."),
        ],
        translation: {
          id: "Untuk kuliah besok, saya akan mempersiapkan bab baru terlebih dahulu.",
          en: "For tomorrow's class, I will prepare the new chapter in advance.",
        },
      },
      {
        segments: [
          sf("昨日", "Kinou", "きのう"),
          s("、", ","),
          s("先生", "sensei", "せんせい"),
          s("の", "no"),
          s("説明", "setsumei", "せつめい"),
          s("を", "o"),
          s("録音して", "rokuon shite", "ろくおんして"),
          s("おいたので、", "oita node,"),
          s("今朝", "kesa", "けさ"),
          s("すぐ", "sugu"),
          s("復習", "fukushuu", "ふくしゅう"),
          s("できました。", "dekimashita."),
        ],
        translation: {
          id: "Karena kemarin sudah merekam penjelasan dosen, pagi ini saya bisa langsung mengulasnya.",
          en: "Since I recorded the professor's explanation yesterday, I was able to review it right away this morning.",
        },
      },
      {
        segments: [
          s("大事な", "Daiji na", "だいじな"),
          s("メモ", "memo"),
          s("は", "wa"),
          s("スマホ", "sumaho"),
          s("に", "ni"),
          s("書いといて", "kaitoite", "かいといて"),
          s("ね。", "ne."),
        ],
        translation: {
          id: "Catatan penting itu tulis dulu di ponsel, ya. (kasual: 書いておいて → 書いといて)",
          en: "Jot the important notes down in your phone ahead of time, okay? (casual: 書いといて)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-you-ni-suru",
    pattern: "V-kamus / V-ない + ようにする",
    title: {
      id: "Berusaha Membangun Kebiasaan (〜ようにする)",
      en: "Making an Effort / Building a Habit (〜ようにする)",
    },
    explanation: {
      id: "Gunakan 「〜ようにする」 ketika kamu secara sadar berusaha membiasakan diri melakukan (atau menghindari) sesuatu. Bentuk 「〜ようにしています」 dipakai untuk kebiasaan yang saat ini sedang aktif dijaga, sedangkan 「〜ようにしました」 dipakai untuk keputusan atau upaya yang sudah mulai diterapkan.",
      en: "〜ようにする expresses a conscious effort to form a habit or make sure you do (or avoid) something. 〜ようにしています highlights an ongoing routine you actively maintain, and 〜ようにしました marks a resolution you have started practicing.",
    },
    notes: {
      id: "Perhatikan nuansa niat: 「〜ようにする」 selalu mengandung usaha sadar pelaku (mis. 'saya berusaha bangun pagi', 'saya berusaha tidak telat'). Ini berbeda dengan 「〜ようになる」 yang memotret *hasil perubahan* yang sudah terjadi pada kemampuan atau kebiasaan.",
      en: "Notice the volitional effort: 〜ようにする always involves conscious effort (trying to wake up early / avoid being late), whereas 〜ようになる describes a change that has actually come about.",
    },
    formation: {
      id: "Afirmatif: V-kamus + ようにする / ようにしています / ようにしてください. ｜ Negatif: V-ない + ようにする（usaha menghindari sesuatu, contoh: 遅刻しないようにする）. ｜ Kata benda-する tetap memakai bentuk kamus: 早起きをするようにする / 運動するようにする.",
      en: "Affirmative: V-dict + ようにする / ようにしています / ようにしてください. | Negative: V-ない + ようにする (try not to ...). | Suru-verbs keep する: 運動するようにする.",
    },
    commonMistakes: [
      {
        wrong: "毎日、早起きのようにしています。",
        right: "毎日、早起きをするようにしています。",
        explanation: {
          id: "「〜ようにする」 wajib didahului kata kerja (V-kamus atau V-ない), bukan kata benda + の. Tambahkan する untuk kata benda aksi seperti 早起き, 運動, atau 復習.",
          en: "〜ようにする attaches directly to a verb (dictionary or ない form), never Noun + の. Use 早起きをするようにしています or 運動するようにしています.",
        },
      },
      {
        wrong: "電車に遅れないために、十分早く出るようになりました。（maksud: usaha sadar）",
        right: "電車に遅れないように、十分早く出るようにしています。",
        explanation: {
          id: "Kalau menekankan usaha yang sengaja dilakukan rutin, pakai 〜ようにしています. Pakai 〜ようになりました bila ingin bercerita bahwa perubahan itu sudah benar-benar menjadi kebiasaan baru dibandingkan dulu.",
          en: "Use 〜ようにしています to emphasize ongoing intentional effort. Use 〜ようになりました when reporting a realized shift in habit compared to before.",
        },
      },
      {
        wrong: "シフトの日は、夜遅くまで起きないにしてください。",
        right: "シフトの日は、夜遅くまで起きないようにしてください。",
        explanation: {
          id: "Jangan menghapus 「よう」! Pola usaha/permintaan kebiasaan selalu membutuhkan 「〜ように」 sebelum する / してください.",
          en: "Do not drop よう: the habit/effort request pattern always requires ように before する / してください.",
        },
      },
    ],
    confusedWithIds: ["grammar-n4-you-ni-naru", "grammar-n5-tsumori"],
    relatedIds: [
      "grammar-n4-naku-naru",
      "grammar-n4-te-oku",
      "grammar-n5-nai-de-kudasai",
    ],
    examples: [
      {
        segments: [
          s("二年生", "Ninensei", "にねんせい"),
          s("に", "ni"),
          s("なって、", "natte,"),
          s("毎日", "mainichi", "まいにち"),
          s("二十分", "nijuppun", "にじゅっぷん"),
          s("運動する", "undou suru", "うんどうする"),
          s("ように", "you ni"),
          s("しています。", "shite imasu."),
        ],
        translation: {
          id: "Sejak masuk tahun kedua kuliah, saya membiasakan diri berolahraga dua puluh menit setiap hari.",
          en: "Since starting sophomore year, I make a habit of exercising twenty minutes every day.",
        },
      },
      {
        segments: [
          s("電車", "Densha", "でんしゃ"),
          s("が", "ga"),
          s("遅れた", "okureta", "おくれた"),
          s("ときは、", "toki wa,"),
          s("すぐ", "sugu"),
          s("店長", "tenchou", "てんちょう"),
          s("に", "ni"),
          s("連絡する", "renraku suru", "れんらくする"),
          s("ように", "you ni"),
          s("してください。", "shite kudasai."),
        ],
        translation: {
          id: "Kalau kereta terlambat, tolong usahakan langsung menghubungi manajer toko.",
          en: "When the train is delayed, please make sure to contact the store manager right away.",
        },
      },
      {
        segments: [
          s("バイト", "Baito"),
          s("の", "no"),
          s("前日", "zenjitsu", "ぜんじつ"),
          s("は、", "wa,"),
          s("遅く", "osoku", "おそく"),
          s("まで", "made"),
          s("起きて", "okite", "おきて"),
          s("い", "i"),
          s("ない", "nai"),
          s("ように", "you ni"),
          s("してるんだ。", "shiteru nda."),
        ],
        translation: {
          id: "Sehari sebelum shift, aku berusaha nggak begadang sampai larut. (kasual)",
          en: "The night before a shift, I try not to stay up late. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-you-ni-naru",
    pattern: "V-kamus / V-可能形 + ようになる",
    title: {
      id: "Perubahan Kemampuan & Kebiasaan (〜ようになる)",
      en: "Gradual Change in Ability or Habit (〜ようになる)",
    },
    explanation: {
      id: "Memperluas Bridge Pattern N5 「〜になる / 〜くなる」 untuk kata benda dan kata sifat, pola 「〜ようになる」 dipakai bersama kata kerja untuk menyatakan perubahan bertahap dari 'tidak bisa / tidak biasa' menjadi 'bisa / terbiasa melakukan'. Pola ini sangat sering dipasangkan dengan bentuk potensial (Unit 1: 話せるようになる, 覚えられるようになる) untuk menceritakan kemajuan belajar atau kerja.",
      en: "Extending N5's 〜になる / 〜くなる (for nouns and adjectives), 〜ようになる pairs with verbs to express a gradual shift from not being able/accustomed to doing something to doing it naturally. It commonly pairs with Unit 1's potential form (話せるようになる, 覚えられるようになる) to describe progress.",
    },
    notes: {
      id: "Bandingkan perubahan positif dan negatif: 「〜ようになる」 menyatakan munculnya kemampuan atau kebiasaan baru (contoh: 毎日復習するようになりました = kini jadi rutin mengulas). Sebaliknya, bila kemampuan atau kebiasaan itu hilang, gunakan 「〜なくなる」 (contoh: 遅刻しなくなりました).",
      en: "Contrast the direction of change: 〜ようになる expresses gaining an ability or forming a habit, while 〜なくなる expresses losing one or stopping a habit.",
    },
    formation: {
      id: "Kemampuan baru: V-可能形 + ようになる / なりました（contoh: 漢字が読めるようになる, 仕事が覚えられるようになる）. ｜ Kebiasaan baru: V-kamus + ようになる / なりました（contoh: 貯金するようになる）. ｜ Bandingkan N5: N + になる, い-adj(〜く) + なる.",
      en: "New ability: V-potential + ようになる / なりました. | New habit: V-dict + ようになる / なりました. | Compare N5: N + になる, い-adj-く + なる.",
    },
    commonMistakes: [
      {
        wrong: "日本語の新聞が読めるになりました。",
        right: "日本語の新聞が読めるようになりました。",
        explanation: {
          id: "Kata kerja (termasuk bentuk potensial 読める) tidak boleh langsung diikuti 〜になる. Wajib selipkan 「よう」 di antaranya: 読めるようになりました.",
          en: "Verbs (including potential verbs like 読める) cannot attach straight to になる. Always bridge with よう: 読めるようになりました.",
        },
      },
      {
        wrong: "最近、早起きできるようになりました。（padahal masih gagal terus dan baru mencoba）",
        right: "最近、早起きできるようにしています。",
        explanation: {
          id: "「〜ようになりました」 berarti perubahan sudah benar-benar terjadi dan terwujud. Jika masih tahap usaha sadar, gunakan 「〜ようにしています」.",
          en: "〜ようになりました reports a change that has actually taken place. While still working on it deliberately, say 〜ようにしています.",
        },
      },
      {
        wrong: "（perubahan kemampuan）お客さんと話せるになりました。",
        right: "お客さんと話せるようになりました。",
        explanation: {
          id: "Selalu ingat paket pasangan: 「N/な-adj + になる」 tetapi 「V-可能形/V-kamus + ようになる」.",
          en: "Keep the pairing clear: nouns/na-adjectives take になる, while verbs and potential forms take ようになる.",
        },
      },
    ],
    confusedWithIds: ["grammar-n4-you-ni-suru", "grammar-n5-naru-change"],
    relatedIds: [
      "grammar-n4-potential-form",
      "grammar-n4-naku-naru",
      "grammar-n5-koto-ga-dekiru",
    ],
    examples: [
      {
        segments: [
          s("毎日", "Mainichi", "まいにち"),
          s("練習して、", "renshuu shite,", "れんしゅうして"),
          s("やっと", "yatto"),
          s("仕事", "shigoto", "しごと"),
          s("が", "ga"),
          s("早く", "hayaku", "はやく"),
          s("覚えられる", "oboerareru", "おぼえられる"),
          s("ように", "you ni"),
          s("なりました。", "narimashita."),
        ],
        translation: {
          id: "Dengan berlatih setiap hari, akhirnya saya jadi bisa menghafal pekerjaan dengan cepat.",
          en: "By practicing every day, I finally became able to pick up the tasks quickly.",
        },
      },
      {
        segments: [
          s("ラカさんは", "Raka-san wa"),
          s("バイト", "baito"),
          s("の", "no"),
          s("お給料", "okyuuryou", "おきゅうりょう"),
          s("を", "o"),
          s("毎月", "maitsuki", "まいつき"),
          s("少しずつ", "sukoshi zutsu", "すこしずつ"),
          s("貯金する", "chokin suru", "ちょきんする"),
          s("ように", "you ni"),
          s("なりました。", "narimashita."),
        ],
        translation: {
          id: "Raka kini mulai terbiasa menabung sebagian gaji kerja paruh waktunya setiap bulan.",
          en: "Raka has come to save a little of his part-time pay every month.",
        },
      },
      {
        segments: [
          s("ハルカのおかげで、", "Haruka no okage de,"),
          s("日本語", "nihongo", "にほんご"),
          s("で", "de"),
          s("日記", "nikki", "にっき"),
          s("が", "ga"),
          s("書ける", "kakeru", "かける"),
          s("ように", "you ni"),
          s("なったよ。", "natta yo."),
        ],
        translation: {
          id: "Berkat Haruka, aku jadi bisa menulis buku harian dalam bahasa Jepang, lho. (kasual)",
          en: "Thanks to Haruka, I can write a diary in Japanese now! (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-naku-naru",
    pattern: "V-なく なる（dari V-ない + なる）",
    title: {
      id: "Tidak Lagi / Berhenti Melakukan (〜なくなる)",
      en: "No Longer / Stopped Doing (〜なくなる)",
    },
    explanation: {
      id: "Pola 「〜なくなる」 menyatakan perubahan dari kondisi dulu yang 'melakukan / bisa' menjadi sekarang 'tidak lagi melakukan / tidak lagi bisa'. Cara buatnya mengikuti aturan perubahan kata sifat-い di N5: ubah akhiran 「〜ない」 menjadi 「〜なく」 lalu tambahkan 「なる」. Bandingkan dengan negatif biasa 「〜ない」 yang sekadar menyangkal tanpa nuansa perbandingan masa lalu vs sekarang.",
      en: "〜なくなる expresses a shift from previously doing or being able to do something to no longer doing/being able to. Form it just like い-adjective changes in N5: replace final い of 〜ない with く + なる. Unlike plain 〜ない (simple negation), 〜なくなる implies a change compared to before.",
    },
    notes: {
      id: "Kamu juga akan sering menemukan pasangan 「V-kamus + ことがなくなる」 (contoh: 連絡を忘れることがなくなりました = sudah tidak pernah lupa menghubungi lagi) ketika ingin menekankan kejadian itu tidak lagi terjadi. Perhatikan perbedaannya dengan 「〜ようになる」: 「遅刻しなくなった」 = berhenti telat (kebiasaan buruk hilang), sedangkan 「早起きできるようになった」 = jadi bisa bangun pagi (kemampuan baru muncul).",
      en: "You will also hear V-dict + ことがなくなる (e.g., 連絡を忘れることがなくなりました). Contrast with 〜ようになる: 遅刻しなくなった highlights stopping an old habit, whereas 早起きできるようになった highlights gaining a new ability.",
    },
    formation: {
      id: "V-ない (buang い) + くなる / くなりました / くなった. Contoh: 遅刻しない → 遅刻しなくなる, 眠れない → 眠れなくなる, 行かない → 行かなくなる. ｜ Variasi frasa: V-kamus + ことがなくなる.",
      en: "V-ない (drop い) + くなる / くなりました / くなった (e.g., 遅刻しなくなる, 眠れなくなる). | Alternate phrasing: V-dict + ことがなくなる.",
    },
    commonMistakes: [
      {
        wrong: "最近は遅刻しないくなりました。",
        right: "最近は遅刻しなくなりました。",
        explanation: {
          id: "Saat menyambungkan bentuk negatif 〜ない dengan なる, huruf 「い」 wajib dibuang terlebih dahulu → しなくなる (bukan ×しないくなる).",
          en: "Always drop the final い from 〜ない before adding くなる: 遅刻しなくなりました, not ×しないくなりました.",
        },
      },
      {
        wrong: "コーヒーを飲みすぎて、眠れないなりました。",
        right: "コーヒーを飲みすぎて、眠れなくなりました。",
        explanation: {
          id: "眠れない berperilaku seperti kata sifat-い; huruf 「い」 berubah menjadi 「く」 sebelum なる → 眠れなくなりました.",
          en: "眠れない conjugates like an い-adjective: change い to く before なる → 眠れなくなりました.",
        },
      },
      {
        wrong: "（membandingkan dulu vs sekarang）前はよく忘れましたが、今は忘れません。",
        right: "前はよく忘れましたが、今は忘れることがなくなりました。",
        explanation: {
          id: "Kalimat dengan 「忘れません」 tidak salah secara tata bahasa, tetapi 「〜なくなりました」 terdengar jauh lebih alami saat menegaskan perubahan kebiasaan dari masa lalu hingga sekarang.",
          en: "While 忘れません is grammatically valid, 〜なくなりました sounds much more natural when highlighting a past-to-present shift.",
        },
      },
    ],
    confusedWithIds: ["grammar-n4-you-ni-naru", "grammar-n5-amari-zenzen-neg"],
    relatedIds: [
      "grammar-n4-you-ni-suru",
      "grammar-n5-naru-change",
      "grammar-n4-potential-form",
    ],
    examples: [
      {
        segments: [
          s("シフト", "Shifuto", "しふと"),
          s("の", "no"),
          s("前に", "mae ni", "まえに"),
          s("メモ", "memo"),
          s("を", "o"),
          s("整理して", "seiri shite", "せいりして"),
          s("おいたら、", "oitara,"),
          s("連絡", "renraku", "れんらく"),
          s("を", "o"),
          s("忘れる", "wasureru", "わすれる"),
          s("こと", "koto"),
          s("が", "ga"),
          s("なく", "naku"),
          s("なりました。", "narimashita."),
        ],
        translation: {
          id: "Setelah membiasakan merapikan memo sebelum shift, saya tidak lagi lupa menghubungi.",
          en: "Once I started organizing memos before shifts, I stopped forgetting to send updates.",
        },
      },
      {
        segments: [
          s("夜", "Yoru", "よる"),
          s("の", "no"),
          s("コーヒー", "koohii"),
          s("を", "o"),
          s("やめたら、", "yametara,"),
          s("眠れない", "nemurenai", "ねむれない"),
          s("こと", "koto"),
          s("が", "ga"),
          s("なく", "naku"),
          s("なりました。", "narimashita."),
        ],
        translation: {
          id: "Setelah berhenti minum kopi malam, saya tidak lagi sulit tidur.",
          en: "After quitting coffee at night, I stopped having trouble falling asleep.",
        },
      },
      {
        segments: [
          s("早起き", "Hayaoki", "はやおき"),
          s("を", "o"),
          s("続けたら、", "tsuzuketara,", "つづけたら"),
          s("朝", "asa", "あさ"),
          s("の", "no"),
          s("授業", "jugyou", "じゅぎょう"),
          s("に", "ni"),
          s("遅刻しなく", "chikoku shinaku", "ちこくしなく"),
          s("なったよ。", "natta yo."),
        ],
        translation: {
          id: "Begitu rutin bangun pagi, aku jadi nggak pernah telat lagi ke kelas pagi. (kasual)",
          en: "Once I kept waking up early, I stopped being late to morning class. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
];
