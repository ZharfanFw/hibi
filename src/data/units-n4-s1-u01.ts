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

const U01_CORE = [
  "vocab-n4-arubaito",
  "vocab-n4-tenchou",
  "vocab-n4-tenin",
  "vocab-n4-tetsudau",
  "vocab-n4-sekkyaku",
  "vocab-n4-okyakusan",
  "vocab-n4-shifuto",
  "vocab-n4-mieru",
  "vocab-n4-kikoeru",
  "vocab-n4-yoyaku-suru",
  "vocab-n4-keiken",
  "vocab-n4-annai-suru",
  "vocab-n4-honyaku-suru",
  "vocab-n4-sagasu",
  "vocab-n4-mitsukeru",
  "vocab-n4-mitsukaru",
  "vocab-n4-naosu",
  "vocab-n4-shiraberu",
  "vocab-n4-hakobu",
  "vocab-n4-shumi",
  "vocab-n4-reji",
] as const;

const U01_BONUS = [
  "vocab-n4-tsuuyaku",
  "vocab-n4-egaku",
  "vocab-n4-tateru",
] as const;

const U01_KANJI = [
  "kanji-n4-naosu",
  "kanji-n4-kyaku",
  "kanji-n4-in",
  "kanji-n4-an",
  "kanji-n4-kei",
  "kanji-n4-ken",
  "kanji-n4-sagasu",
] as const;

/**
 * JLPT N4 Stage 1 Unit 1 (order: 1 within Track jlpt-n4, tier: "free").
 * Opens Raka's year-2 college & cafe baito arc with Miki, Kenji, and Haruka.
 * Wired into CONTENT_BUNDLE in Ticket 10.
 */
export const UNIT_N4_S1_U01: LearningUnit = {
  id: "n4-s1-u01-potential-form",
  slug: "n4-s1-u01-potential-form",
  stageId: "n4-s1",
  unitKind: "study",
  order: 1,
  level: "N4",
  tier: "free",
  sourceType: "original",
  estimatedMinutes: 25,
  title: {
    id: "Bentuk Potensial & Pembuka Arc Baito",
    en: "Potential Form & Starting a Part-Time Job",
  },
  summary: {
    id: "Kuasai bentuk potensial (可能形: 〜られる/〜える), perbedaan persepsi alami 見える・聞こえる vs 見られる・聞ける, dan partikel が vs を sambil memperluas Bridge Pattern N5 「〜ことができます」.",
    en: "Master the potential form (〜られる/〜える), involuntary perception (見える/聞こえる) vs intentional potential (見られる/聞ける), and が vs を marking—building on N5's 〜ことができます.",
  },
  canDo: {
    id: "Setelah unit ini, kamu bisa menjelaskan tugas apa yang mampu dan belum mampu kamu kerjakan di tempat baito maupun obrolan kampus dengan ragam sopan dan kasual.",
    en: "After this unit, you can naturally explain what you can and cannot do at a part-time job or on campus in both polite and casual registers.",
  },
  storyOpener: {
    id: "Memasuki tahun kedua kuliah, Raka mulai kerja paruh waktu (アルバイト) di kafe kecil milik Miki dekat stasiun bersama seniornya, Kenji. Di hari pertama, Miki menanyakan tugas apa saja yang bisa Raka tangani — dan Raka sadar bahwa kalimat 「〜ことができます」 yang ia pelajari di N5 terdengar agak kaku dibanding bentuk potensial (可能形) yang dipakai penutur asli.",
    en: "Entering year two of college, Raka starts a part-time job at Miki's small station-side cafe with senior Kenji. On day one, Miki asks which tasks he can handle—and Raka realizes the concise potential form feels much more natural than repeating N5's 〜ことができます.",
  },
  prerequisiteUnitIds: ["n5-s5-u04-ability-advice-plans"],
  kanjiIds: [...U01_KANJI],
  coreVocabIds: [...U01_CORE],
  bonusVocabIds: [...U01_BONUS],
  vocabIds: [...U01_CORE, ...U01_BONUS],
  grammarIds: [
    "grammar-n4-potential-form",
    "grammar-n4-mieru-kikoeru",
    "grammar-n4-potential-ga-wo",
  ],
  dokkaiIds: ["dokkai-n4-s1-u01-baito-memo"],
  choukaiIds: ["choukai-n4-s1-u01-baito-interview"],
  dialogues: [
    {
      id: "dlg-n4-s1-u01-polite",
      register: "polite",
      title: {
        id: "Hari Pertama Shift di Kafe (Raka & Miki — Sopan)",
        en: "First Cafe Shift Orientation (Raka & Miki — Polite)",
      },
      context: {
        id: "Miki menjelaskan tata ruang kafe dan menanyakan kemampuan Raka dalam melayani tamu memakai ragam sopan.",
        en: "Miki introduces the cafe layout and checks Raka's service skills using polite です/ます style.",
      },
      audio: { url: "/audio/dialogues-n4/n4-s1-u01-polite.mp3" },
      turns: [
        {
          speaker: "Miki",
          segments: [
            s("ラカさん、", "Raka-san,"),
            s("窓", "mado", "まど"),
            s("の", "no"),
            s("席", "seki", "せき"),
            s("から", "kara"),
            s("駅", "eki", "えき"),
            s("の", "no"),
            s("入口", "iriguchi", "いりぐち"),
            s("が", "ga"),
            s("よく", "yoku"),
            s("見えますよ。", "miemasu yo.", "みえますよ"),
          ],
          translation: {
            id: "Raka, dari kursi dekat jendela pintu masuk stasiun terlihat jelas, lho.",
            en: "Raka, the station entrance is clearly visible from the window seat.",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("本当", "Hontou", "ほんとう"),
            s("ですね。", "desu ne."),
            s("あ、", "A,"),
            s("奥", "oku", "おく"),
            s("に", "ni"),
            s("いても", "ite mo"),
            s("ドア", "doa"),
            s("の", "no"),
            s("音", "oto", "おと"),
            s("が", "ga"),
            s("聞こえますか。", "kikoemasu ka.", "きこえますか"),
          ],
          translation: {
            id: "Betul juga ya. Oh, apakah dari bagian belakang suara pintu masih terdengar?",
            en: "True! Oh, can you still hear the door sound from the back?",
          },
        },
        {
          speaker: "Miki",
          segments: [
            s("はい、", "Hai,"),
            s("しっかり", "shikkari"),
            s("聞こえます。", "kikoemasu.", "きこえます"),
            s("お客さん", "Okyakusan", "おきゃくさん"),
            s("が", "ga"),
            s("来たら、", "kitara,", "きたら"),
            s("席", "seki", "せき"),
            s("まで", "made"),
            s("案内", "annai", "あんない"),
            s("してください。", "shite kudasai."),
          ],
          translation: {
            id: "Ya, terdengar jelas. Kalau ada pelanggan datang, tolong arahkan ke kursinya.",
            en: "Yes, clearly. When a customer arrives, please guide them to a seat.",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("わかりました。", "Wakarimashita."),
            s("メニュー", "Menyuu"),
            s("の", "no"),
            s("説明", "setsumei", "せつめい"),
            s("は", "wa"),
            s("英語", "eigo", "えいご"),
            s("でも", "demo"),
            s("できます。", "dekimasu."),
          ],
          translation: {
            id: "Baik, mengerti. Penjelasan menu bisa saya lakukan dalam bahasa Inggris juga.",
            en: "Got it. I can explain the menu in English too.",
          },
        },
        {
          speaker: "Miki",
          segments: [
            s("それは", "Sore wa"),
            s("いいですね。", "ii desu ne."),
            s("あと、", "Ato,"),
            s("予約", "yoyaku", "よやく"),
            s("の", "no"),
            s("電話", "denwa", "でんわ"),
            s("が", "ga"),
            s("あったら", "attara"),
            s("ケンジさんに", "Kenji-san ni"),
            s("聞いて", "kiite", "きいて"),
            s("ください。", "kudasai."),
          ],
          translation: {
            id: "Bagus sekali. Lalu kalau ada telepon reservasi, silakan tanyakan kepada Kenji.",
            en: "That is great. Also, if a reservation call comes in, please ask Kenji.",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("はい、", "Hai,"),
            s("よろしく", "yoroshiku"),
            s("お願いします。", "onegai shimasu.", "おねがいします"),
          ],
          translation: {
            id: "Baik, mohon bimbingannya.",
            en: "Yes, thank you very much.",
          },
        },
      ],
    },
    {
      id: "dlg-n4-s1-u01-casual",
      register: "casual",
      title: {
        id: "Obrolan Kampus tentang Baito Baru (Raka & Haruka — Kasual)",
        en: "Campus Chat About the New Baito (Raka & Haruka — Casual)",
      },
      context: {
        id: "Setelah kuliah, Haruka menanyakan kabar kerja paruh waktu baru Raka dalam bentuk biasa (普通形).",
        en: "After class, Haruka asks Raka how his new part-time job is going using plain casual forms.",
      },
      audio: { url: "/audio/dialogues-n4/n4-s1-u01-casual.mp3" },
      turns: [
        {
          speaker: "Haruka",
          segments: [
            s("ラカ、", "Raka,"),
            s("新しい", "atarashii", "あたらしい"),
            s("バイト", "baito"),
            s("どう？", "dou?"),
            s("もう", "Mou"),
            s("レジ", "reji", "れじ"),
            s("打てる？", "uteru?", "うてる"),
          ],
          translation: {
            id: "Raka, baito barumu gimana? Sudah bisa operasikan kasir?",
            en: "Raka, how is the new job? Can you run the register yet?",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("ううん、", "Uun,"),
            s("まだ", "mada"),
            sf("一人", "hitori", "ひとり"),
            s("じゃ", "ja"),
            s("できないよ。", "dekinai yo."),
            s("ケンジさんに", "Kenji-san ni"),
            s("手伝って", "tetsudatte", "てつだって"),
            s("もらってる。", "moratteru."),
          ],
          translation: {
            id: "Belum, sendirian belum bisa. Masih dibantu Kenji.",
            en: "Nope, not alone yet. Kenji is helping me out.",
          },
        },
        {
          speaker: "Haruka",
          segments: [
            s("そっか。", "Sokka."),
            s("でも", "Demo"),
            s("ラカは", "Raka wa"),
            s("英語", "eigo", "えいご"),
            s("が", "ga"),
            s("話せるし、", "hanaseru shi,", "はなせるし"),
            s("案内", "annai", "あんない"),
            s("も", "mo"),
            s("できるから", "dekiru kara"),
            s("すごいよ。", "sugoi yo."),
          ],
          translation: {
            id: "Gitu ya. Tapi kamu kan bisa bahasa Inggris dan memandu tamu, keren kok.",
            en: "I see. Still, you can speak English and guide guests—that is awesome.",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("ありがとう。", "Arigatou."),
            sf("明日", "Ashita", "あした"),
            s("昼", "hiru", "ひる"),
            s("の", "no"),
            s("シフト", "shifuto", "しふと"),
            s("に", "ni"),
            s("入る", "hairu", "はいる"),
            s("から、", "kara,"),
            s("よかったら", "yokattara"),
            s("コーヒー", "koohii"),
            s("飲みに", "nomi ni", "のみに"),
            s("来て。", "kite.", "きて"),
          ],
          translation: {
            id: "Makasih. Besok aku masuk shift siang, kalau sempat mampir minum kopi ya.",
            en: "Thanks! I have the afternoon shift tomorrow, so come grab a coffee if you want.",
          },
        },
        {
          speaker: "Haruka",
          segments: [
            s("いいね！", "Ii ne!"),
            sf("明日", "Ashita", "あした"),
            s("授業", "jugyou", "じゅぎょう"),
            s("が", "ga"),
            s("終わったら", "owattara", "おわったら"),
            s("行ける", "ikeru", "いける"),
            s("かも。", "kamo."),
          ],
          translation: {
            id: "Asyik! Besok kalau kuliah selesai mungkin aku bisa mampir.",
            en: "Sounds great! I might be able to drop by after class tomorrow.",
          },
        },
        {
          speaker: "Raka",
          segments: [
            s("やった、", "Yatta,"),
            s("待ってるね。", "matteru ne.", "まってるね"),
          ],
          translation: {
            id: "Asyik, aku tunggu ya.",
            en: "Awesome, see you then!",
          },
        },
      ],
    },
  ],
  cultureNote: {
    id: "Dalam budaya baito Jepang, staf baru wajar langsung jujur soal apa yang belum dikuasai (まだ一人ではできません) daripada memaksakan diri dan membuat kesalahan di kasir. Perhatikan juga pergeseran register: saat berbicara dengan Miki atau Kenji, gunakan bentuk potensial sopan (〜できます / 〜話せます) dengan partikel が; saat mengobrol akrab dengan teman sebaya seperti Haruka, cukup bentuk biasa (打てる？ / 行けるかも). Hindari jebakan penutur Indonesia yang menerjemahkan semua 'bisa lihat/dengar' menjadi 見られる/聞ける — gunakan 見える/聞こえる bila gambar atau suara masuk alami ke indra.",
    en: "In Japanese part-time work culture, it is appreciated to honestly state what you cannot yet handle alone rather than risking mistakes at the register. Also watch register shifting: polite 〜できます/〜話せます with managers and seniors (Miki, Kenji), plain 〜打てる？/〜行けるかも with peers (Haruka). Avoid translating every 'can see/hear' as 見られる/聞ける when sensory input arrives naturally (見える/聞こえる).",
  },
  miniCheck: [
    {
      id: "n4-s1-u01-mc-q1",
      type: "grammar",
      prompt: {
        id: "Miki bertanya apakah Raka sanggup membawa kotak biji kopi seorang diri. Pilih bentuk potensial sopan yang tepat untuk 「運ぶ」.",
        en: "Miki asks if Raka can carry the coffee-bean box alone. Pick the right polite potential form of 「運ぶ」.",
      },
      segments: [
        s("この", "kono"),
        s("箱", "hako", "はこ"),
        s("、", ","),
        sf("一人", "hitori", "ひとり"),
        s("でも", "demo"),
        s("（　）？", "()?"),
      ],
      options: [
        { id: "a", label: { id: "運ばれますか", en: "運ばれますか" } },
        { id: "b", label: { id: "運べられますか", en: "運べられますか" } },
        { id: "c", label: { id: "運べますか", en: "運べますか" } },
        { id: "d", label: { id: "運びれますか", en: "運びれますか" } },
      ],
      answerOptionId: "c",
      explanation: {
        id: "運ぶ adalah kata kerja Grup 1 (godan): ubah akhiran ぶ → べ + る → 運べる (sopan: 運べます). 運ばれます adalah bentuk pasif, 運べられます salah menggandakan られる, dan 運びれます tidak ada dalam tata bahasa Jepang.",
        en: "運ぶ is a godan verb (ぶ → べ + る → 運べる, polite 運べます). 運ばれます is passive, 運べられます double-marks potential, and 運びれます is ungrammatical.",
      },
      refIds: ["grammar-n4-potential-form", "vocab-n4-hakobu"],
    },
    {
      id: "n4-s1-u01-mc-q2",
      type: "grammar",
      prompt: {
        id: "Raka melapor secara sopan kepada Miki bahwa ia bisa langsung memeriksa bahan alergi di dapur. Pilih bentuk baku untuk 「調べる」.",
        en: "Raka politely tells Miki he can check allergen info in the kitchen right away. Choose the standard potential form of 「調べる」.",
      },
      segments: [
        s("厨房", "Chuubou", "ちゅうぼう"),
        s("で", "de"),
        s("すぐ", "sugu"),
        s("（　）。", "()."),
      ],
      options: [
        { id: "a", label: { id: "調べられます", en: "調べられます" } },
        { id: "b", label: { id: "調べれます", en: "調べれます" } },
        { id: "c", label: { id: "調べえます", en: "調べえます" } },
        { id: "d", label: { id: "調べります", en: "調べります" } },
      ],
      answerOptionId: "a",
      explanation: {
        id: "調べる adalah kata kerja Grup 2 (ichidan): buang る + られる → 調べられる (sopan: 調べられます). Opsi 調べれます adalah ra-nuki kotoba (kasual, hindari di konteks sopan/JLPT), sedangkan 調べえます dan 調べります salah konjugasi.",
        en: "調べる is an ichidan verb, so standard potential is 調べられます. 調べれます is colloquial ra-nuki (avoid in polite/exam contexts), and the other two are invalid conjugations.",
      },
      refIds: ["grammar-n4-potential-form", "vocab-n4-shiraberu"],
    },
    {
      id: "n4-s1-u01-mc-q3",
      type: "grammar",
      prompt: {
        id: "Lengkapi kalimat perkenalan Raka saat melamar baito: pilih partikel paling baku untuk menandai bahasa yang ia kuasai.",
        en: "Complete Raka's line during his baito chat: pick the standard particle before a potential verb.",
      },
      segments: [
        s("英語", "Eigo", "えいご"),
        s("（　）", "()"),
        s("少し", "sukoshi", "すこし"),
        s("話せます。", "hanasemasu.", "はなせます"),
      ],
      options: [
        { id: "a", label: { id: "に", en: "に" } },
        { id: "b", label: { id: "で", en: "で" } },
        { id: "c", label: { id: "へ", en: "へ" } },
        { id: "d", label: { id: "が", en: "が" } },
      ],
      answerOptionId: "d",
      explanation: {
        id: "Dengan kata kerja bentuk potensial (話せます), objek kemampuan umumnya ditandai が (seperti 分かります dan できます). Partikel で dipakai sebagai alat/bahasa untuk aksi lain (英語で説明する), sedangkan に dan へ menandai arah/tujuan.",
        en: "Potential verbs like 話せます take が for the ability target. で marks the medium of another action (英語で説明する), while に and へ mark direction or destination.",
      },
      refIds: ["grammar-n4-potential-ga-wo"],
    },
    {
      id: "n4-s1-u01-mc-q4",
      type: "situation",
      prompt: {
        id: "Seorang tamu duduk di dekat jendela kafe dan memandang keluar. Miki ingin berkata secara alami bahwa pintu stasiun terlihat jelas dari sana.",
        en: "A guest sits by the cafe window looking out. Miki wants to say the station entrance is naturally visible from there.",
      },
      segments: [
        s("この", "Kono"),
        s("席", "seki", "せき"),
        s("から", "kara"),
        s("駅", "eki", "えき"),
        s("が", "ga"),
        s("よく", "yoku"),
        s("（　）。", "()."),
      ],
      options: [
        { id: "a", label: { id: "見られます", en: "見られます" } },
        { id: "b", label: { id: "見えます", en: "見えます" } },
        { id: "c", label: { id: "見ます", en: "見ます" } },
        { id: "d", label: { id: "見せます", en: "見せます" } },
      ],
      answerOptionId: "b",
      explanation: {
        id: "Pemandangan stasiun otomatis masuk ke mata tanpa perlu usaha atau izin khusus, sehingga wajib memakai 見えます. 見られます cocok untuk kesempatan menonton (misalnya film/pertandingan), 見ます berarti sengaja melihat, dan 見せます berarti memperlihatkan.",
        en: "The station naturally enters view from the seat, so use 見えます. 見られます is for having a chance to watch something, 見ます is intentional watching, and 見せます means 'to show'.",
      },
      refIds: ["grammar-n4-mieru-kikoeru", "vocab-n4-mieru"],
    },
    {
      id: "n4-s1-u01-mc-q5",
      type: "situation",
      prompt: {
        id: "Raka berada di dapur belakang kafe dan ingin memastikan apakah bunyi lonceng pintu masih masuk ke telinganya.",
        en: "Raka is in the back kitchen and checks whether the door chime reaches his ears.",
      },
      segments: [
        s("奥", "Oku", "おく"),
        s("に", "ni"),
        s("いても、", "ite mo,"),
        s("ドア", "doa"),
        s("の", "no"),
        s("音", "oto", "おと"),
        s("が", "ga"),
        s("（　）。", "()."),
      ],
      options: [
        { id: "a", label: { id: "聞こえます", en: "聞こえます" } },
        { id: "b", label: { id: "聞けます", en: "聞けます" } },
        { id: "c", label: { id: "聞きます", en: "聞きます" } },
        { id: "d", label: { id: "聞かれます", en: "聞かれます" } },
      ],
      answerOptionId: "a",
      explanation: {
        id: "Suara lonceng pintu terdengar secara alami tanpa sengaja disetel, sehingga bentuk yang tepat adalah 聞こえます. 聞けます dipakai untuk kesempatan mendengarkan (radio/musik/podcast), 聞きます adalah sengaja mendengar/bertanya, dan 聞かれます adalah pasif ('ditanya').",
        en: "The door chime is naturally audible, so 聞こえます is right. 聞けます implies opportunity to listen intentionally, 聞きます means 'listen/ask', and 聞かれます is passive.",
      },
      refIds: ["grammar-n4-mieru-kikoeru", "vocab-n4-kikoeru"],
    },
    {
      id: "n4-s1-u01-mc-q6",
      type: "vocab",
      prompt: {
        id: "Catatan reservasi yang hilang kemarin akhirnya ketemu di bawah meja kasir. Kata kerja mana yang paling tepat untuk rumpang ini?",
        en: "The reservation note lost yesterday was finally found under the register. Pick the best verb.",
      },
      segments: [
        sf("昨日", "Kinou", "きのう"),
        s("なくした", "nakushita"),
        s("メモ", "memo"),
        s("が", "ga"),
        s("レジ", "reji", "れじ"),
        s("の", "no"),
        s("下", "shita", "した"),
        s("で", "de"),
        s("（　）。", "()."),
      ],
      options: [
        { id: "a", label: { id: "探しました", en: "探しました" } },
        { id: "b", label: { id: "見つけました", en: "見つけました" } },
        { id: "c", label: { id: "見つかりました", en: "見つかりました" } },
        { id: "d", label: { id: "直しました", en: "直しました" } },
      ],
      answerOptionId: "c",
      explanation: {
        id: "Subjek yang diikuti が adalah benda (メモが ...), sehingga kata kerja intransitif 見つかりました ('ditemukan/ketemu') yang tepat. 見つけました ('menemukan') dan 探しました ('mencari') membutuhkan objek を dan pelaku orang, sedangkan 直しました berarti memperbaiki.",
        en: "The subject メモが requires the intransitive verb 見つかりました ('was found'). 見つけました and 探しました are transitive (taking を), and 直しました means 'fixed'.",
      },
      refIds: ["vocab-n4-mitsukaru", "vocab-n4-mitsukeru", "vocab-n4-sagasu"],
    },
    {
      id: "n4-s1-u01-mc-q7",
      type: "vocab",
      prompt: {
        id: "Raka ingin mengatakan dengan jujur kepada Miki bahwa ia belum punya riwayat bekerja di kafe sebelumnya.",
        en: "Raka honestly tells Miki he has no prior experience working at a cafe.",
      },
      segments: [
        s("カフェ", "Kafe"),
        s("の", "no"),
        s("（　）", "()"),
        s("は", "wa"),
        s("ありません。", "arimasen."),
      ],
      options: [
        { id: "a", label: { id: "予約", en: "予約" } },
        { id: "b", label: { id: "経験", en: "経験" } },
        { id: "c", label: { id: "翻訳", en: "翻訳" } },
        { id: "d", label: { id: "趣味", en: "趣味" } },
      ],
      answerOptionId: "b",
      explanation: {
        id: "経験 (けいけん) berarti pengalaman kerja/hidup. 予約 adalah reservasi, 翻訳 adalah terjemahan tulisan, dan 趣味 adalah hobi — ketiganya tidak cocok untuk menjelaskan belum pernah bekerja di kafe.",
        en: "経験 means experience. 予約 (reservation), 翻訳 (written translation), and 趣味 (hobby) do not fit prior work history.",
      },
      refIds: ["vocab-n4-keiken"],
    },
    {
      id: "n4-s1-u01-mc-q8",
      type: "kanji",
      prompt: {
        id: "Pada memo orientasi tertulis 「お客さんを席まで案内します」. Cara baca yang benar untuk kata 「案内」 adalah...",
        en: "The orientation memo says 「お客さんを席まで案内します」. What is the correct reading of 「案内」?",
      },
      options: [
        { id: "a", label: { id: "あんない", en: "あんない" } },
        { id: "b", label: { id: "あんだい", en: "あんだい" } },
        { id: "c", label: { id: "あんねい", en: "あんねい" } },
        { id: "d", label: { id: "えいよう", en: "えいよう" } },
      ],
      answerOptionId: "a",
      explanation: {
        id: "Kanji 案 dibaca アン dan 内 dibaca ナイ dalam gabungan 案内 (あんない, memandu/panduan). あんだい dan あんねい adalah pengecoh bunyi yang keliru, sedangkan えいよう berarti gizi (栄養).",
        en: "案 (アン) + 内 (ナイ) is read あんない (to guide/information). The other choices are common sound traps or an unrelated word.",
      },
      refIds: ["kanji-n4-an", "vocab-n4-annai-suru"],
    },
    {
      id: "n4-s1-u01-mc-q9",
      type: "grammar",
      prompt: {
        id: "Susun 4 potongan menjadi kalimat 「Di kafe ini, kami sedang mencari staf yang bisa berbahasa Inggris.」 lalu pilih potongan di slot ★.",
        en: "Arrange the 4 chunks into 'This cafe is looking for staff who can speak English.' and choose the chunk in slot ★.",
      },
      options: [
        { id: "a", label: { id: "話せる", en: "話せる" } },
        { id: "b", label: { id: "探して", en: "探して" } },
        { id: "c", label: { id: "英語が", en: "英語が" } },
        { id: "d", label: { id: "店員を", en: "店員を" } },
      ],
      answerOptionId: "d",
      starOrder: {
        prefix: "このカフェでは、",
        starSlotIndex: 2,
        correctOrderOptionIds: ["c", "a", "d", "b"],
        suffix: "います。",
      },
      explanation: {
        id: "Urutan yang tepat: このカフェでは、英語が (c) 話せる (a) ★店員を (d) 探して (b) います。Klausa potensial 英語が話せる menerangkan kata benda 店員, lalu 店員 menjadi objek dari 探しています sehingga memakai を. Menaruh を langsung setelah 英語 atau menaruh 話せる setelah 店員 membuat struktur modifier salah.",
        en: "Correct order: このカフェでは、英語が(c) 話せる(a) ★店員を(d) 探して(b) います。The potential clause modifies 店員, which is the object of 探しています.",
      },
      refIds: [
        "grammar-n4-potential-form",
        "grammar-n4-potential-ga-wo",
        "vocab-n4-tenin",
        "vocab-n4-sagasu",
      ],
    },
    {
      id: "n4-s1-u01-mc-q10",
      type: "listening",
      prompt: {
        id: "Dengarkan audio orientasi baito Raka, Miki, dan Kenji. Mengapa Kenji akan mendampingi Raka pada Jumat malam?",
        en: "Listen to the baito orientation audio. Why will Kenji be beside Raka on Friday evening?",
      },
      options: [
        {
          id: "a",
          label: {
            id: "Karena Raka belum punya pengalaman kafe sehingga belum bisa mengoperasikan kasir sendirian",
            en: "Because Raka has no cafe experience yet and cannot run the register alone",
          },
        },
        {
          id: "b",
          label: {
            id: "Karena Raka tidak bisa berbahasa Inggris kepada pelanggan asing",
            en: "Because Raka cannot speak English to foreign guests",
          },
        },
        {
          id: "c",
          label: {
            id: "Karena kotak biji kopi terlalu berat untuk Raka angkat",
            en: "Because the coffee-bean boxes are too heavy for Raka",
          },
        },
        {
          id: "d",
          label: {
            id: "Karena toko akan tutup pada hari Sabtu siang",
            en: "Because the cafe will be closed on Saturday afternoon",
          },
        },
      ],
      answerOptionId: "a",
      explanation: {
        id: "Raka berkata jujur bahwa karena belum punya pengalaman kafe, ia belum bisa memegang mesin kasir sendirian (まだ一人ではできません), lalu Kenji menawarkan diri mengajari di sebelahnya pada Jumat malam. Raka justru sudah bisa bahasa Inggris dan mengangkat kotak berat, dan pada Sabtu siang kafe buka (Raka diminta memandu tamu).",
        en: "Raka states he lacks cafe experience and cannot handle the register alone yet, so Kenji offers to coach him Friday evening. He can already speak English and lift heavy boxes, and the cafe is open Saturday afternoon.",
      },
      audio: { url: "/audio/choukai-n4/choukai-n4-s1-u01-baito-interview.mp3" },
      refIds: ["grammar-n4-potential-form", "vocab-n4-reji", "vocab-n4-keiken"],
    },
  ],
};
