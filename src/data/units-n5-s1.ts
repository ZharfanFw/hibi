import type { LearningUnit, QuizQuestion, TokenSegment } from "@/lib/content/schema";

const seg = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

const U01_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s1-u01-mc-q1",
    type: "grammar",
    prompt: {
      id: "Lengkapi perkenalan Raka: 「私（　）ラカです。」",
      en: "Complete Raka's introduction: 「私（　）ラカです。」",
    },
    options: [
      { id: "a", label: { id: "は", en: "は" } },
      { id: "b", label: { id: "の", en: "の" } },
      { id: "c", label: { id: "を", en: "を" } },
      { id: "d", label: { id: "に", en: "に" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Partikel は (dibaca 'wa') menandai topik 'saya'. の dipakai untuk kepemilikan, を untuk objek kata kerja, dan に untuk titik waktu/tujuan.",
      en: "は (read 'wa') marks the topic 'I'. の marks possession, を marks a direct object, and に marks a time or destination.",
    },
  },
  {
    id: "n5-s1-u01-mc-q2",
    type: "situation",
    prompt: {
      id: "Raka bilang: 「私は学生です。」 Siti ingin menjawab bahwa ia juga mahasiswa. Kalimat yang tepat adalah...",
      en: "Raka says: 「私は学生です。」 How should Siti say she is also a student?",
    },
    options: [
      { id: "a", label: { id: "私は学生もです。", en: "私は学生もです。" } },
      { id: "b", label: { id: "私も学生です。", en: "私も学生です。" } },
      { id: "c", label: { id: "私はも学生です。", en: "私はも学生です。" } },
      { id: "d", label: { id: "私も学生じゃありません。", en: "私も学生じゃありません。" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Partikel も menggantikan は tepat setelah topik (私も). Jangan menumpuk はも bersamaan.",
      en: "も replaces は directly after the topic (私も). Never stack はも together.",
    },
  },
  {
    id: "n5-s1-u01-mc-q3",
    type: "grammar",
    prompt: {
      id: "Cara menyangkal sopan kalimat 「ケンジさんは医者です。」 adalah...",
      en: "Choose the polite negative of 「ケンジさんは医者です。」",
    },
    options: [
      { id: "a", label: { id: "ケンジさんは医者じゃないですありません。", en: "ケンジさんは医者じゃないですありません。" } },
      { id: "b", label: { id: "ケンジさんは医者じゃありません。", en: "ケンジさんは医者じゃありません。" } },
      { id: "c", label: { id: "ケンジさんは医者はありません。", en: "ケンジさんは医者はありません。" } },
      { id: "d", label: { id: "ケンジさんは医者ですか。", en: "ケンジさんは医者ですか。" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Bentuk negatif sopan dari です adalah じゃありません (atau ではありません).",
      en: "The polite negative of です is じゃありません (or ではありません).",
    },
  },
  {
    id: "n5-s1-u01-mc-q4",
    type: "vocab",
    prompt: {
      id: "Saat menanyakan negara asal secara sopan kepada teman baru, kita mengucapkan...",
      en: "To politely ask someone's home country, say...",
    },
    options: [
      { id: "a", label: { id: "お国はどちらですか。", en: "お国はどちらですか。" } },
      { id: "b", label: { id: "お名前はいくらですか。", en: "お名前はいくらですか。" } },
      { id: "c", label: { id: "仕事は誰ですか。", en: "仕事は誰ですか。" } },
      { id: "d", label: { id: "会社は何時ですか。", en: "会社は何時ですか。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "お国はどちらですか berarti 'Dari negara mana?'. いくら menanyakan harga, 誰 menanyakan orang, 何時 menanyakan jam.",
      en: "お国はどちらですか means 'Which country are you from?'.",
    },
  },
  {
    id: "n5-s1-u01-mc-q5",
    type: "vocab",
    prompt: {
      id: "Raka belajar di universitas di Jepang sebagai mahasiswa asing. Kosakata yang tepat untuk status Raka adalah...",
      en: "Raka studies at a university in Japan as an international student. Which word fits?",
    },
    options: [
      { id: "a", label: { id: "会社員 (かいしゃいん)", en: "会社員" } },
      { id: "b", label: { id: "医者 (いしゃ)", en: "医者" } },
      { id: "c", label: { id: "留学生 (りゅうがくせい)", en: "留学生" } },
      { id: "d", label: { id: "先生 (せんせい)", en: "先生" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "留学生 berarti mahasiswa asing/pelajar internasional. 会社員 = karyawan, 医者 = dokter, 先生 = guru.",
      en: "留学生 means international student.",
    },
  },
  {
    id: "n5-s1-u01-mc-q6",
    type: "grammar",
    prompt: {
      id: "Susun kata berikut menjadi kalimat yang benar. Pilih kata pada posisi ★:",
      en: "Arrange the pieces into a correct sentence. Pick the piece for ★:",
    },
    options: [
      { id: "a", label: { id: "の", en: "の" } },
      { id: "b", label: { id: "大学", en: "大学" } },
      { id: "c", label: { id: "は", en: "は" } },
      { id: "d", label: { id: "留学生", en: "留学生" } },
    ],
    answerOptionId: "a",
    starOrder: {
      prefix: "私",
      suffix: "です。",
      starSlotIndex: 2,
      correctOrderOptionIds: ["c", "b", "a", "d"],
    },
    explanation: {
      id: "Urutan yang tepat: 私は 大学の 留学生です。 (Saya mahasiswa asing di universitas.) Slot ★ adalah の.",
      en: "Correct order: 私は 大学の 留学生です。 The ★ slot is の.",
    },
  },
  {
    id: "n5-s1-u01-mc-q7",
    type: "situation",
    prompt: {
      id: "Ketika bertanya siapa beliau (seorang guru atau tamu) secara sopan, pilih kalimat yang konsisten.",
      en: "Choose the consistently polite way to ask who someone is.",
    },
    options: [
      { id: "a", label: { id: "あの方はどなたですか。", en: "あの方はどなたですか。" } },
      { id: "b", label: { id: "あの方は誰ですか。", en: "あの方は誰ですか。" } },
      { id: "c", label: { id: "あの人はどなたです。", en: "あの人はどなたです。" } },
      { id: "d", label: { id: "あのかたはいくらですか。", en: "あのかたはいくらですか。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Pasangan sopan yang konsisten adalah あの方 (beliau) + どなた (siapa) + ですか.",
      en: "The consistently polite pair is あの方 + どなた + ですか.",
    },
  },
  {
    id: "n5-s1-u01-mc-q8",
    type: "reading",
    prompt: {
      id: "Dalam kalimat 「彼女はインドネシア人じゃありません。」 artinya adalah...",
      en: "What does 「彼女はインドネシア人じゃありません。」 mean?",
    },
    options: [
      { id: "a", label: { id: "Dia (laki-laki) orang Indonesia.", en: "He is Indonesian." } },
      { id: "b", label: { id: "Dia (perempuan) bukan orang Indonesia.", en: "She is not Indonesian." } },
      { id: "c", label: { id: "Apakah dia orang Indonesia?", en: "Is she Indonesian?" } },
      { id: "d", label: { id: "Saya juga orang Indonesia.", en: "I am also Indonesian." } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "彼女 berarti 'dia (perempuan)' dan じゃありません adalah penyangkalan sopan ('bukan').",
      en: "彼女 means 'she' and じゃありません is polite negation ('is not').",
    },
  },
];

const U02_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s1-u02-mc-q1",
    type: "grammar",
    prompt: {
      id: "Buku berada tepat di tangan lawan bicara. Kalimat yang tepat adalah...",
      en: "The book is in the listener's hands. Which sentence is right?",
    },
    options: [
      { id: "a", label: { id: "それは私の本です。", en: "それは私の本です。" } },
      { id: "b", label: { id: "これは私の本です。", en: "これは私の本です。" } },
      { id: "c", label: { id: "あれは私の本です。", en: "あれは私の本です。" } },
      { id: "d", label: { id: "どれは私の本です。", en: "どれは私の本です。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "それ menunjuk benda dekat lawan bicara. これ dekat pembicara, あれ jauh dari keduanya.",
      en: "それ points near the listener. これ is near the speaker, あれ is far from both.",
    },
  },
  {
    id: "n5-s1-u02-mc-q2",
    type: "grammar",
    prompt: {
      id: "Pilih bentuk penunjuk yang tepat di depan kata benda: 「（　）財布はケンジさんのです。」",
      en: "Choose the demonstrative that directly modifies a noun: 「（　）財布はケンジさんのです。」",
    },
    options: [
      { id: "a", label: { id: "これ", en: "これ" } },
      { id: "b", label: { id: "この", en: "この" } },
      { id: "c", label: { id: "それ", en: "それ" } },
      { id: "d", label: { id: "どれ", en: "どれ" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "この/その/あの wajib diikuti kata benda (この財布). これ/それ/あれ berdiri sendiri tanpa kata benda.",
      en: "この/その/あの must precede a noun (この財布), while これ/それ/あれ stand alone.",
    },
  },
  {
    id: "n5-s1-u02-mc-q3",
    type: "grammar",
    prompt: {
      id: "Terjemahan alami dari 'buku bahasa Jepang milik Raka' adalah...",
      en: "How do you say 'Raka's Japanese book'?",
    },
    options: [
      { id: "a", label: { id: "本のラカさんの日本語", en: "本のラカさんの日本語" } },
      { id: "b", label: { id: "ラカさんの日本語の本", en: "ラカさんの日本語の本" } },
      { id: "c", label: { id: "日本語はラカさんの本", en: "日本語はラカさんの本" } },
      { id: "d", label: { id: "ラカさんの本日本語", en: "ラカさんの本日本語" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Pemilik dan keterangan selalu di depan の, benda inti (本) berada paling belakang.",
      en: "Modifiers precede の, and the head noun (本) comes last.",
    },
  },
  {
    id: "n5-s1-u02-mc-q4",
    type: "vocab",
    prompt: {
      id: "Ada beberapa topi di rak dan kamu ingin bertanya 'Yang mana topi Siti?'. Pilih kata tanya yang tepat.",
      en: "There are several hats on the shelf. Pick the right question word for 'Which hat is Siti's?'",
    },
    options: [
      { id: "a", label: { id: "誰の帽子", en: "誰の帽子" } },
      { id: "b", label: { id: "どの帽子", en: "どの帽子" } },
      { id: "c", label: { id: "どれ帽子", en: "どれ帽子" } },
      { id: "d", label: { id: "どなた帽子", en: "どなた帽子" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "どの wajib diikuti kata benda (どの帽子 = topi yang mana). どれ berdiri sendiri tanpa kata benda.",
      en: "どの must be followed by a noun (どの帽子 = which hat).",
    },
  },
  {
    id: "n5-s1-u02-mc-q5",
    type: "grammar",
    prompt: {
      id: "Susun potongan berikut agar menjadi 'Kacamata itu milik siapa?'. Pilih posisi ★:",
      en: "Arrange into 'Whose glasses are those?'. Pick the ★ slot:",
    },
    options: [
      { id: "a", label: { id: "眼鏡", en: "眼鏡" } },
      { id: "b", label: { id: "誰", en: "誰" } },
      { id: "c", label: { id: "は", en: "は" } },
      { id: "d", label: { id: "の", en: "の" } },
    ],
    answerOptionId: "b",
    starOrder: {
      prefix: "その",
      suffix: "ですか。",
      starSlotIndex: 2,
      correctOrderOptionIds: ["a", "c", "b", "d"],
    },
    explanation: {
      id: "Urutan benar: その 眼鏡 は 誰 の ですか。 Posisi ★ diisi oleh 誰.",
      en: "Correct order: その 眼鏡 は 誰 の ですか。 The ★ slot is 誰.",
    },
  },
  {
    id: "n5-s1-u02-mc-q6",
    type: "vocab",
    prompt: {
      id: "Apa arti 「この葉書はハルカさんのです。」?",
      en: "What does 「この葉書はハルカさんのです。」 mean?",
    },
    options: [
      { id: "a", label: { id: "Kartu pos ini milik Haruka.", en: "This postcard is Haruka's." } },
      { id: "b", label: { id: "Dompet ini milik Haruka.", en: "This wallet is Haruka's." } },
      { id: "c", label: { id: "Jam ini milik Haruka.", en: "This watch is Haruka's." } },
      { id: "d", label: { id: "Laptop ini milik Haruka.", en: "This laptop is Haruka's." } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "葉書 (はがき) berarti kartu pos.",
      en: "葉書 (はがき) means postcard.",
    },
  },
  {
    id: "n5-s1-u02-mc-q7",
    type: "situation",
    prompt: {
      id: "Kenji bertanya: 「これはあなたのパソコンですか。」 Jika itu bukan milikmu melainkan milik Raka, jawablah...",
      en: "Kenji asks: 「これはあなたのパソコンですか。」 If it is Raka's, not yours, reply...",
    },
    options: [
      { id: "a", label: { id: "はい、私のです。", en: "はい、私のです。" } },
      { id: "b", label: { id: "いいえ、ラカさんのです。", en: "いいえ、ラカさんのです。" } },
      { id: "c", label: { id: "いいえ、ラカさんもパソコンです。", en: "いいえ、ラカさんもパソコンです。" } },
      { id: "d", label: { id: "あれは誰ですか。", en: "あれは誰ですか。" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "ラカさんのです adalah bentuk ringkas dari ラカさんのパソコンです (milik Raka).",
      en: "ラカさんのです shortens ラカさんのパソコンです ('it is Raka's').",
    },
  },
  {
    id: "n5-s1-u02-mc-q8",
    type: "vocab",
    prompt: {
      id: "Benda yang biasanya kamu pakai di mata untuk membaca dengan jelas adalah...",
      en: "Which item do you wear on your eyes to read clearly?",
    },
    options: [
      { id: "a", label: { id: "帽子 (ぼうし)", en: "帽子" } },
      { id: "b", label: { id: "時計 (とけい)", en: "時計" } },
      { id: "c", label: { id: "眼鏡 (めがね)", en: "眼鏡" } },
      { id: "d", label: { id: "机 (つくえ)", en: "机" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "眼鏡 berarti kacamata. 帽子 = topi, 時計 = jam, 机 = meja tulis.",
      en: "眼鏡 means glasses.",
    },
  },
];

const U03_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s1-u03-mc-q1",
    type: "grammar",
    prompt: {
      id: "Di kedai Miki, kamu ingin menanyakan harga roti secara natural:",
      en: "At Miki's shop, how do you naturally ask the price of bread?",
    },
    options: [
      { id: "a", label: { id: "このパンは何円ですか。", en: "このパンは何円ですか。" } },
      { id: "b", label: { id: "このパンはいくらですか。", en: "このパンはいくらですか。" } },
      { id: "c", label: { id: "このパンはいくつですか。", en: "このパンはいくつですか。" } },
      { id: "d", label: { id: "このパンは誰のですか。", en: "このパンは誰のですか。" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Gunakan いくらですか untuk menanyakan harga. いくつ menanyakan jumlah benda atau umur.",
      en: "Use いくらですか for prices; いくつ asks quantity or age.",
    },
  },
  {
    id: "n5-s1-u03-mc-q2",
    type: "vocab",
    prompt: {
      id: "Cara membaca harga 「三百円」 yang benar adalah...",
      en: "How is 「三百円」 read?",
    },
    options: [
      { id: "a", label: { id: "さんひゃくえん", en: "sanhyaku en" } },
      { id: "b", label: { id: "さんびゃくえん", en: "sanbyaku en" } },
      { id: "c", label: { id: "さんぴゃくえん", en: "sanpyaku en" } },
      { id: "d", label: { id: "さんぜんえん", en: "sanzen en" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "300 mengalami perubahan bunyi (rendaku): 百 menjadi びゃく → さんびゃくえん.",
      en: "300 undergoes voicing: 百 becomes びゃく → sanbyaku en.",
    },
  },
  {
    id: "n5-s1-u03-mc-q3",
    type: "vocab",
    prompt: {
      id: "Harga sepeda tertulis 「二万円」. Berapa nilainya?",
      en: "A bicycle is priced at 「二万円」. How much is that?",
    },
    options: [
      { id: "a", label: { id: "200 yen", en: "200 yen" } },
      { id: "b", label: { id: "2.000 yen", en: "2,000 yen" } },
      { id: "c", label: { id: "20.000 yen", en: "20,000 yen" } },
      { id: "d", label: { id: "200.000 yen", en: "200,000 yen" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "1万 = 10.000, jadi 二万円 (にまんえん) = 20.000 yen.",
      en: "1万 = 10,000, so 二万円 = 20,000 yen.",
    },
  },
  {
    id: "n5-s1-u03-mc-q4",
    type: "grammar",
    prompt: {
      id: "Pilih kalimat memesan dua buah onigiri yang tepat:",
      en: "Choose the natural sentence to order two rice balls:",
    },
    options: [
      { id: "a", label: { id: "おにぎりを二つください。", en: "おにぎりを二つください。" } },
      { id: "b", label: { id: "おにぎりを二つくださいです。", en: "おにぎりを二つくださいです。" } },
      { id: "c", label: { id: "おにぎりに二つください。", en: "おにぎりに二つください。" } },
      { id: "d", label: { id: "おにぎりの二つください。", en: "おにぎりの二つください。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Pola yang tepat adalah [Benda] を [Jumlah] ください tanpa menambahkan です.",
      en: "Use [Item] を [Quantity] ください without adding です.",
    },
  },
  {
    id: "n5-s1-u03-mc-q5",
    type: "grammar",
    prompt: {
      id: "Susun menjadi 'Semuanya jadi seribu lima ratus yen.'. Pilih kata pada ★:",
      en: "Arrange into 'It is 1,500 yen in total.'. Pick the ★ slot:",
    },
    options: [
      { id: "a", label: { id: "全部", en: "全部" } },
      { id: "b", label: { id: "千五百円", en: "千五百円" } },
      { id: "c", label: { id: "で", en: "で" } },
      { id: "d", label: { id: "です", en: "です" } },
    ],
    answerOptionId: "b",
    starOrder: {
      suffix: "。",
      starSlotIndex: 2,
      correctOrderOptionIds: ["a", "c", "b", "d"],
    },
    explanation: {
      id: "Urutan benar: 全部 で 千五百円 です。 Posisi ★ diisi oleh 千五百円.",
      en: "Correct order: 全部 で 千五百円 です。 The ★ slot is 千五百円.",
    },
  },
  {
    id: "n5-s1-u03-mc-q6",
    type: "vocab",
    prompt: {
      id: "Apa arti 「この店の値段は安いです。」?",
      en: "What does 「この店の値段は安いです。」 mean?",
    },
    options: [
      { id: "a", label: { id: "Harga di kedai ini mahal.", en: "The prices at this shop are expensive." } },
      { id: "b", label: { id: "Harga di kedai ini murah.", en: "The prices at this shop are cheap." } },
      { id: "c", label: { id: "Kedai ini tutup hari ini.", en: "This shop is closed today." } },
      { id: "d", label: { id: "Kedai ini menjual roti.", en: "This shop sells bread." } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "値段 berarti harga, dan 安い berarti murah.",
      en: "値段 means price, and 安い means cheap.",
    },
  },
  {
    id: "n5-s1-u03-mc-q7",
    type: "vocab",
    prompt: {
      id: "Bentuk hitung tradisional untuk 'empat buah' (四つ) dibaca...",
      en: "How is the general counter 「四つ」 (four things) read?",
    },
    options: [
      { id: "a", label: { id: "みっつ", en: "mittsu" } },
      { id: "b", label: { id: "よっつ", en: "yottsu" } },
      { id: "c", label: { id: "むっつ", en: "muttsu" } },
      { id: "d", label: { id: "やっつ", en: "yattsu" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "三つ = みっつ, 四つ = よっつ, 六つ = むっつ, 八つ = やっつ.",
      en: "四つ is read よっつ (yottsu).",
    },
  },
  {
    id: "n5-s1-u03-mc-q8",
    type: "situation",
    prompt: {
      id: "Raka hanya punya 500 yen, lalu melihat buku seharga 1.200 yen. Komentar yang tepat adalah...",
      en: "Raka has 500 yen and sees a 1,200-yen book. What might he say?",
    },
    options: [
      { id: "a", label: { id: "ちょっと高いです。", en: "ちょっと高いです。" } },
      { id: "b", label: { id: "とても安いです。", en: "とても安いです。" } },
      { id: "c", label: { id: "半分です。", en: "半分です。" } },
      { id: "d", label: { id: "いくらですか。", en: "いくらですか。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "高い berarti mahal, sehingga ちょっと高いです ('agak mahal') cocok untuk situasi tersebut.",
      en: "高い means expensive, so ちょっと高いです fits the situation.",
    },
  },
];

const U04_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s1-u04-mc-q1",
    type: "vocab",
    prompt: {
      id: "Bacaan jam 「四時」 yang benar adalah...",
      en: "How is the clock time 「四時」 read?",
    },
    options: [
      { id: "a", label: { id: "よんじ", en: "yonji" } },
      { id: "b", label: { id: "しじ", en: "shiji" } },
      { id: "c", label: { id: "よじ", en: "yoji" } },
      { id: "d", label: { id: "ごじ", en: "goji" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "4時 dibaca よじ (yoji), bukan よんじ atau しじ.",
      en: "4時 is irregularly read よじ (yoji).",
    },
  },
  {
    id: "n5-s1-u04-mc-q2",
    type: "vocab",
    prompt: {
      id: "Bacaan jam 「九時」 dan 「七時」 berturut-turut adalah...",
      en: "What are the standard readings of 「九時」 and 「七時」?",
    },
    options: [
      { id: "a", label: { id: "きゅうじ dan ななじ", en: "kyuuji and nanaji" } },
      { id: "b", label: { id: "くじ dan しちじ", en: "kuji and shichiji" } },
      { id: "c", label: { id: "くじ dan ななふん", en: "kuji and nanafun" } },
      { id: "d", label: { id: "よじ dan しちじ", en: "yoji and shichiji" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Tiga bacaan jam jebakan utama N5: 4時 (よじ), 7時 (しちじ), dan 9時 (くじ).",
      en: "The three irregular hour readings are 4時 (yoji), 7時 (shichiji), and 9時 (kuji).",
    },
  },
  {
    id: "n5-s1-u04-mc-q3",
    type: "grammar",
    prompt: {
      id: "Pilih partikel yang tepat: 「クラスは九時（　）十二時（　）です。」",
      en: "Pick the right particles: 「クラスは九時（　）十二時（　）です。」",
    },
    options: [
      { id: "a", label: { id: "に ... まで", en: "に ... まで" } },
      { id: "b", label: { id: "から ... まで", en: "から ... まで" } },
      { id: "c", label: { id: "ごろ ... ぐらい", en: "ごろ ... ぐらい" } },
      { id: "d", label: { id: "から ... に", en: "から ... に" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "から menandai awal rentang dan まで menandai akhirnya ('dari pukul 9 sampai pukul 12').",
      en: "から marks the start and まで marks the end of a time range.",
    },
  },
  {
    id: "n5-s1-u04-mc-q4",
    type: "grammar",
    prompt: {
      id: "Manakah kalimat yang memakai ごろ dan ぐらい dengan tepat?",
      en: "Which sentence uses ごろ or ぐらい correctly?",
    },
    options: [
      { id: "a", label: { id: "毎朝七時ぐらいに起きます。", en: "毎朝七時ぐらいに起きます。" } },
      { id: "b", label: { id: "毎日二時間ごろ勉強します。", en: "毎日二時間ごろ勉強します。" } },
      { id: "c", label: { id: "毎朝七時ごろ起きます。", en: "毎朝七時ごろ起きます。" } },
      { id: "d", label: { id: "今日にテストがあります。", en: "今日にテストがあります。" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "ごろ dipakai untuk titik waktu (七時ごろ). Untuk durasi gunakan ぐらい (二時間ぐらい).",
      en: "Use ごろ for a point in time (around 7 o'clock) and ぐらい for durations.",
    },
  },
  {
    id: "n5-s1-u04-mc-q5",
    type: "grammar",
    prompt: {
      id: "Kalimat yang benar TANPA kesalahan partikel に adalah...",
      en: "Which sentence uses the time particle に properly?",
    },
    options: [
      { id: "a", label: { id: "今日に日本語を勉強します。", en: "今日に日本語を勉強します。" } },
      { id: "b", label: { id: "毎日に七時起きます。", en: "毎日に七時起きます。" } },
      { id: "c", label: { id: "午前九時に授業が始まります。", en: "午前九時に授業が始まります。" } },
      { id: "d", label: { id: "明日に休みです。", en: "明日に休みです。" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "Waktu relatif seperti 今日, 明日, 毎日 tidak memakai に. Jam spesifik (午前九時) memakai に.",
      en: "Relative time words (今日, 明日, 毎日) do not take に; specific clock times do.",
    },
  },
  {
    id: "n5-s1-u04-mc-q6",
    type: "grammar",
    prompt: {
      id: "Susun menjadi 'Sekarang pukul berapa?'. Pilih slot ★:",
      en: "Arrange into 'What time is it now?'. Pick the ★ slot:",
    },
    options: [
      { id: "a", label: { id: "何時", en: "何時" } },
      { id: "b", label: { id: "今", en: "今" } },
      { id: "c", label: { id: "か", en: "か" } },
      { id: "d", label: { id: "です", en: "です" } },
    ],
    answerOptionId: "a",
    starOrder: {
      suffix: "。",
      starSlotIndex: 1,
      correctOrderOptionIds: ["b", "a", "d", "c"],
    },
    explanation: {
      id: "Urutan tepat: 今 何時 です か。 Slot ★ adalah 何時.",
      en: "Correct order: 今 何時 です か。 The ★ slot is 何時.",
    },
  },
  {
    id: "n5-s1-u04-mc-q7",
    type: "vocab",
    prompt: {
      id: "Bacaan tanggal 「一日」 (tanggal 1) adalah...",
      en: "How is the calendar date 「一日」 (the 1st of the month) read?",
    },
    options: [
      { id: "a", label: { id: "いちにち", en: "ichinichi" } },
      { id: "b", label: { id: "ついたち", en: "tsuitachi" } },
      { id: "c", label: { id: "ふつか", en: "futsuka" } },
      { id: "d", label: { id: "はつか", en: "hatsuka" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Untuk tanggal 1 bulan, 一日 dibaca ついたち. いちにち berarti 'satu hari (durasi)'.",
      en: "As the 1st of the month, 一日 is read ついたち (tsuitachi).",
    },
  },
  {
    id: "n5-s1-u04-mc-q8",
    type: "reading",
    prompt: {
      id: "Jika hari ini Rabu (水曜日), maka 明日 (besok) adalah...",
      en: "If today is Wednesday (水曜日), what is 明日?",
    },
    options: [
      { id: "a", label: { id: "火曜日 (Selasa)", en: "Tuesday" } },
      { id: "b", label: { id: "木曜日 (Kamis)", en: "Thursday" } },
      { id: "c", label: { id: "金曜日 (Jumat)", en: "Friday" } },
      { id: "d", label: { id: "土曜日 (Sabtu)", en: "Saturday" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Setelah 水曜日 (Rabu) adalah 木曜日 (Kamis).",
      en: "The day after Wednesday (水曜日) is Thursday (木曜日).",
    },
  },
];

const R01_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s1-r01-mc-q1",
    type: "grammar",
    prompt: {
      id: "Pilih partikel yang tepat: 「私（　）留学生です。シティさん（　）留学生です。」",
      en: "Choose the particles: 「私（　）留学生です。シティさん（　）留学生です。」",
    },
    options: [
      { id: "a", label: { id: "は / も", en: "は / も" } },
      { id: "b", label: { id: "の / は", en: "の / は" } },
      { id: "c", label: { id: "も / の", en: "も / の" } },
      { id: "d", label: { id: "か / は", en: "か / は" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Kalimat pertama membuka topik dengan は, kalimat kedua menyatakan kesamaan dengan も.",
      en: "は introduces the first topic; も expresses similarity ('also') in the second.",
    },
  },
  {
    id: "n5-s1-r01-mc-q2",
    type: "grammar",
    prompt: {
      id: "Lengkapi pertanyaan kepemilikan: 「その財布はケンジさん（　）です（　）。」",
      en: "Complete the possession question: 「その財布はケンジさん（　）です（　）。」",
    },
    options: [
      { id: "a", label: { id: "の / か", en: "の / か" } },
      { id: "b", label: { id: "は / も", en: "は / も" } },
      { id: "c", label: { id: "も / の", en: "も / の" } },
      { id: "d", label: { id: "か / の", en: "か / の" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "の menyatakan kepemilikan (milik Kenji), dan か di akhir mengubah kalimat menjadi pertanyaan.",
      en: "の marks possession and か turns the sentence into a question.",
    },
  },
  {
    id: "n5-s1-r01-mc-q3",
    type: "vocab",
    prompt: {
      id: "Pasangan bacaan jam jebakan yang SELURUHNYA benar adalah...",
      en: "Which set of irregular clock readings is completely correct?",
    },
    options: [
      { id: "a", label: { id: "4時=よじ, 7時=しちじ, 9時=くじ", en: "4=yoji, 7=shichiji, 9=kuji" } },
      { id: "b", label: { id: "4時=よんじ, 7時=ななじ, 9時=きゅうじ", en: "4=yonji, 7=nanaji, 9=kyuuji" } },
      { id: "c", label: { id: "4時=しじ, 7時=しちじ, 9時=くじ", en: "4=shiji, 7=shichiji, 9=kuji" } },
      { id: "d", label: { id: "4時=よじ, 7時=ななじ, 9時=きゅうじ", en: "4=yoji, 7=nanaji, 9=kyuuji" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Ingat ketiga jam jebakan N5: 4時=よじ, 7時=しちじ, 9時=くじ.",
      en: "Memorize the three irregular hours: 4時=yoji, 7時=shichiji, 9時=kuji.",
    },
  },
  {
    id: "n5-s1-r01-mc-q4",
    type: "vocab",
    prompt: {
      id: "Jika jadwal tertulis 「午前9時〜午後4時半」, artinya adalah...",
      en: "What does the schedule 「午前9時〜午後4時半」 mean?",
    },
    options: [
      { id: "a", label: { id: "09:00 malam – 04:30 pagi", en: "9:00 P.M. – 4:30 A.M." } },
      { id: "b", label: { id: "09:00 pagi – 16:30 sore", en: "9:00 A.M. – 4:30 P.M." } },
      { id: "c", label: { id: "07:00 pagi – 16:00 sore", en: "7:00 A.M. – 4:00 P.M." } },
      { id: "d", label: { id: "09:30 pagi – 16:30 sore", en: "9:30 A.M. – 4:30 P.M." } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "午前 = AM (pagi), 午後 = PM (siang/sore/malam), 半 = setengah (30 menit).",
      en: "午前 = A.M., 午後 = P.M., and 半 = half past (:30).",
    },
  },
  {
    id: "n5-s1-r01-mc-q5",
    type: "grammar",
    prompt: {
      id: "Susun menjadi 'Dari Senin sampai Jumat.'. Pilih slot ★:",
      en: "Arrange into 'From Monday to Friday.'. Pick the ★ slot:",
    },
    options: [
      { id: "a", label: { id: "金曜日", en: "金曜日" } },
      { id: "b", label: { id: "月曜日", en: "月曜日" } },
      { id: "c", label: { id: "まで", en: "まで" } },
      { id: "d", label: { id: "から", en: "から" } },
    ],
    answerOptionId: "a",
    starOrder: {
      suffix: "です。",
      starSlotIndex: 2,
      correctOrderOptionIds: ["b", "d", "a", "c"],
    },
    explanation: {
      id: "Urutan tepat: 月曜日 から 金曜日 まで です。 Slot ★ adalah 金曜日.",
      en: "Correct order: 月曜日 から 金曜日 まで です。 The ★ slot is 金曜日.",
    },
  },
  {
    id: "n5-s1-r01-mc-q6",
    type: "vocab",
    prompt: {
      id: "Tanggal 「四日」 (4) dan 「八日」 (8) dibaca...",
      en: "How are the dates 「四日」 (4th) and 「八日」 (8th) read?",
    },
    options: [
      { id: "a", label: { id: "よっか dan ようか", en: "yokka and youka" } },
      { id: "b", label: { id: "ようか dan よっか", en: "youka and yokka" } },
      { id: "c", label: { id: "よんにち dan はちにち", en: "yonnichi and hachinichi" } },
      { id: "d", label: { id: "ふつか dan みっか", en: "futsuka and mikka" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "四日 pakai sokuon っ (よっか), sedangkan 八日 pakai vokal panjang う (ようか).",
      en: "四日 uses small っ (yokka), while 八日 uses a long vowel (youka).",
    },
  },
  {
    id: "n5-s1-r01-mc-q7",
    type: "situation",
    prompt: {
      id: "Kamu menunjuk topi di dekat staf toko dan bertanya harganya. Kalimat paling natural adalah...",
      en: "Pointing at a hat near a shop clerk, ask its price naturally:",
    },
    options: [
      { id: "a", label: { id: "その帽子はいくらですか。", en: "その帽子はいくらですか。" } },
      { id: "b", label: { id: "それ帽子は何円ですか。", en: "それ帽子は何円ですか。" } },
      { id: "c", label: { id: "あの帽子はいつですか。", en: "あの帽子はいつですか。" } },
      { id: "d", label: { id: "どの帽子はどなたですか。", en: "どの帽子はどなたですか。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Dekat lawan bicara + diikuti kata benda → その帽子. Menanyakan harga → いくらですか.",
      en: "Near the listener + noun → その帽子; asking price → いくらですか.",
    },
  },
  {
    id: "n5-s1-r01-mc-q8",
    type: "vocab",
    prompt: {
      id: "Berapa nominal 「千二百五十円」?",
      en: "What amount is 「千二百五十円」?",
    },
    options: [
      { id: "a", label: { id: "1.250 yen", en: "1,250 yen" } },
      { id: "b", label: { id: "1.520 yen", en: "1,520 yen" } },
      { id: "c", label: { id: "12.050 yen", en: "12,050 yen" } },
      { id: "d", label: { id: "2.150 yen", en: "2,150 yen" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "千 (1.000) + 二百 (200) + 五十 (50) = 1.250 yen.",
      en: "1,000 + 200 + 50 = 1,250 yen.",
    },
  },
  {
    id: "n5-s1-r01-mc-q9",
    type: "grammar",
    prompt: {
      id: "Bentuk sopan yang konsisten saat menanyakan identitas tamu adalah...",
      en: "Pick the consistently polite question about a guest's identity:",
    },
    options: [
      { id: "a", label: { id: "あの方はどなたですか。", en: "あの方はどなたですか。" } },
      { id: "b", label: { id: "あの方は誰ですか。", en: "あの方は誰ですか。" } },
      { id: "c", label: { id: "あなたはどなた誰ですか。", en: "あなたはどなた誰ですか。" } },
      { id: "d", label: { id: "あの人はいくらですか。", en: "あの人はいくらですか。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "あの方 (sopan) dipasangkan dengan どなた (sopan).",
      en: "あの方 pairs politely with どなた.",
    },
  },
  {
    id: "n5-s1-r01-mc-q10",
    type: "grammar",
    prompt: {
      id: "Kalimat manakah yang benar memakai ぐらい?",
      en: "Which sentence uses ぐらい properly?",
    },
    options: [
      { id: "a", label: { id: "一時間ぐらい勉強します。", en: "一時間ぐらい勉強します。" } },
      { id: "b", label: { id: "七時ぐらいに起きます。", en: "七時ぐらいに起きます。" } },
      { id: "c", label: { id: "今日ぐらいは休みです。", en: "今日ぐらいは休みです。" } },
      { id: "d", label: { id: "誰ぐらいですか。", en: "誰ぐらいですか。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "ぐらい dipakai untuk memperkirakan durasi (一時間ぐらい = kira-kira satu jam). Untuk titik waktu pakai ごろ.",
      en: "Use ぐらい for durations (一時間ぐらい = about one hour).",
    },
  },
];

const U01_CORE = [
  "vocab-n5-watashi",
  "vocab-n5-anata",
  "vocab-n5-kare",
  "vocab-n5-kanojo",
  "vocab-n5-dare",
  "vocab-n5-donata",
  "vocab-n5-hito",
  "vocab-n5-tomodachi",
  "vocab-n5-gakusei",
  "vocab-n5-sensei",
  "vocab-n5-kaishain",
  "vocab-n5-isha",
  "vocab-n5-ryuugakusei",
  "vocab-n5-nihon",
  "vocab-n5-nihongo",
  "vocab-n5-gaikoku",
  "vocab-n5-kuni",
  "vocab-n5-daigaku",
  "vocab-n5-gakkou",
  "vocab-n5-namae",
];
const U01_BONUS = ["vocab-n5-kaisha", "vocab-n5-shigoto"];

const U02_CORE = [
  "vocab-n5-kore",
  "vocab-n5-sore",
  "vocab-n5-are",
  "vocab-n5-dore",
  "vocab-n5-kono",
  "vocab-n5-sono",
  "vocab-n5-ano",
  "vocab-n5-dono",
  "vocab-n5-hon",
  "vocab-n5-tsukue",
  "vocab-n5-isu",
  "vocab-n5-tokei",
  "vocab-n5-saifu",
  "vocab-n5-pasokon",
  "vocab-n5-kaado",
  "vocab-n5-hagaki",
  "vocab-n5-megane",
  "vocab-n5-boushi",
  "vocab-n5-fuku",
];
const U02_BONUS = ["vocab-n5-kuruma", "vocab-n5-jitensha", "vocab-n5-rajio"];

const U03_CORE = [
  "vocab-n5-ichi",
  "vocab-n5-ni",
  "vocab-n5-san",
  "vocab-n5-yon",
  "vocab-n5-go",
  "vocab-n5-roku",
  "vocab-n5-nana",
  "vocab-n5-hachi",
  "vocab-n5-kyuu",
  "vocab-n5-juu",
  "vocab-n5-hyaku",
  "vocab-n5-sen",
  "vocab-n5-man",
  "vocab-n5-en",
  "vocab-n5-ikura",
  "vocab-n5-okane",
  "vocab-n5-nedan",
  "vocab-n5-takai",
  "vocab-n5-yasui",
  "vocab-n5-kau",
];
const U03_BONUS = [
  "vocab-n5-uru",
  "vocab-n5-zenbu",
  "vocab-n5-hanbun",
  "vocab-n5-hitotsu",
  "vocab-n5-futatsu",
  "vocab-n5-mittsu",
  "vocab-n5-yottsu",
  "vocab-n5-itsutsu",
  "vocab-n5-muttsu",
  "vocab-n5-nanatsu",
  "vocab-n5-yattsu",
  "vocab-n5-kokonotsu",
  "vocab-n5-ikutsu",
];

const U04_CORE = [
  "vocab-n5-ima",
  "vocab-n5-nani",
  "vocab-n5-gozen",
  "vocab-n5-gogo",
  "vocab-n5-asa",
  "vocab-n5-hiru",
  "vocab-n5-yuugata",
  "vocab-n5-yoru",
  "vocab-n5-jikan",
  "vocab-n5-ippun",
  "vocab-n5-kyou",
  "vocab-n5-ashita",
  "vocab-n5-kinou",
  "vocab-n5-nichiyoubi",
  "vocab-n5-getsuyoubi",
  "vocab-n5-kayoubi",
  "vocab-n5-suiyoubi",
  "vocab-n5-mokuyoubi",
  "vocab-n5-kinyoubi",
  "vocab-n5-doyoubi",
  "vocab-n5-mainichi",
];
const U04_BONUS = [
  "vocab-n5-maiasa",
  "vocab-n5-maiban",
  "vocab-n5-konshuu",
  "vocab-n5-senshuu",
  "vocab-n5-raishuu",
  "vocab-n5-kongetsu",
  "vocab-n5-sengetsu",
  "vocab-n5-raigetsu",
  "vocab-n5-kotoshi",
  "vocab-n5-kyonen",
  "vocab-n5-rainen",
  "vocab-n5-tsuitachi",
  "vocab-n5-futsuka",
  "vocab-n5-mikka",
  "vocab-n5-yokka",
  "vocab-n5-itsuka",
  "vocab-n5-muika",
  "vocab-n5-nanoka",
  "vocab-n5-youka",
  "vocab-n5-kokonoka",
  "vocab-n5-tooka",
  "vocab-n5-hatsuka",
  "vocab-n5-tanjoubi",
  "vocab-n5-yasumi",
  "vocab-n5-maishuu",
  "vocab-n5-maitsuki",
  "vocab-n5-maitoshi",
];

/**
 * Stage 1 (n5-s1) — Kalimat Pertama & Identitas
 * 4 Study Units + 1 Review Unit. Default romaji is OFF (Scaffolding Decay).
 */
export const N5_UNITS_S1: readonly LearningUnit[] = [
  {
    id: "n5-s1-u01-self-intro",
    slug: "s1-self-intro",
    order: 201,
    level: "N5",
    stageId: "n5-s1",
    unitKind: "study",
    title: {
      id: "Perkenalan Diri & Identitas",
      en: "Self-Introduction & Identity",
    },
    summary: {
      id: "Susun kalimat pertama dengan 〜は〜です, sangkal sopan 〜じゃありません, kalimat tanya 〜ですか, dan partikel inklusif 〜も.",
      en: "Build your first sentences with 〜は〜です, polite negation 〜じゃありません, questions with 〜ですか, and the inclusive particle 〜も.",
    },
    canDo: {
      id: "Saya bisa memperkenalkan nama, negara asal, dan status diri serta menanyakan identitas lawan bicara dengan sopan tanpa mengandalkan romaji.",
      en: "I can politely introduce my name, home country, and role and ask about others without relying on romaji.",
    },
    storyOpener: {
      id: "Hari pertama di lobi kampus, Raka bertemu Kenji dan memperkenalkan diri bersama Siti. Mulai Stage 1 ini romaji disembunyikan secara default agar mata terbiasa membaca kana.",
      en: "On his first day at the campus lobby, Raka meets Kenji alongside Siti. Starting in Stage 1, romaji is OFF by default so your eyes practice reading kana.",
    },
    prerequisiteUnitIds: ["n5-s0-r01-script-check"],
    estimatedMinutes: 22,
    kanjiIds: ["kanji-n5-hito", "kanji-n5-gaku", "kanji-n5-sei", "kanji-n5-sen", "kanji-n5-na", "kanji-n5-kuni"],
    vocabIds: [...U01_CORE, ...U01_BONUS],
    coreVocabIds: U01_CORE,
    bonusVocabIds: U01_BONUS,
    grammarIds: ["grammar-n5-wa-desu", "grammar-n5-mo-particle"],
    dokkaiIds: ["dokkai-n5-s1-u01-intro-card"],
    choukaiIds: ["choukai-n5-s1-u01-self-intro"],
    dialogues: [
      {
        id: "n5-s1-u01-dlg-polite",
        register: "polite",
        title: { id: "Perkenalan di Lobi Kampus", en: "Introductions in the Campus Lobby" },
        context: { id: "Raka bertemu Kenji dan Siti untuk pertama kali.", en: "Raka meets Kenji and Siti for the first time." },
        turns: [
          {
            speaker: "Raka",
            segments: [seg("はじめまして。"), seg("私", undefined, "わたし"), seg("はラカです。"), seg("留学生", undefined, "りゅうがくせい"), seg("です。")],
            translation: { id: "Perkenalkan. Saya Raka. Saya mahasiswa asing.", en: "Nice to meet you. I am Raka, an international student." },
          },
          {
            speaker: "Kenji",
            segments: [seg("ケンジです。シティさんも"), seg("学生", undefined, "がくせい"), seg("ですか。")],
            translation: { id: "Saya Kenji. Apakah Siti juga mahasiswa?", en: "I am Kenji. Is Siti also a student?" },
          },
          {
            speaker: "Siti",
            segments: [seg("はい、"), seg("私", undefined, "わたし"), seg("も"), seg("学生", undefined, "がくせい"), seg("です。よろしくお"), seg("願", undefined, "ねが"), seg("いします。")],
            translation: { id: "Ya, saya juga mahasiswa. Senang berkenalan.", en: "Yes, I am also a student. Nice to meet you." },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Dalam perkenalan Jepang, hindari terlalu sering memakai あなた saat sudah tahu nama lawan bicara. Lebih sopan menyebut nama + さん (mis. ラカさん, シティさん).",
      en: "Avoid overusing あなた once you know someone's name; calling them [Name]-san is much more polite.",
    },
    miniCheck: [...U01_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s1-u02-pointing-possession",
    slug: "s1-pointing-possession",
    order: 202,
    level: "N5",
    stageId: "n5-s1",
    unitKind: "study",
    title: {
      id: "Menunjuk Benda & Kepemilikan",
      en: "Pointing & Possession",
    },
    summary: {
      id: "Bedakan これ/それ/あれ dengan この/その/あの, nyatakan kepemilikan dengan 〜の〜, dan tanyakan pemilik memakai 誰/どなた.",
      en: "Distinguish これ/それ/あれ from この/その/あの, show ownership with 〜の〜, and ask who owns an item with 誰/どなた.",
    },
    canDo: {
      id: "Saya bisa menunjuk benda di sekitar kelas atau asrama dan menanyakan siapa pemiliknya dengan tepat.",
      en: "I can point to everyday objects and ask whose they are accurately.",
    },
    storyOpener: {
      id: "Seusai kelas, Haruka menemukan dompet dan kacamata tertinggal di meja. Bersama Raka, ia mengecek satu per satu siapa pemiliknya.",
      en: "After class, Haruka finds a wallet and glasses left on the desk and asks Raka whose they are.",
    },
    prerequisiteUnitIds: ["n5-s1-u01-self-intro"],
    estimatedMinutes: 22,
    kanjiIds: ["kanji-n5-hon", "kanji-n5-kuruma", "kanji-n5-dai", "kanji-n5-shou"],
    vocabIds: [...U02_CORE, ...U02_BONUS],
    coreVocabIds: U02_CORE,
    bonusVocabIds: U02_BONUS,
    grammarIds: ["grammar-n5-no", "grammar-n5-dare-donata"],
    dokkaiIds: ["dokkai-n5-s1-u02-lost-items"],
    choukaiIds: ["choukai-n5-s1-u02-whose-wallet"],
    dialogues: [
      {
        id: "n5-s1-u02-dlg-polite",
        register: "polite",
        title: { id: "Dompet Milik Siapa?", en: "Whose Wallet?" },
        context: { id: "Haruka bertanya kepada Raka tentang dompet di atas meja.", en: "Haruka asks Raka about a wallet on the desk." },
        turns: [
          {
            speaker: "Haruka",
            segments: [seg("すみません、この"), seg("財布", undefined, "さいふ"), seg("はラカさんのですか。")],
            translation: { id: "Permisi, apakah dompet ini milik Raka?", en: "Excuse me, is this wallet yours, Raka?" },
          },
          {
            speaker: "Raka",
            segments: [seg("いいえ、それはケンジさんのです。"), seg("私", undefined, "わたし"), seg("のはあれです。")],
            translation: { id: "Bukan, itu milik Kenji. Punya saya yang di sana itu.", en: "No, that is Kenji's. Mine is that one over there." },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Hati-hati pola kebalikan Indonesia: 「buku saya」 diterjemahkan 「私の本」, bukan 「本の私」. Saat menanyakan pemilik, cukup singkat 「誰のですか。」",
      en: "Remember modifier order is reversed from Indonesian: 'my book' is 私の本.",
    },
    miniCheck: [...U02_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s1-u03-numbers-prices",
    slug: "s1-numbers-prices",
    order: 203,
    level: "N5",
    stageId: "n5-s1",
    unitKind: "study",
    title: {
      id: "Angka, Harga & Transaksi Kecil",
      en: "Numbers, Prices & Simple Shopping",
    },
    summary: {
      id: "Kuasai angka 1 sampai 10.000 (一〜万), mata uang 円, cara menanyakan harga いくらですか, serta memesan barang dengan 〜を ください.",
      en: "Master numbers from 1 to 10,000, yen pricing, asking いくらですか, and ordering with 〜を ください.",
    },
    canDo: {
      id: "Saya bisa membaca label harga yen, menanyakan harga barang, dan memesan 1–2 item secara sopan di kedai atau konbini.",
      en: "I can read yen prices, ask how much items cost, and politely order simple items at a shop.",
    },
    storyOpener: {
      id: "Raka mampir ke kedai kecil milik Miki untuk membeli roti dan air mineral. Ia perlu mendengar ratusan yen dengan teliti.",
      en: "Raka stops by Miki's small shop to buy bread and water, practicing hundreds of yen and polite ordering.",
    },
    prerequisiteUnitIds: ["n5-s1-u02-pointing-possession"],
    estimatedMinutes: 24,
    kanjiIds: [
      "kanji-n5-ichi",
      "kanji-n5-ni",
      "kanji-n5-san",
      "kanji-n5-yon",
      "kanji-n5-go-five",
      "kanji-n5-roku",
      "kanji-n5-nana",
      "kanji-n5-hachi",
      "kanji-n5-kyuu",
      "kanji-n5-juu",
      "kanji-n5-hyaku",
      "kanji-n5-sen-thousand",
      "kanji-n5-man",
      "kanji-n5-en",
    ],
    vocabIds: [...U03_CORE, ...U03_BONUS],
    coreVocabIds: U03_CORE,
    bonusVocabIds: U03_BONUS,
    grammarIds: ["grammar-n5-ikura-desu-ka", "grammar-n5-wo-kudasai"],
    dokkaiIds: ["dokkai-n5-s1-u03-miki-receipt"],
    choukaiIds: ["choukai-n5-s1-u03-prices"],
    dialogues: [
      {
        id: "n5-s1-u03-dlg-polite",
        register: "polite",
        title: { id: "Membeli Roti di Kedai Miki", en: "Buying Bread at Miki's Shop" },
        context: { id: "Transaksi sederhana antara Raka dan pemilik kedai Miki.", en: "A quick transaction between Raka and shopkeeper Miki." },
        turns: [
          {
            speaker: "Raka",
            segments: [seg("すみません、このパンはいくらですか。")],
            translation: { id: "Permisi, roti ini harganya berapa?", en: "Excuse me, how much is this bread?" },
          },
          {
            speaker: "Miki",
            segments: [seg("百五十円", undefined, "ひゃくごじゅうえん"), seg("です。")],
            translation: { id: "150 yen.", en: "It is 150 yen." },
          },
          {
            speaker: "Raka",
            segments: [seg("じゃあ、"), seg("二つ", undefined, "ふたつ"), seg("ください。")],
            translation: { id: "Kalau begitu, tolong dua buah.", en: "Then, two please." },
          },
          {
            speaker: "Miki",
            segments: [seg("はい、"), seg("全部", undefined, "ぜんぶ"), seg("で"), seg("三百円", undefined, "さんびゃくえん"), seg("です。")],
            translation: { id: "Baik, semuanya 300 yen.", en: "Sure, 300 yen in total." },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Orang Jepang menghitung angka besar per 4 nol (万 = 10.000), bukan per 3 nol seperti Indonesia (ribu/juta). Jadi 20.000 ditulis 二万, bukan 二十千.",
      en: "Japanese groups large numbers by 10,000 (万), not by thousands.",
    },
    miniCheck: [...U03_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s1-u04-time-calendar",
    slug: "s1-time-calendar",
    order: 204,
    level: "N5",
    stageId: "n5-s1",
    unitKind: "study",
    title: {
      id: "Jam, Hari, Tanggal & Rentang Waktu",
      en: "Time, Days, Dates & Ranges",
    },
    summary: {
      id: "Tanyakan dan sebutkan jam (termasuk jebakan 4時/7時/9時), hari, tanggal, rentang 〜から〜まで, dan perkiraan 〜ごろ / 〜ぐらい.",
      en: "Ask and tell clock times (including 4/7/9 traps), days, dates, ranges with 〜から〜まで, and estimates with 〜ごろ / 〜ぐらい.",
    },
    canDo: {
      id: "Saya bisa membaca papan jam buka toko/kelas, menyebut tanggal dan hari, serta membuat janji waktu sederhana.",
      en: "I can read shop/class hours, say days and dates, and arrange simple meeting times.",
    },
    storyOpener: {
      id: "Siti ingin memastikan jam mulai kelas esok hari kepada Kenji dan mengecek hari libur kedai Miki.",
      en: "Siti checks tomorrow's class hours with Kenji and notes which day Miki's shop is closed.",
    },
    prerequisiteUnitIds: ["n5-s1-u03-numbers-prices"],
    estimatedMinutes: 24,
    kanjiIds: [
      "kanji-n5-nichi",
      "kanji-n5-getsu",
      "kanji-n5-ka",
      "kanji-n5-sui",
      "kanji-n5-moku",
      "kanji-n5-kin",
      "kanji-n5-do",
      "kanji-n5-ji",
      "kanji-n5-fun",
      "kanji-n5-han",
      "kanji-n5-nani",
      "kanji-n5-ima",
      "kanji-n5-nen",
    ],
    vocabIds: [...U04_CORE, ...U04_BONUS],
    coreVocabIds: U04_CORE,
    bonusVocabIds: U04_BONUS,
    grammarIds: [
      "grammar-n5-nanji-nannichi",
      "grammar-n5-kara-made",
      "grammar-n5-gurai-goro",
      "grammar-n5-ni-time",
    ],
    dokkaiIds: ["dokkai-n5-s1-u04-cafe-hours", "dokkai-n5-u04-jadwal-mingguan"],
    choukaiIds: ["choukai-n5-s1-u04-meeting-time"],
    dialogues: [
      {
        id: "n5-s1-u04-dlg-polite",
        register: "polite",
        title: { id: "Mengecek Jadwal Kelas", en: "Checking the Class Schedule" },
        context: { id: "Siti menanyakan jam kelas besok kepada Kenji.", en: "Siti asks Kenji when tomorrow's class runs." },
        turns: [
          {
            speaker: "Siti",
            segments: [seg("ケンジさん、"), seg("明日", undefined, "あした"), seg("のクラスは"), seg("何時", undefined, "なんじ"), seg("からですか。")],
            translation: { id: "Kenji, kelas besok mulai pukul berapa?", en: "Kenji, what time does tomorrow's class start?" },
          },
          {
            speaker: "Kenji",
            segments: [seg("午前", undefined, "ごぜん"), seg("九時", undefined, "くじ"), seg("から"), seg("十二時", undefined, "じゅうにじ"), seg("までです。")],
            translation: { id: "Dari pukul 9 pagi sampai 12 siang.", en: "From 9 A.M. to 12 P.M." },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Tanggal 1–10 dan 20 memiliki bacaan khusus (ついたち, ふつか, みっか, よっか, いつか, むいか, なのか, ようか, ここのか, とおか, はつか). Hafalkan berpasangan dengan ritme suara!",
      en: "Dates 1–10 and 20 use special native readings; practice them aloud in pairs.",
    },
    miniCheck: [...U04_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s1-r01-identity-check",
    slug: "s1-identity-check",
    order: 205,
    level: "N5",
    stageId: "n5-s1",
    unitKind: "review",
    title: {
      id: "Review Stage 1: Partikel は/の/か/も & Bacaan Waktu",
      en: "Stage 1 Review: は/の/か/も & Time Traps",
    },
    summary: {
      id: "Rangkum peta 4 partikel awal (は/の/か/も), perbaiki jebakan bacaan jam (4時/7時/9時) dan tanggal khusus, lalu uji lewat 10 soal campuran.",
      en: "Review the first 4 particles (は/の/か/も), irregular hour readings (4/7/9), and special dates with 10 mixed questions.",
    },
    canDo: {
      id: "Saya bisa membedakan fungsi は/の/か/も tanpa tertukar dan membaca jam serta harga dalam jadwal/struk sederhana.",
      en: "I can tell は/の/か/も apart and accurately read clock times, dates, and yen prices.",
    },
    storyOpener: {
      id: "Sebelum melangkah ke Stage 2 (lokasi & rutinitas harian), mari rapikan fondasi identitas, kepemilikan, angka, dan waktu di checkpoint ini.",
      en: "Before moving to Stage 2 (places & daily routines), lock in identity, possession, numbers, and time at this checkpoint.",
    },
    prerequisiteUnitIds: ["n5-s1-u04-time-calendar"],
    estimatedMinutes: 18,
    kanjiIds: ["kanji-n5-ichi", "kanji-n5-yon", "kanji-n5-nana", "kanji-n5-kyuu", "kanji-n5-ji", "kanji-n5-en"],
    vocabIds: [],
    coreVocabIds: [],
    bonusVocabIds: [],
    grammarIds: ["grammar-n5-wa-desu", "grammar-n5-mo-particle", "grammar-n5-no", "grammar-n5-nanji-nannichi"],
    dokkaiIds: [],
    choukaiIds: ["choukai-n5-s1-r01-identity-check"],
    reviewSummary: {
      patternMap: [
        { id: "は (dibaca wa) — Penanda topik kalimat: 私はラカです。", en: "は (wa) — Topic marker: 私はラカです。" },
        { id: "の — Kepemilikan / keterangan (urutan terbalik dari ID): 私の本。", en: "の — Possession / modifier: 私の本。" },
        { id: "か — Penanda tanya di akhir kalimat sopan: 学生ですか。", en: "か — Polite question marker: 学生ですか。" },
        { id: "も — 'Juga', menggantikan は/が (jangan tulis はも): 私も学生です。", en: "も — 'Also', replacing は/が: 私も学生です。" },
        { id: "から〜まで — Rentang waktu/tempat: 九時から五時まで。", en: "から〜まで — Range: 九時から五時まで。" },
      ],
      confusedPairs: [
        {
          title: { id: "Bacaan jam jebakan: 4時 / 7時 / 9時", en: "Irregular hours: 4 / 7 / 9" },
          items: [
            { id: "4時 = よじ (bukan よんじ)", en: "4時 = yoji (not yonji)" },
            { id: "7時 = しちじ (standar jam)", en: "7時 = shichiji" },
            { id: "9時 = くじ (bukan きゅうじ)", en: "9時 = kuji (not kyuuji)" },
          ],
          tip: {
            id: "Ucapkan keras-keras berulang: よじ・しちじ・くじ.",
            en: "Drill aloud: yoji, shichiji, kuji.",
          },
        },
        {
          title: { id: "これ/それ/あれ vs この/その/あの", en: "これ/それ/あれ vs この/その/あの" },
          items: [
            { id: "これ/それ/あれ berdiri sendiri: これは本です。", en: "Stand alone: これは本です。" },
            { id: "この/その/あの wajib diikuti kata benda: この本は私のです。", en: "Followed by a noun: この本は私のです。" },
          ],
          tip: {
            id: "Lihat ada kata benda tepat setelahnya atau tidak.",
            en: "Check whether a noun immediately follows.",
          },
        },
        {
          title: { id: "ごろ (titik waktu) vs ぐらい (durasi/jumlah)", en: "ごろ (point) vs ぐらい (duration)" },
          items: [
            { id: "七時ごろ (sekitar pukul 7)", en: "七時ごろ (around 7 o'clock)" },
            { id: "二時間ぐらい (sekitar 2 jam)", en: "二時間ぐらい (for about 2 hours)" },
          ],
          tip: {
            id: "Jika bisa dilihat di jarum jam → ごろ; jika bisa dihitung lama/banyaknya → ぐらい.",
            en: "Clock point → ごろ; length/amount → ぐらい.",
          },
        },
      ],
    },
    cultureNote: {
      id: "Menguasai Stage 1 berarti kamu sudah bisa menyapa, memperkenalkan diri, berbelanja sederhana, dan membaca jadwal di Jepang tanpa bergantung pada romaji!",
      en: "Finishing Stage 1 means you can introduce yourself, shop simply, and read schedules without relying on romaji.",
    },
    miniCheck: [...R01_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
];
