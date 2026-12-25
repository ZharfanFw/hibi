import type { LearningUnit, TokenSegment } from "@/lib/content/schema";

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
 * JLPT N4 Stage 1 Review Unit (order: 5 within Track jlpt-n4, tier: "free").
 * Consolidates n4-s1-u01..u04 with NO new core kanji, vocab, or grammar.
 */
export const UNIT_N4_S1_R01: LearningUnit = {
  id: "n4-s1-r01-s1-checkpoint",
  slug: "n4-s1-r01-s1-checkpoint",
  stageId: "n4-s1",
  unitKind: "review",
  order: 5,
  level: "N4",
  tier: "free",
  sourceType: "original",
  estimatedMinutes: 30,
  title: {
    id: "Review Unit Stage 1: Kemampuan, Persiapan, Perubahan & Rencana",
    en: "Stage 1 Review: Ability, Preparation, Change & Plans",
  },
  summary: {
    id: "Ulasan terpadu empat unit pertama JLPT N4 tanpa pola inti baru: peta pola ringkas, pasangan rancu (可能形 vs 意向形, matriks 自動詞/他動詞, 〜てある vs 〜ておく vs 〜ている, 〜ようにする vs 〜ことにする), bacaan & audio evaluasi satu bulan Raka, serta 12 soal kontekstual termasuk starOrder.",
    en: "Integrative review of the first four JLPT N4 units with zero new core items: compact pattern map, confused-pair comparisons (可能形 vs 意向形, transitive/intransitive matrix, 〜てある vs 〜ておく vs 〜ている, 〜ようにする vs 〜ことにする), Raka's one-month reading & listening check-in, and 12 mixed contextual questions including starOrder.",
  },
  canDo: {
    id: "Saya mampu membedakan bentuk potensial vs volisional, pasangan kata kerja transitif/intransitif, status hasil vs persiapan di muka, kebiasaan vs keputusan, serta perubahan kemampuan atau jadwal di situasi nyata.",
    en: "I can accurately distinguish potential vs volitional forms, transitive/intransitive pairs, intentional state vs advance prep, habit efforts vs decisions, and gradual ability or schedule changes in real contexts.",
  },
  storyOpener: {
    id: "Genap satu bulan Raka menyeimbangkan baito di kafe Miki dan kuliah tahun kedua bersama Siti, Haruka, dan Kenji. Sebelum melangkah ke Stage 2 (alasan & kalimat syarat), mari tinjau seluruh pola Stage 1 lewat catatan refleksi, rapat singkat perubahan shift, dan latihan campuran 12 soal.",
    en: "One full month into juggling cafe shifts under Miki and sophomore seminar life with Siti, Haruka, and Kenji, let's pause before Stage 2 (reasons & conditionals) to consolidate every Stage 1 pattern through Raka's reflection note, a shift check-in audio, and 12 mixed questions.",
  },
  prerequisiteUnitIds: ["n4-s1-u04-plans-volitional"],
  kanjiIds: [],
  coreVocabIds: [],
  bonusVocabIds: [],
  vocabIds: [],
  grammarIds: [
    "grammar-n4-potential-form",
    "grammar-n4-mieru-kikoeru",
    "grammar-n4-potential-ga-wo",
    "grammar-n4-transitive-intransitive",
    "grammar-n4-te-aru",
    "grammar-n4-te-aru-vs-te-iru",
    "grammar-n4-te-oku",
    "grammar-n4-you-ni-suru",
    "grammar-n4-you-ni-naru",
    "grammar-n4-naku-naru",
    "grammar-n4-volitional-form",
    "grammar-n4-volitional-to-omou",
    "grammar-n4-yotei-da",
    "grammar-n4-koto-ni-suru-naru",
  ],
  dokkaiIds: ["dokkai-n4-s1-r01-first-month-reflection"],
  choukaiIds: ["choukai-n4-s1-r01-first-month-check"],
  dialogues: [
    {
      id: "dlg-n4-s1-r01-recap",
      register: "polite",
      title: {
        id: "Obrolan Evaluasi Bulan Pertama (Siti, Raka, Haruka & Kenji — Sopan)",
        en: "One-Month Catch-Up (Siti, Raka, Haruka & Kenji — Polite)",
      },
      context: {
        id: "Di ruang diskusi kampus, teman-teman menanyakan perkembangan baito Raka sekaligus merencanakan kunjungan bersama ke kafe Miki minggu depan.",
        en: "At the campus lounge, friends ask how Raka's cafe job is going and plan a group visit next week.",
      },
      audio: { url: "/audio/dialogues-n4/n4-s1-r01-recap.mp3" },
      turns: [
        {
          speaker: "Siti",
          segments: [
            s("ラカさん、", "Raka-san,"),
            s("バイトと", "baito to"),
            s("ゼミの", "zemi no"),
            s("両立、", "ryouritsu,", "りょうりつ"),
            s("最近", "saikin", "さいきん"),
            s("は", "wa"),
            s("どうですか。", "dou desu ka."),
          ],
          translation: {
            id: "Raka, bagaimana keseimbangan antara baito dan seminarmu belakangan ini?",
            en: "Raka, how has balancing your part-time job and seminar been lately?",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("だいぶ", "Daibu"),
            s("慣れました。", "naremashita.", "なれました"),
            s("毎朝", "Maiasa", "まいあさ"),
            s("メモを", "memo o"),
            s("確認", "kakunin", "かくにん"),
            s("する", "suru"),
            s("ように", "you ni"),
            s("したら、", "shitara,"),
            s("忘れ物", "wasuremono", "わすれもの"),
            s("が", "ga"),
            s("なく", "naku"),
            s("なりました。", "narimashita."),
          ],
          translation: {
            id: "Sudah lumayan terbiasa. Sejak membiasakan diri mengecek catatan tiap pagi, aku tidak lagi melupakan barang.",
            en: "I've gotten pretty used to it. Once I made a habit of checking notes every morning, I stopped forgetting things.",
          },
        },
        {
          speaker: "Haruka",
          segments: [
            s("いいですね！", "Ii desu ne!"),
            s("カフェの", "Kafe no"),
            s("窓", "mado", "まど"),
            s("から、", "kara,"),
            s("駅前", "ekimae", "えきまえ"),
            s("の", "no"),
            s("桜", "sakura", "さくら"),
            s("も", "mo"),
            s("まだ", "mada"),
            s("見えますか。", "miemasu ka.", "みえますか"),
          ],
          translation: {
            id: "Bagus sekali! Dari jendela kafe, bunga sakura depan stasiun masih terlihat?",
            en: "That's great! Can you still see the cherry blossoms outside the station from the cafe window?",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("はい、", "Hai,"),
            s("よく", "yoku"),
            s("見えますよ。", "miemasu yo.", "みえますよ"),
            s("開店前", "Kaiten mae", "かいてんまえ"),
            s("に", "ni"),
            s("テーブルを", "teeburu o"),
            s("並べて、", "narabete,", "ならべて"),
            s("メニューも", "menyuu mo"),
            s("置いて", "oite", "おいて"),
            s("あるんです。", "aru n desu."),
          ],
          translation: {
            id: "Iya, terlihat jelas kok. Sebelum buka, meja sudah ditata dan menu pun sudah sengaja diletakkan.",
            en: "Yes, very clearly! Before opening, the tables are lined up and menus are already laid out.",
          },
        },
        {
          speaker: "Kenji",
          segments: [
            s("じゃあ、", "Jaa,"),
            s("来週", "raishuu", "らいしゅう"),
            s("の", "no"),
            s("ゼミの", "zemi no"),
            s("報告会", "houkokukai", "ほうこくかい"),
            s("の", "no"),
            s("あと、", "ato,"),
            s("みんなで", "minna de"),
            s("カフェに", "kafe ni"),
            s("行こう", "ikou", "いこう"),
            s("と", "to"),
            s("思って", "omotte", "おもって"),
            s("います。", "imasu."),
          ],
          translation: {
            id: "Kalau begitu, setelah sesi laporan seminar minggu depan, aku berniat mengajak semuanya mampir ke kafe.",
            en: "Then after next week's seminar presentation, I'm thinking we can all drop by the cafe together.",
          },
        },
        {
          speaker: "Siti",
          segments: [
            s("賛成です！", "Sansei desu!", "さんせいです"),
            s("その日", "Sono hi", "そのひ"),
            s("は", "wa"),
            s("予約", "yoyaku", "よやく"),
            s("して", "shite"),
            s("おいて", "oite"),
            s("もらいましょうか。", "moraimashou ka."),
          ],
          translation: {
            id: "Setuju! Bagaimana kalau hari itu kita minta dipesankan meja terlebih dahulu?",
            en: "Count me in! Shall we ask him to reserve a table for us in advance that day?",
          },
        },
      ],
    },
  ],
  cultureNote: {
    id: "Trik cepat JLPT N4 Stage 1: periksa dulu apakah predikatnya berasal dari **kemampuan** (可能形 → objek biasanya が), **rencana/ajakan** (意向形 〜よう / 〜おう), atau **sudut pandang aksi** (他動詞を vs 自動詞が). Di tempat kerja Jepang (*baito*), kalimat seperti 「〜ておきます」 dan 「〜ことになりました」 sangat umum dipakai agar tanggung jawab persiapan dan ketetapan atasan terdengar jelas namun tetap sopan.",
    en: "Quick JLPT N4 Stage 1 tip: check whether the predicate marks **ability** (potential, favoring が), **intention/invitation** (volitional 〜よう/〜おう), or **agency** (transitive を vs intransitive が). In Japanese part-time workplaces, 〜ておきます and 〜ことになりました clearly communicate advance prep and team/manager decisions politely.",
  },
  reviewSummary: {
    patternMap: [
      {
        id: "可能形 (Mampu) vs 意向形 (Ajak/Niat) — Grup 1: 書く → 書ける (e-row+る) vs 書こう (o-row+う); Grup 2: 食べる → 食べられる vs 食べよう; Grup 3: する → できる vs しよう, 来る → こられる vs こよう.",
        en: "Potential vs Volitional — Godan: 書く → 書ける (e-row+る) vs 書こう (o-row+う); Ichidan: 食べる → 食べられる vs 食べよう; Irregular: する → できる vs しよう, 来る → こられる vs こよう.",
      },
      {
        id: "Matriks 自動詞 / 他動詞 — 開ける↔開く, 閉める↔閉まる, つける↔つく, 消す↔消える, 並べる↔並ぶ, 壊す↔壊れる, 落とす↔落ちる, 決める↔決まる, 変える↔変わる, 集める↔集まる.",
        en: "Transitive / Intransitive Matrix — 開ける↔開く, 閉める↔閉まる, つける↔つく, 消す↔消える, 並べる↔並ぶ, 壊す↔壊れる, 落とす↔落ちる, 決める↔決まる, 変える↔変わる, 集める↔集まる.",
      },
      {
        id: "〜てある vs 〜ておく vs 〜ている — 他動詞+ておく (aksi persiapan sebelum waktu tertentu); 他動詞+が〜てある (hasil yang sengaja disiapkan); 自動詞+が〜ている (status keadaan teramati tanpa menyorot pelaku).",
        en: "〜てある vs 〜ておく vs 〜ている — transitive+ておく (doing prep ahead of time); が+transitive+てある (intentional resulting state); が+intransitive+ている (observed resulting state).",
      },
      {
        id: "〜ようにする vs 〜ことにする — 〜ようにする = upaya kebiasaan berulang/menjaga perilaku (V-kamus/V-ない); 〜ことにする = keputusan tegas pribadi (pilihan sadar satu titik waktu).",
        en: "〜ようにする vs 〜ことにする — 〜ようにする = ongoing effort/habit; 〜ことにする = decisive personal choice.",
      },
      {
        id: "〜ようになる vs 〜なくなる — 〜ようになる = perubahan bertahap menuju bisa/terbiasa (sering dengan 可能形); 〜なくなる = berhenti melakukan atau hilangnya keadaan/kebiasaan sebelumnya.",
        en: "〜ようになる vs 〜なくなる — 〜ようになる = gradual shift to being able/doing; 〜なくなる = no longer doing or losing a previous state.",
      },
      {
        id: "〜予定だ vs 〜つもり vs 〜ことになる — 〜予定だ = jadwal/agenda objektif (Nの/V-kamus); 〜つもり = niat pribadi penutur; 〜ことになる = ketetapan pihak luar, aturan, atau hasil rapat tim.",
        en: "〜予定だ vs 〜つもり vs 〜ことになる — 〜予定だ = scheduled plan; 〜つもり = speaker's personal intent; 〜ことになる = external/group decision or rule.",
      },
    ],
    confusedPairs: [
      {
        title: {
          id: "可能形 vs 意向形 (grammar-n4-potential-form vs grammar-n4-volitional-form)",
          en: "Potential vs Volitional (grammar-n4-potential-form vs grammar-n4-volitional-form)",
        },
        items: [
          {
            id: "○ 日本語が 話せます (saya bisa bicara) ｜ 漢字で 書けます (bisa menulis)",
            en: "○ 話せます (can speak) | 書けます (can write)",
          },
          {
            id: "○ みんなで 話そう (ayo ngobrol) ｜ 先生に 相談しようと思う (berniat berdiskusi)",
            en: "○ 話そう (let's talk) | 相談しようと思う (thinking of consulting)",
          },
        ],
        tip: {
          id: "Perhatikan vokal ujung Godan: bunyi **e + る** = bisa (可能形), bunyi **o + う** = ayo/berniat (意向形).",
          en: "Check the Godan vowel shift: **e-row + る** = potential, **o-row + う** = volitional.",
        },
      },
      {
        title: {
          id: "Matriks 他動詞 (を) vs 自動詞 (が) (grammar-n4-transitive-intransitive)",
          en: "Transitive (を) vs Intransitive (が) (grammar-n4-transitive-intransitive)",
        },
        items: [
          {
            id: "○ 窓を 開ける・電気を 消す・カップを 並べる (ada pelaku + を)",
            en: "○ Agent performs action with を (開ける, 消す, 並べる)",
          },
          {
            id: "○ 窓が 開く・電気が 消える・お客さんが 並ぶ (terjadi/tampak + が)",
            en: "○ Event/state occurs with が (開く, 消える, 並ぶ)",
          },
        ],
        tip: {
          id: "Lihat partikelnya: pasangan yang berakhiran **〜える** sering transitif (例外: 消える/割れる/折れる/壊れる adalah intransitif!), sedangkan **〜まる/〜く/〜ぶ** cenderung intransitif.",
          en: "Pair partikel cues with verb endings, and memorize the exception group (消える, 割れる, 折れる, 壊れる = intransitive).",
        },
      },
      {
        title: {
          id: "〜てある vs 〜ておく vs 〜ている (grammar-n4-te-aru / te-oku / te-aru-vs-te-iru)",
          en: "〜てある vs 〜ておく vs 〜ている (grammar-n4-te-aru / te-oku / te-aru-vs-te-iru)",
        },
        items: [
          {
            id: "○ メニューを 置いて おく (aksi persiapan sekarang demi nanti) ｜ 予約の メモが 書いて ある (hasil yang sengaja disiapkan)",
            en: "○ 置いておく (prep action) | 書いてある (intentional resulting state)",
          },
          {
            id: "○ ドアが 閉まって いる (sekadar mengamati pintu tertutup)",
            en: "○ 閉まっている (neutral observation of state)",
          },
        ],
        tip: {
          id: "Bila masih proses menyiapkan → **〜ておく**; bila hasil persiapan sengaja sudah ada → **が〜てある**; bila hanya melapor kondisi → **自動詞＋ている**.",
          en: "Preparing ahead → **〜ておく**; intentional prep already in place → **が〜てある**; neutral observed state → **intransitive + ている**.",
        },
      },
      {
        title: {
          id: "〜ようにする vs 〜ことにする (grammar-n4-you-ni-suru vs grammar-n4-koto-ni-suru-naru)",
          en: "〜ようにする vs 〜ことにする (grammar-n4-you-ni-suru vs grammar-n4-koto-ni-suru-naru)",
        },
        items: [
          {
            id: "○ 毎朝 復習する ように している (terus diusahakan jadi kebiasaan)",
            en: "○ 復習するようにしている (ongoing effort/habit)",
          },
          {
            id: "○ 木曜の シフトは 金曜に 変える ことに した (keputusan tegas pada satu momen)",
            en: "○ 金曜に変えることにした (firm one-time decision)",
          },
        ],
        tip: {
          id: "Gunakan **ようにする** untuk usaha konsisten sehari-hari dan **ことにする** untuk pilihan/ketetapan tegas.",
          en: "Use **ようにする** for repeated effort and **ことにする** for decisive choices.",
        },
      },
      {
        title: {
          id: "〜ようになる vs 〜なくなる (grammar-n4-you-ni-naru vs grammar-n4-naku-naru)",
          en: "〜ようになる vs 〜なくなる (grammar-n4-you-ni-naru vs grammar-n4-naku-naru)",
        },
        items: [
          {
            id: "○ 一人で 案内できる ように なった (dari tidak bisa → jadi bisa)",
            en: "○ 案内できるようになった (came to be able to)",
          },
          {
            id: "○ 遅刻しなく なった / 残業が なく なった (dari ada/sering → berhenti/hilang)",
            en: "○ 遅刻しなくなった / 残業がなくなった (stopped happening)",
          },
        ],
        tip: {
          id: "Periksa arah perubahan: bertambah/mampu → **〜ようになる**; hilang/berhenti → **〜なくなる**.",
          en: "Check direction: gained ability/habit → **〜ようになる**; ceased/disappeared → **〜なくなる**.",
        },
      },
      {
        title: {
          id: "〜予定だ vs 〜つもり vs 〜ことになる (grammar-n4-yotei-da / n5-tsumori / koto-ni-suru-naru)",
          en: "〜予定だ vs 〜つもり vs 〜ことになる (grammar-n4-yotei-da / n5-tsumori / koto-ni-suru-naru)",
        },
        items: [
          {
            id: "○ 金曜に 会議の 予定だ (jadwal resmi) ｜ 勉強する つもりだ (niat pribadi)",
            en: "○ 会議の予定だ (scheduled agenda) | 勉強するつもりだ (personal intent)",
          },
          {
            id: "○ 締め切りが 木曜に 変わる ことに なった (ditetapkan pihak luar/dosen)",
            en: "○ 木曜に変わることになった (decided externally)",
          },
        ],
        tip: {
          id: "Tanyakan siapa pembuat keputusan: kalender/agenda → **予定**, hati saya → **つもり**, aturan/atasan/tim → **ことになる**.",
          en: "Ask who owns it: calendar → **予定**, my own intent → **つもり**, external/group outcome → **ことになる**.",
        },
      },
    ],
  },
  miniCheck: [
    {
      id: "n4-s1-r01-mc-q1",
      type: "grammar",
      prompt: {
        id: "「今は 一人で 英語の メニューを（　）ように なりました。」",
        en: "「今は 一人で 英語の メニューを（　）ように なりました。」",
      },
      segments: [
        s("今は", "Ima wa", "いまは"),
        sf("一人", "hitori", "ひとり"),
        s("で", "de"),
        s("英語の", "eigo no", "えいごの"),
        s("メニューを（　）ように", "menyuu o ( ) you ni"),
        s("なりました。", "narimashita."),
      ],
      options: [
        { id: "a", label: { id: "説明しよう", en: "説明しよう" } },
        { id: "b", label: { id: "説明できる", en: "説明できる" } },
        { id: "c", label: { id: "説明した", en: "説明した" } },
        { id: "d", label: { id: "説明して", en: "説明して" } },
      ],
      answerOptionId: "b",
      explanation: {
        id: "Perubahan kemampuan memakai bentuk potensial + 〜ようになる: 説明できる (bisa menjelaskan). 説明しよう adalah bentuk volisional (niat/ajakan).",
        en: "Gradual ability change uses potential + 〜ようになる: 説明できる.",
      },
      refIds: ["grammar-n4-potential-form", "grammar-n4-you-ni-naru"],
    },
    {
      id: "n4-s1-r01-mc-q2",
      type: "grammar",
      prompt: {
        id: "Pilih bentuk yang tepat: 「カフェの 窓から、駅前の 並木が よく（　）。」",
        en: "Choose the right perception verb: 「カフェの 窓から、駅前の 並木が よく（　）。」",
      },
      options: [
        { id: "a", label: { id: "見られます", en: "見られます" } },
        { id: "b", label: { id: "見ます", en: "見ます" } },
        { id: "c", label: { id: "見えます", en: "見えます" } },
        { id: "d", label: { id: "見ようと思います", en: "見ようと思います" } },
      ],
      answerOptionId: "c",
      explanation: {
        id: "Pemandangan yang secara alami masuk ke pandangan mata dari jendela memakai 見える (見えます), bukan 見られる yang menekankan izin/sarana.",
        en: "Involuntary visual perception uses 見える (見えます), whereas 見られる expresses intentional ability or opportunity.",
      },
      refIds: ["grammar-n4-mieru-kikoeru"],
    },
    {
      id: "n4-s1-r01-mc-q3",
      type: "grammar",
      prompt: {
        id: "Pilih pasangan partikel + kata kerja yang paling tepat: 「風が 強かったので、窓（　）自然に（　）。」",
        en: "Choose the correct particle and verb: 「風が 強かったので、窓（　）自然に（　）。」",
      },
      options: [
        { id: "a", label: { id: "を ／ 閉めました", en: "を / 閉めました" } },
        { id: "b", label: { id: "が ／ 閉まりました", en: "が / 閉まりました" } },
        { id: "c", label: { id: "を ／ 閉まりました", en: "を / 閉まりました" } },
        { id: "d", label: { id: "が ／ 閉めました", en: "が / 閉めました" } },
      ],
      answerOptionId: "b",
      explanation: {
        id: "Karena jendela tertutup sendiri akibat angin (tanpa pelaku manusia), gunakan partikel が + kata kerja intransitif 閉まりました.",
        en: "Since the wind caused the window to shut spontaneously, pair が with intransitive 閉まりました.",
      },
      refIds: ["grammar-n4-transitive-intransitive", "vocab-n4-shimaru"],
    },
    {
      id: "n4-s1-r01-mc-q4",
      type: "grammar",
      prompt: {
        id: "「あ、テーブルに 明日の カップが もう（　）。」 (sudah sengaja ditata sebelumnya)",
        en: "「あ、テーブルに 明日の カップが もう（　）。」 (intentionally arranged in advance)",
      },
      options: [
        { id: "a", label: { id: "並べてあります", en: "並べてあります" } },
        { id: "b", label: { id: "並んでいます", en: "並んでいます" } },
        { id: "c", label: { id: "並べています", en: "並べています" } },
        { id: "d", label: { id: "並んでおきます", en: "並んでおきます" } },
      ],
      answerOptionId: "a",
      explanation: {
        id: "Pola が + 他動詞てある (並べてあります) menunjukkan hasil persiapan yang sengaja dilakukan seseorang. 並んでいます dipakai untuk antrean atau status alami.",
        en: "が + transitive-てある (並べてあります) expresses an intentional resulting state left ready.",
      },
      refIds: ["grammar-n4-te-aru", "grammar-n4-te-aru-vs-te-iru", "vocab-n4-naraberu"],
    },
    {
      id: "n4-s1-r01-mc-q5",
      type: "grammar",
      prompt: {
        id: "「会議の 前に、資料を コピーして（　）ます。」",
        en: "「会議の 前に、資料を コピーして（　）ます。」",
      },
      options: [
        { id: "a", label: { id: "あり", en: "あり" } },
        { id: "b", label: { id: "おき", en: "おき" } },
        { id: "c", label: { id: "み", en: "み" } },
        { id: "d", label: { id: "しまい", en: "しまい" } },
      ],
      answerOptionId: "b",
      explanation: {
        id: "Tindakan menyiapkan sesuatu di muka (sebelum rapat) bersama partikel を memakai 〜ておきます (コピーしておきます).",
        en: "Doing a task in advance (with を) uses 〜ておきます.",
      },
      refIds: ["grammar-n4-te-oku", "vocab-n4-junbi-suru"],
    },
    {
      id: "n4-s1-r01-mc-q6",
      type: "grammar",
      prompt: {
        id: "Susun potongan kalimat agar tepat di posisi ★: 「毎朝 ___ ___ ★ ___。」 (membiasakan mengecek memo)",
        en: "Arrange the pieces for slot ★: 「毎朝 ___ ___ ★ ___。」 (making a habit of checking notes)",
      },
      options: [
        { id: "a", label: { id: "ように", en: "ように" } },
        { id: "b", label: { id: "確認する", en: "確認する" } },
        { id: "c", label: { id: "しています", en: "しています" } },
        { id: "d", label: { id: "メモを", en: "メモを" } },
      ],
      starOrder: {
        prefix: "毎朝",
        starSlotIndex: 2,
        correctOrderOptionIds: ["d", "b", "a", "c"],
        suffix: "。",
      },
      answerOptionId: "a",
      explanation: {
        id: "Urutan utuh: 「毎朝 メモを 確認する ように しています。」 (d → b → a → c). Pola kebiasaan sadar adalah V-kamus + ようにしている. Slot ★ = ように (a).",
        en: "Complete sentence: 「毎朝 メモを 確認する ように しています。」 (d → b → a → c). ★ = ように (a).",
      },
      refIds: ["grammar-n4-you-ni-suru", "vocab-n4-kakunin-suru", "vocab-n4-memo"],
    },
    {
      id: "n4-s1-r01-mc-q7",
      type: "grammar",
      prompt: {
        id: "Lengkapi kalimat perubahan kebiasaan: 「毎日 早く 寝るように したら、もう 遅刻（　）。」 (sudah tidak terlambat lagi)",
        en: "Complete the habit-change sentence: 「毎日 早く 寝るように したら、もう 遅刻（　）。」 (no longer late)",
      },
      options: [
        { id: "a", label: { id: "する ように なりました", en: "する ように なりました" } },
        { id: "b", label: { id: "しなく なりました", en: "しなく なりました" } },
        { id: "c", label: { id: "しようと 思います", en: "しようと 思います" } },
        { id: "d", label: { id: "して あります", en: "して あります" } },
      ],
      answerOptionId: "b",
      explanation: {
        id: "Menyatakan kebiasaan buruk yang berhenti terjadi memakai V-ない (ku) + なる → 遅刻しなくなりました.",
        en: "Stopping a previous habit uses V-ない → 〜なくなる: 遅刻しなくなりました.",
      },
      refIds: ["grammar-n4-naku-naru", "vocab-n4-chikoku"],
    },
    {
      id: "n4-s1-r01-mc-q8",
      type: "grammar",
      prompt: {
        id: "Susun kalimat rencana eksternal sesuai slot ★: 「来月から ___ ___ ★ ___。」",
        en: "Arrange the external decision sentence for slot ★: 「来月から ___ ___ ★ ___。」",
      },
      options: [
        { id: "a", label: { id: "なりました", en: "なりました" } },
        { id: "b", label: { id: "休みが", en: "休みが" } },
        { id: "c", label: { id: "ことに", en: "ことに" } },
        { id: "d", label: { id: "木曜日に 変わる", en: "木曜日に 変わる" } },
      ],
      starOrder: {
        prefix: "来月から",
        starSlotIndex: 2,
        correctOrderOptionIds: ["b", "d", "c", "a"],
        suffix: "。",
      },
      answerOptionId: "c",
      explanation: {
        id: "Urutan utuh: 「来月から 休みが 木曜日に 変わる ことに なりました。」 (b → d → c → a). Ketetapan dari luar memakai V-kamus + ことになる. Slot ★ = ことに (c).",
        en: "Complete sentence: 「来月から 休みが 木曜日に 変わる ことに なりました。」 (b → d → c → a). ★ = ことに (c).",
      },
      refIds: ["grammar-n4-koto-ni-suru-naru", "vocab-n4-kawaru"],
    },
    {
      id: "n4-s1-r01-mc-q9",
      type: "grammar",
      prompt: {
        id: "Kenji mengajak teman dengan bentuk kasual (意向形): 「報告会の あと、みんなで カフェに（　）！」",
        en: "Kenji invites friends casually using the volitional form: 「報告会の あと、みんなで カフェに（　）！」",
      },
      options: [
        { id: "a", label: { id: "行ける", en: "行ける" } },
        { id: "b", label: { id: "行くこと", en: "行くこと" } },
        { id: "c", label: { id: "行こう", en: "行こう" } },
        { id: "d", label: { id: "行ってある", en: "行ってある" } },
      ],
      answerOptionId: "c",
      explanation: {
        id: "Bentuk volisional Godan untuk 行く adalah 行こう (ku → kou). 行ける adalah bentuk potensial.",
        en: "The Godan volitional of 行く is 行こう (ku → kou); 行ける is potential.",
      },
      refIds: ["grammar-n4-volitional-form", "grammar-n4-volitional-to-omou"],
    },
    {
      id: "n4-s1-r01-mc-q10",
      type: "listening",
      prompt: {
        id: "Dengarkan percakapan Miki, Raka & Kenji. Kapan rapat kafe bulan depan dijadwalkan?",
        en: "Listen to Miki, Raka & Kenji's check-in. When is next month's cafe meeting scheduled?",
      },
      audio: { url: "/audio/choukai-n4/choukai-n4-s1-r01-first-month-check.mp3" },
      options: [
        { id: "a", label: { id: "Rabu pagi", en: "Wednesday morning" } },
        { id: "b", label: { id: "Kamis siang", en: "Thursday afternoon" } },
        { id: "c", label: { id: "Jumat sore", en: "Friday evening" } },
        { id: "d", label: { id: "Sabtu malam", en: "Saturday night" } },
      ],
      answerOptionId: "c",
      explanation: {
        id: "Miki menyatakan 「会議は金曜の夕方の予定です。」 — rapat dijadwalkan pada hari Jumat sore, sedangkan Kamis adalah hari libur shift.",
        en: "Miki states 「会議は金曜の夕方の予定です。」 — Friday evening, while Thursday is the shift day off.",
      },
      refIds: ["grammar-n4-yotei-da", "vocab-n4-kaigi"],
    },
    {
      id: "n4-s1-r01-mc-q11",
      type: "listening",
      prompt: {
        id: "Dengarkan obrolan di ruang diskusi kampus. Mengapa Raka sekarang tidak lagi melupakan barang?",
        en: "Listen to the campus lounge catch-up. Why has Raka stopped forgetting things?",
      },
      audio: { url: "/audio/dialogues-n4/n4-s1-r01-recap.mp3" },
      options: [
        { id: "a", label: { id: "Karena ia membiasakan mengecek memo setiap pagi", en: "Because he makes a habit of checking notes every morning" } },
        { id: "b", label: { id: "Karena Siti selalu membawakan tas Raka", en: "Because Siti always carries his bag" } },
        { id: "c", label: { id: "Karena ia berhenti bekerja di kafe Miki", en: "Because he quit working at Miki's cafe" } },
        { id: "d", label: { id: "Karena ia tidak lagi menghadiri seminar", en: "Because he stopped attending seminar" } },
      ],
      answerOptionId: "a",
      explanation: {
        id: "Raka berkata 「毎朝メモを確認するようにしたら、忘れ物がなくなりました。」 — berkat kebiasaan mengecek catatan tiap pagi.",
        en: "Raka explains that checking notes every morning (〜ようにしたら) stopped him from forgetting things (〜なくなりました).",
      },
      refIds: ["grammar-n4-you-ni-suru", "grammar-n4-naku-naru", "vocab-n4-kakunin-suru"],
    },
    {
      id: "n4-s1-r01-mc-q12",
      type: "situation",
      prompt: {
        id: "Manajer memberi tahu aturan baru kafe bahwa shift akhir pekan ditentukan bergantian mulai bulan depan. Pola mana yang paling alami untuk menceritakannya ke teman?",
        en: "Your manager announces a new rule rotating weekend shifts starting next month. Which sentence sounds most natural when telling a friend?",
      },
      options: [
        { id: "a", label: { id: "来月から、週末の シフトは 交代する ことに なりました。", en: "来月から、週末の シフトは 交代する ことに なりました。" } },
        { id: "b", label: { id: "来月から、週末の シフトは 交代して あります。", en: "来月から、週末の シフトは 交代して あります。" } },
        { id: "c", label: { id: "来月から、週末の シフトは 交代できる つもりです。", en: "来月から、週末の シフトは 交代できる つもりです。" } },
        { id: "d", label: { id: "来月から、週末の シフトは 交代しようと なりました。", en: "来月から、週末の シフトは 交代しようと なりました。" } },
      ],
      answerOptionId: "a",
      explanation: {
        id: "Karena itu adalah ketetapan aturan dari pihak manajer/kafe (bukan keputusan pribadi), gunakan V-kamus + ことになる (〜ことになりました).",
        en: "Because it is a workplace rule decided externally, V-dict + 〜ことになりました is the natural choice.",
      },
      refIds: ["grammar-n4-koto-ni-suru-naru"],
    },
  ],
};
