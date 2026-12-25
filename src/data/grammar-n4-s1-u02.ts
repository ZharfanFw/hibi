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
 * JLPT N4 Stage 1 Unit 2 (n4-s1-u02-transitive-intransitive) grammar entries.
 * Cross-links N5 Bridge Patterns (`grammar-n5-te-imasu-state`, `grammar-n5-wo-verb`)
 * and u01 (`grammar-n4-potential-ga-wo`).
 */
export const GRAMMAR_N4_S1_U02: readonly GrammarEntry[] = [
  {
    id: "grammar-n4-transitive-intransitive",
    pattern: "他動詞 / 自動詞（を vs が）",
    title: {
      id: "Pasangan Kata Kerja Transitif (他動詞) & Intransitif (自動詞)",
      en: "Transitive vs Intransitive Verb Pairs (他動詞 / 自動詞)",
    },
    explanation: {
      id: "Bahasa Jepang memisahkan tindakan yang dilakukan pelaku terhadap objek (他動詞 / transitif, biasanya memakai を) dari perubahan atau kejadian yang terjadi sendiri / dipandang sebagai keadaan subjek (自動詞 / intransitif, memakai が). Di unit ini kamu memadukan kata kerja N5 yang sudah dikenal (開ける・閉める・つける・消す・終わる・止まる) dengan pasangannya di N4 (開く・閉まる・つく・消える・終える・止める), ditambah pasangan baru seperti 並べる/並ぶ, 壊す/壊れる, 汚す/汚れる, 落とす/落ちる, 割る/割れる, dan 折る/折れる.",
      en: "Japanese pairs verbs that express an agent acting on an object (他動詞 / transitive, typically with を) against verbs describing a change happening on its own or to a subject (自動詞 / intransitive, with が). Here you connect familiar N5 verbs (開ける, 閉める, つける, 消す, 終わる, 止まる) with their N4 counterparts (開く, 閉まる, つく, 消える, 終える, 止める) plus pairs like 並べる/並ぶ, 壊す/壊れる, 汚す/汚れる, 落とす/落ちる, 割る/割れる, and 折る/折れる.",
    },
    notes: {
      id: "Pola cepat untuk mengingat sebagian besar pasangan: akhiran 〜す hampir selalu transitif (消す, 壊す, 汚す, 落とす), sedangkan 〜まる atau pasangan 〜れる sering intransitif (閉まる, 止まる, 壊れる, 汚れる, 割れる, 折れる). Namun perhatikan pengecualian seperti 開く (intransitif) vs 開ける (transitif) dan 並べる (transitif) vs 並ぶ (intransitif), jadi biasakan menghafal satu pasang sekaligus bersama partikelnya.",
      en: "Quick mnemonic: verbs ending in 〜す are almost always transitive (消す, 壊す, 汚す, 落とす), while 〜まる and many 〜れる counterparts are intransitive (閉まる, 止まる, 壊れる, 割れる). Exceptions exist (開ける/開く, 並べる/並ぶ), so memorize each pair with its particle.",
    },
    formation: {
      id: "Transitif (他動詞): [Pelaku] は/が + [Objek] を + V-他動詞 (開ける, 閉める, つける, 消す, 並べる, 壊す, 汚す, 落とす, 割る, 折る, 終える, 止める). ｜ Intransitif (自動詞): [Benda/Subjek] が + V-自動詞 (開く, 閉まる, つく, 消える, 並ぶ, 壊れる, 汚れる, 落ちる, 割れる, 折れる, 終わる, 止まる).",
      en: "Transitive: [Agent] は/が + [Object] を + V-trans. (開ける, 閉める, つける, 消す, 並べる, 壊す, 汚す, 落とす, 割る, 折る, 終える, 止める). | Intransitive: [Subject] が + V-intrans. (開く, 閉まる, つく, 消える, 並ぶ, 壊れる, 汚れる, 落ちる, 割れる, 折れる, 終わる, 止まる).",
    },
    commonMistakes: [
      {
        wrong: "ドアを閉まりました。",
        right: "ドアが閉まりました。",
        explanation: {
          id: "閉まる adalah kata kerja intransitif (tertutup sendiri), jadi tidak boleh memakai を. Gunakan が untuk benda yang berubah (ドアが閉まりました) atau ganti kata kerjanya menjadi transitif bila ada pelaku (ケンジさんがドアを閉めました).",
          en: "閉まる is intransitive, so it cannot take を. Use が with 閉まる (ドアが閉まりました) or switch to transitive 閉める when an agent closes the door.",
        },
      },
      {
        wrong: "ラカさんは電灯が消しました。",
        right: "ラカさんは電灯を消しました。",
        explanation: {
          id: "消す adalah kata kerja transitif (mematikan sesuatu). Jika pelaku disebutkan dan tindakannya langsung mengenai benda, objek wajib ditandai を — bukan が.",
          en: "消す is transitive. When naming the agent who turns off the light, mark the object with を rather than が.",
        },
      },
      {
        wrong: "コップが落としました。",
        right: "コップを落としました。 / コップが落ちました。",
        explanation: {
          id: "落とす (menjatuhkan) memerlukan objek を; jika fokusnya pada gelasnya sendiri yang jatuh tanpa menekankan pelaku, gunakan 落ちる dengan が.",
          en: "落とす (to drop) takes を; to state that the cup fell on its own, use intransitive 落ちる with が.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-wo-verb", "grammar-n5-ga-arimasu-imasu"],
    relatedIds: [
      "grammar-n4-te-aru",
      "grammar-n4-te-aru-vs-te-iru",
      "grammar-n4-potential-ga-wo",
    ],
    examples: [
      {
        segments: [
          s("朝", "Asa", "あさ"),
          s("、", ","),
          s("ケンジさん", "Kenji-san"),
          s("が", "ga"),
          s("ドア", "doa"),
          s("を", "o"),
          s("開ける", "akeru", "あける"),
          s("と、", "to,"),
          s("駅", "eki", "えき"),
          s("の", "no"),
          s("風", "kaze", "かぜ"),
          s("が", "ga"),
          s("入ります。", "hairimasu.", "はいります"),
        ],
        translation: {
          id: "Saat Kenji membuka pintu di pagi hari, angin dari stasiun masuk.",
          en: "When Kenji opens the door in the morning, the breeze from the station comes in.",
        },
      },
      {
        segments: [
          s("閉店", "Heiten", "へいてん"),
          s("の", "no"),
          s("あと、", "ato,"),
          s("カフェ", "kafe"),
          s("の", "no"),
          s("電灯", "dentou", "でんとう"),
          s("が", "ga"),
          s("消えました。", "kiemashita.", "きえました"),
        ],
        translation: {
          id: "Setelah jam tutup, lampu kafe padam.",
          en: "After closing time, the cafe lights went out.",
        },
      },
      {
        segments: [
          s("すみません、", "Sumimasen,"),
          s("コップ", "koppu"),
          s("を", "o"),
          s("割って", "watte", "わって"),
          s("しまいました。", "shimaimashita."),
        ],
        translation: {
          id: "Maaf, saya tidak sengaja memecahkan gelas.",
          en: "Sorry, I accidentally broke a glass.",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-te-aru",
    pattern: "〜てある（N + が + 他動詞-てある）",
    title: {
      id: "Keadaan Hasil Sengaja (〜てある)",
      en: "Intentional Resultant State (〜てある)",
    },
    explanation: {
      id: "Pola 「〜てある」 dipakai untuk menyatakan bahwa suatu benda berada dalam keadaan hasil tertentu karena seseorang sudah sengaja melakukannya terlebih dahulu demi tujuan tertentu (persiapan buka kafe, pesan yang ditempel, pengaturan ruangan). Pola ini HANYA memakai kata kerja transitif (他動詞). Saat kita fokus mendeskripsikan kondisi benda tanpa menonjolkan pelakunya, partikel objek を berubah menjadi が (atau は jika sudah menjadi topik).",
      en: "〜てある describes a resultant state left in place because someone intentionally performed an action for a purpose (prep before opening, pinned notices, set rooms). It ONLY uses transitive verbs (他動詞). When describing the resulting state without highlighting the doer, the object particle を shifts to が (or は as topic).",
    },
    notes: {
      id: "Dalam konteks kerja sopan di kafe atau pengumuman (seperti catatan Miki di papan pengumuman), gunakan bentuk sopan 〜てあります / 〜てありません. Bandingkan dengan aksi biasa: 掲示板にメモを貼りました ('saya menempelkan memo', fokus aksi lampau) vs 掲示板にメモが貼ってあります ('memo sudah tertempel di papan', fokus keadaan sekarang yang memang disiapkan).",
      en: "In polite workplace speech and notices, use 〜てあります / 〜てありません. Compare the action 掲示板にメモを貼りました (action happened) with 掲示板にメモが貼ってあります (the memo is posted there now on purpose).",
    },
    formation: {
      id: "Keadaan benda (umum): [Tempat] に + [Benda] が + 他動詞-て + ある / あります. ｜ Topik: [Benda] は + 他動詞-て + ある / あります. ｜ Bentuk negatif: 〜てありません（kasual: 〜てない, contoh: まだ消してありません）.",
      en: "Standard state: [Place] に + [Object] が + V-trans-て + ある / あります. | Topicized: [Object] は + V-trans-て + ある / あります. | Negative: 〜てありません.",
    },
    commonMistakes: [
      {
        wrong: "窓が開いてあります。",
        right: "窓が開けてあります。",
        explanation: {
          id: "開く adalah intransitif sehingga tidak pernah dipasangkan dengan 〜てある. Wajib ubah menjadi transitif 開ける → 開けてあります ('sudah sengaja dibuka', misalnya agar udara masuk).",
          en: "開く is intransitive and cannot combine with 〜てある. Use the transitive verb 開ける → 開けてあります.",
        },
      },
      {
        wrong: "エアコンがもう止まってあります。",
        right: "エアコンがもう止めてあります。",
        explanation: {
          id: "止まる (berhenti sendiri) adalah intransitif. Untuk menyatakan AC sengaja sudah dimatikan sebelum pulang, gunakan bentuk transitif 止める → 止めてあります.",
          en: "止まる is intransitive. To state the AC was intentionally turned off before leaving, use transitive 止める → 止めてあります.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-imasu-state", "grammar-n4-te-aru-vs-te-iru"],
    relatedIds: ["grammar-n4-transitive-intransitive", "grammar-n5-te-form-sequence"],
    examples: [
      {
        segments: [
          s("掲示板", "Keijiban", "けいじばん"),
          s("に", "ni"),
          sf("明日", "ashita", "あした"),
          s("の", "no"),
          s("シフト", "shifuto", "しふと"),
          s("が", "ga"),
          s("貼って", "hatte", "はって"),
          s("あります。", "arimasu."),
        ],
        translation: {
          id: "Di papan pengumuman sudah ditempel jadwal shift besok.",
          en: "Tomorrow's shift schedule is posted on the bulletin board.",
        },
      },
      {
        segments: [
          s("テーブル", "Teeburu"),
          s("の", "no"),
          s("上", "ue", "うえ"),
          s("に", "ni"),
          s("メニュー", "menyuu"),
          s("が", "ga"),
          s("並べて", "narabete", "ならべて"),
          s("ある", "aru"),
          s("よ。", "yo."),
        ],
        translation: {
          id: "Di atas meja menu-menunya sudah ditata berjajar, lho. (kasual)",
          en: "The menus are already laid out on the tables. (casual)",
        },
      },
      {
        segments: [
          s("暑い", "Atsui", "あつい"),
          s("ので、", "node,"),
          s("エアコン", "eakon"),
          s("が", "ga"),
          s("もう", "mou"),
          s("つけて", "tsukete"),
          s("あります。", "arimasu."),
        ],
        translation: {
          id: "Karena panas, AC sudah sengaja dinyalakan.",
          en: "Because it is hot, the air conditioner has been turned on in advance.",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-te-aru-vs-te-iru",
    pattern: "〜てある vs 〜ている（結果の状態）",
    title: {
      id: "Membedakan 〜てある (Sengaja) vs 〜ている (Observasi)",
      en: "〜てある (Intentional Prep) vs 〜ている (Observed State)",
    },
    explanation: {
      id: "Dalam bahasa Indonesia, 「窓が開けてある」 dan 「窓が開いている」 sama-sama bisa terdengar seperti 'jendela sedang/sudah terbuka'. Bahasa Jepang membedakan niatnya, memperluas Bridge Pattern N5 「〜ています」 (keadaan hasil): pakai 「他動詞-てある」 ketika kamu tahu/menekankan seseorang sengaja melakukannya demi tujuan tertentu (persiapan). Pakai 「自動詞-ている」 ketika kamu sekadar mengamati kondisi apa adanya tanpa menonjolkan siapa atau mengapa — termasuk kejadian tidak sengaja seperti rusak, kotor, atau jatuh.",
      en: "Indonesian translates both 窓が開けてある and 窓が開いている as 'the window is open', yet Japanese distinguishes intent—extending N5's state 〜ています: use transitive 〜てある to imply someone deliberately left it that way for a purpose, and intransitive 〜ている to objectively report an observed state (including accidents like broken, dirty, or fallen items).",
    },
    notes: {
      id: "Waspada jebakan ketiga: bila kamu memakai kata kerja TRANSITIF dengan 〜ている (misalnya ドアを開けている), maknanya bukan 'pintu dalam keadaan terbuka', melainkan 'seseorang sedang dalam proses membuka pintu' (atau kebiasaan rutin). Gunakan pasangan intransitifnya (ドアが開いている) untuk menyebut keadaan observasi.",
      en: "Watch the third trap: transitive + 〜ている (ドアを開けている) means 'someone is currently opening the door' (progressive action), NOT 'the door is open'. Use the intransitive verb (ドアが開いている) for an observed state.",
    },
    formation: {
      id: "Persiapan sengaja: [Benda] が + 他動詞-てある (開けてある, 並べてある, 消してある, 止めてある). ｜ Keadaan observasi/tanpa niat: [Benda] が + 自動詞-ている (開いている, 閉まっている, ついている, 消えている, 壊れている, 汚れている, 落ちている, 割れている). ｜ Sedang dilakukan: [Pelaku] は + [Benda] を + 他動詞-ている.",
      en: "Deliberate state: [Object] が + V-trans-てある. | Observed/unintentional state: [Subject] が + V-intrans-ている. | Ongoing action: [Agent] は + [Object] を + V-trans-ている.",
    },
    commonMistakes: [
      {
        wrong: "あ、コップが割れてあります。",
        right: "あ、コップが割れています。",
        explanation: {
          id: "Tidak ada orang yang sengaja memecahkan gelas demi persiapan kafe, dan 割れる adalah intransitif. Untuk kejadian rusak/pecah/jatuh yang kamu temukan, selalu pakai 自動詞-ている (割れています, 壊れています, 落ちています).",
          en: "A broken glass is an unintended observed state and 割れる is intransitive, so always use 〜ている (割れています, 壊れています, 落ちています).",
        },
      },
      {
        wrong: "見て、奥の電灯が消しています。",
        right: "見て、奥の電灯が消えています。 / 奥の電灯が消してあります。",
        explanation: {
          id: "電灯が消しています salah karena 消す adalah transitif sehingga 〜ている menjadi aksi progresif. Pilih 消えています (hanya melaporkan lampu tampak mati) atau 消してあります (menekankan memang sudah sengaja dimatikan).",
          en: "消す + 〜ている expresses an ongoing action, not a state. Say 消えています to report the light is off, or 消してあります if it was deliberately turned off.",
        },
      },
      {
        wrong: "ドアが閉まってあります。（tujuan: keamanan malam）",
        right: "ドアが閉めてあります。",
        explanation: {
          id: "閉まる tidak boleh dipasangkan dengan 〜てある karena intransitif. Bila ingin menekankan pintu sengaja sudah dikunci/ditutup demi keamanan, gunakan transitif 閉める → 閉めてあります.",
          en: "閉まる is intransitive and cannot take 〜てある. Use transitive 閉める → 閉めてあります to emphasize intentional closing.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-te-imasu-state", "grammar-n5-te-imasu-progressive"],
    relatedIds: [
      "grammar-n4-te-aru",
      "grammar-n4-transitive-intransitive",
      "grammar-n4-potential-ga-wo",
    ],
    examples: [
      {
        segments: [
          s("あ、", "A,"),
          s("奥", "oku", "おく"),
          s("の", "no"),
          s("いす", "isu"),
          s("が", "ga"),
          s("壊れて", "kowarete", "こわれて"),
          s("います。", "imasu."),
        ],
        translation: {
          id: "Oh, kursi di bagian belakang rusak. (observasi kondisi)",
          en: "Oh, the chair in the back is broken. (observed state)",
        },
      },
      {
        segments: [
          s("入口", "Iriguchi", "いりぐち"),
          s("の", "no"),
          s("ドア", "doa"),
          s("は", "wa"),
          s("もう", "mou"),
          s("閉めて", "shimete", "しめて"),
          s("あります", "arimasu"),
          s("から、", "kara,"),
          s("安心", "anshin", "あんしん"),
          s("して", "shite"),
          s("ください。", "kudasai."),
        ],
        translation: {
          id: "Pintu masuknya sudah sengaja ditutup, jadi tenang saja. (persiapan sengaja)",
          en: "The entrance door has already been closed for you, so please rest assured. (intentional prep)",
        },
      },
      {
        segments: [
          s("床", "Yuka", "ゆか"),
          s("が", "ga"),
          s("汚れている", "yogorete iru", "よごれている"),
          s("よ。", "yo."),
          s("あとで", "Ato de"),
          s("いっしょに", "issho ni"),
          s("ふこう。", "fukou."),
        ],
        translation: {
          id: "Lantainya kotor, tuh. Nanti kita lap bareng ya. (kasual, observasi)",
          en: "The floor is dirty. Let us wipe it together later. (casual, observed state)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
];
