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
 * JLPT N4 Stage 1 Unit 1 (n4-s1-u01-potential-form) grammar entries.
 * Extends N5 Bridge Pattern `grammar-n5-koto-ga-dekiru` without duplicating it.
 */
export const GRAMMAR_N4_S1_U01: readonly GrammarEntry[] = [
  {
    id: "grammar-n4-potential-form",
    pattern: "可能形（〜られる / 〜える / できる / 来られる）",
    title: {
      id: "Bentuk Potensial — Menyatakan Bisa/Mampu Secara Alami",
      en: "Potential Form (〜られる / 〜える) — Natural Ability & Possibility",
    },
    explanation: {
      id: "Bentuk potensial (可能形) adalah bentuk ringkas dan alami dari Bridge Pattern N5 「V-kamus + ことができます」. Seluruh kata kerja bentuk potensial berubah sifat menjadi kata kerja Grup 2 (ichidan): kamu cukup mengganti る → ます / ません / ない / た / なかった. Dipakai untuk menyatakan kemampuan pribadi (bisa berbahasa Inggris) maupun kemungkinan situasi (bisa masuk shift Jumat).",
      en: "The potential form (可能形) is the concise, natural equivalent of the N5 Bridge Pattern V-dictionary + ことができます. Every resulting potential verb conjugates like a Group 2 (ichidan) verb to express personal ability or situational possibility.",
    },
    notes: {
      id: "Dalam percakapan santai anak muda (seperti Haruka), bentuk Grup 2 sering memendek menjadi ra-nuki (食べれる, 調べれる, 見れる). Kenali bentuk itu saat mendengar, tetapi gunakan bentuk baku 〜られる dalam ragam sopan, tulisan kerja, dan ujian JLPT N4.",
      en: "In casual speech you will often hear shortened ra-nuki forms (食べれる, 見れる). Recognize them in listening, but use standard 〜られる in polite speech, writing, and JLPT N4 exams.",
    },
    formation: {
      id: "Grup 1 (godan): ubah akhiran deret -u menjadi deret -e + る (書く→書ける, 運ぶ→運べる, 探す→探せる, 直す→直せる, 手伝う→手伝える). ｜ Grup 2 (ichidan): buang る + られる (食べる→食べられる, 調べる→調べられる, 見つける→見つけられる). ｜ Grup 3: する→できる (予約する→予約できる, 案内する→案内できる), 来る→来られる (こられる). ｜ Semua hasil berakhiran -iru/-eru dan dikonjugasi seperti Grup 2 (〜ます / 〜ません / 〜ない / 〜た).",
      en: "Group 1 (godan): shift final -u row to -e row + る (書く→書ける, 運ぶ→運べる). | Group 2 (ichidan): drop る + られる (調べる→調べられる). | Group 3: する→できる, 来る→来られる (こられる). All potential verbs then conjugate as ichidan verbs.",
    },
    commonMistakes: [
      {
        wrong: "店長、このメモを調べれますか。",
        right: "店長、このメモを調べられますか。",
        explanation: {
          id: "調べる termasuk Grup 2 (ichidan), jadi bentuk baku potensialnya adalah 調べられる (〜られる), bukan 調べれる (ra-nuki) saat berbicara sopan kepada manajer atau dalam ujian.",
          en: "調べる is an ichidan verb, so the standard potential form is 調べられる, not shortened 調べれる in polite or exam contexts.",
        },
      },
      {
        wrong: "ラカさんはメニューのまちがいを直られます。",
        right: "ラカさんはメニューのまちがいを直せます。",
        explanation: {
          id: "直す adalah Grup 1 (berakhiran す → せ + る), sehingga berubah menjadi 直せる, bukan 直られる (〜られる adalah untuk Grup 2).",
          en: "直す is a godan verb (す → せ + る), so its potential form is 直せる, not 直られる.",
        },
      },
      {
        wrong: "今日は忙しくて、手伝えないた。",
        right: "今日は忙しくて、手伝えなかった。",
        explanation: {
          id: "Bentuk potensial mengikuti pola Grup 2: negatif biasa 〜ない menjadi lampau negatif 〜なかった (手伝えなかった).",
          en: "Potential verbs follow ichidan conjugation, so past negative is 〜なかった (手伝えなかった).",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-koto-ga-dekiru"],
    relatedIds: [
      "grammar-n4-mieru-kikoeru",
      "grammar-n4-potential-ga-wo",
      "grammar-n5-plain-form-verbs",
    ],
    examples: [
      {
        segments: [
          s("この", "kono"),
          s("箱", "hako", "はこ"),
          s("は", "wa"),
          sf("一人", "hitori", "ひとり"),
          s("でも", "demo"),
          s("運べます。", "hakobemasu.", "はこべます"),
        ],
        translation: {
          id: "Kotak ini bisa saya angkut sendiri juga.",
          en: "I can carry this box even by myself.",
        },
      },
      {
        segments: [
          sf("明日", "ashita", "あした"),
          s("の", "no"),
          s("夜", "yoru", "よる"),
          s("の", "no"),
          s("シフト", "shifuto", "しふと"),
          s("に", "ni"),
          s("入れる？", "haireru?", "はいれる"),
        ],
        translation: {
          id: "Besok malam kamu bisa masuk shift nggak? (kasual)",
          en: "Can you take tomorrow night's shift? (casual)",
        },
      },
      {
        segments: [
          s("電話", "denwa", "でんわ"),
          s("でも", "demo"),
          s("席", "seki", "せき"),
          s("が", "ga"),
          s("予約できます。", "yoyaku dekimasu.", "よやくできます"),
        ],
        translation: {
          id: "Kursi juga bisa dipesan lewat telepon.",
          en: "You can also reserve a seat by phone.",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-mieru-kikoeru",
    pattern: "見える / 聞こえる vs 見られる / 聞ける",
    title: {
      id: "Persepsi Alami (見える・聞こえる) vs Kemampuan Sengaja (見られる・聞ける)",
      en: "Involuntary Perception (見える/聞こえる) vs Potential (見られる/聞ける)",
    },
    explanation: {
      id: "Dalam bahasa Indonesia, keduanya sering sama-sama diterjemahkan 'bisa melihat' atau 'bisa mendengar'. Bahasa Jepang memisahkannya dengan tegas: 見える dan 聞こえる dipakai saat gambar atau suara masuk sendiri ke mata/telinga secara alami (tanpa usaha). Sebaliknya, 見られる dan 聞ける dipakai saat ada niat, izin, kesempatan, atau fasilitas untuk menonton atau mendengarkan sesuatu.",
      en: "Indonesian translates both pairs as 'can see / can hear', but Japanese splits them: 見える and 聞こえる describe things naturally entering your sight or hearing without effort. 見られる and 聞ける express having the chance, permission, or means to intentionally watch or listen.",
    },
    formation: {
      id: "Persepsi alami (wajib が): N + が + 見える / 見えない ｜ N + が + 聞こえる / 聞こえない. ｜ Kemampuan/kesempatan sengaja: N + が/を + 見られる / 聞ける (contoh: film, radio, podcast).",
      en: "Natural perception (always が): N + が + 見える / 聞こえる. | Intentional opportunity: N + が/を + 見られる / 聞ける (e.g., movies, podcasts, concerts).",
    },
    commonMistakes: [
      {
        wrong: "窓の席から、駅が見られます。",
        right: "窓の席から、駅が見えます。",
        explanation: {
          id: "Stasiun otomatis masuk ke pandangan dari kursi jendela tanpa harus membeli tiket atau berusaha, sehingga pakai 見える, bukan 見られる.",
          en: "The station is naturally in sight from the window seat without special effort or access, so use 見える instead of 見られる.",
        },
      },
      {
        wrong: "すみません、音がよくを聞こえません。",
        right: "すみません、音がよく聞こえません。",
        explanation: {
          id: "Baik 見える maupun 聞こえる tidak pernah memakai partikel を. Selalu gunakan が di depan keduanya.",
          en: "Neither 見える nor 聞こえる takes を. Always mark what is seen or heard with が.",
        },
      },
    ],
    confusedWithIds: ["grammar-n4-potential-form"],
    relatedIds: ["grammar-n4-potential-ga-wo", "grammar-n5-koto-ga-dekiru"],
    examples: [
      {
        segments: [
          s("この", "kono"),
          s("席", "seki", "せき"),
          s("から", "kara"),
          s("桜", "sakura", "さくら"),
          s("が", "ga"),
          s("きれいに", "kirei ni"),
          s("見えます。", "miemasu.", "みえます"),
        ],
        translation: {
          id: "Dari kursi ini, bunga sakura terlihat indah.",
          en: "From this seat, the cherry blossoms are clearly visible.",
        },
      },
      {
        segments: [
          s("奥", "oku", "おく"),
          s("に", "ni"),
          s("いても、", "ite mo,"),
          s("ドア", "doa"),
          s("の", "no"),
          s("チャイム", "chaimu"),
          s("が", "ga"),
          s("聞こえます。", "kikoemasu.", "きこえます"),
        ],
        translation: {
          id: "Meski di bagian belakang, bunyi lonceng pintu terdengar.",
          en: "Even in the back room, the door chime is audible.",
        },
      },
      {
        segments: [
          s("スマホ", "sumaho"),
          s("で", "de"),
          sf("今日", "kyou", "きょう"),
          s("の", "no"),
          s("試合", "shiai", "しあい"),
          s("が", "ga"),
          s("見られる", "mirareru", "みられる"),
          s("よ。", "yo."),
        ],
        translation: {
          id: "Pertandingan hari ini bisa ditonton lewat ponsel, lho. (kasual)",
          en: "You can watch today's match on your phone. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-potential-ga-wo",
    pattern: "N + が / を + V-可能形",
    title: {
      id: "Partikel が vs を pada Kata Kerja Bentuk Potensial",
      en: "Particles が vs を with Potential Verbs",
    },
    explanation: {
      id: "Pada kalimat aksi biasa kita memakai を (日本語を話します). Namun saat kata kerja diubah ke bentuk potensial, fokusnya bergeser dari 'tindakan' ke 'kemampuan/keadaan bisa' — mirip seperti 分かります dan 好きです di N5 — sehingga objek umumnya ditandai partikel が (日本語が話せます). Dalam percakapan modern, を kadang masih muncul pada frasa panjang atau bila kalimatnya tidak terasa ambigu, tetapi が tetap pilihan paling natural dan baku di JLPT N4.",
      en: "Plain action sentences mark direct objects with を (日本語を話します). When shifted to the potential form, the verb behaves like a stative ability—just like 分かります and 好きです in N5—so the object normally switches to が (日本語が話せます). While を occasionally appears in speech or long clauses, が is the standard choice for JLPT N4.",
    },
    formation: {
      id: "Pola baku: [Subjek] は + [Objek] が + V-可能形 (contoh: 英語が話せます, 漢字が読めます). ｜ Catatan wajib が: できる, 分かる, 見える, dan 聞こえる selalu memakai が (jangan memakai を).",
      en: "Standard pattern: [Subject] は + [Object] が + V-potential. | Always が: できる, 分かる, 見える, and 聞こえる never take を.",
    },
    commonMistakes: [
      {
        wrong: "私はインドネシア語をできます。",
        right: "私はインドネシア語ができます。",
        explanation: {
          id: "Kata kerja できる selalu memakai partikel が, bukan を. Jika ingin memakai kata kerja lain, bentuk bakunya adalah インドネシア語が話せます.",
          en: "できる always requires が, never を. With 話す, the standard potential sentence is インドネシア語が話せます.",
        },
      },
      {
        wrong: "カフェでは、大きい声を聞こえません。",
        right: "カフェでは、大きい声が聞こえません。",
        explanation: {
          id: "Dengan kata persepsi 聞こえる dan 見える, objek yang didengar/dilihat wajib memakai が — を selalu salah.",
          en: "Perception verbs 聞こえる and 見える strictly take が, never を.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-wo-verb", "grammar-n4-mieru-kikoeru"],
    relatedIds: [
      "grammar-n5-no-koto-ga-wakaru",
      "grammar-n5-ga-suki",
      "grammar-n5-koto-ga-dekiru",
      "grammar-n4-potential-form",
    ],
    examples: [
      {
        segments: [
          s("ラカさんは", "Raka-san wa"),
          s("英語", "eigo", "えいご"),
          s("が", "ga"),
          s("話せる", "hanaseru", "はなせる"),
          s("ので、", "node,"),
          s("お客さん", "okyakusan", "おきゃくさん"),
          s("に", "ni"),
          s("人気", "ninki", "にんき"),
          s("です。", "desu."),
        ],
        translation: {
          id: "Karena Raka bisa berbahasa Inggris, ia disukai para pelanggan.",
          en: "Because Raka can speak English, customers like him.",
        },
      },
      {
        segments: [
          s("この", "kono"),
          s("店", "mise", "みせ"),
          s("では", "de wa"),
          s("カード", "kaado"),
          s("も", "mo"),
          s("使えて、", "tsukaete,", "つかえて"),
          s("電話", "denwa", "でんわ"),
          s("で", "de"),
          s("予約", "yoyaku", "よやく"),
          s("が", "ga"),
          s("できます。", "dekimasu."),
        ],
        translation: {
          id: "Di toko ini kartu juga bisa dipakai, dan reservasi bisa dilakukan lewat telepon.",
          en: "At this shop you can use cards too, and make reservations by phone.",
        },
      },
      {
        segments: [
          s("ハルカは", "Haruka wa"),
          s("おいしい", "oishii"),
          s("コーヒー", "koohii"),
          s("が", "ga"),
          s("いれられる。", "irerareru."),
        ],
        translation: {
          id: "Haruka bisa menyeduh kopi yang enak. (kasual)",
          en: "Haruka can brew great coffee. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
];
