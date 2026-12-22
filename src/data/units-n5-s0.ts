import type { LearningUnit, QuizQuestion } from "@/lib/content/schema";

const S0_U01_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s0-u01-mc-q1",
    type: "vocab",
    prompt: {
      id: "Raka ingin menyapa nenek Haruka yang duduk di teras. Kata mana yang tepat (hati-hati vokal panjang)?",
      en: "Raka wants to greet Haruka's grandmother on the porch. Which word is correct (watch the long vowel)?",
    },
    options: [
      { id: "a", label: { id: "おばさん (obasan)", en: "おばさん (obasan)" } },
      { id: "b", label: { id: "おばあさん (obaasan)", en: "おばあさん (obaasan)" } },
      { id: "c", label: { id: "おじさん (ojisan)", en: "おじさん (ojisan)" } },
      { id: "d", label: { id: "おじいさん (ojiisan)", en: "おじいさん (ojiisan)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "おばあさん (obaasan, 5 mora) berarti nenek. おばさん (obasan, 4 mora) berarti bibi/tante, sedangkan おじさん dan おじいさん adalah paman dan kakek.",
      en: "おばあさん (obaasan, 5 morae) means grandmother. おばさん (4 morae) means aunt; おじさん/おじいさん are uncle/grandfather.",
    },
    refIds: ["vocab-n5-obaasan", "vocab-n5-obasan"],
  },
  {
    id: "n5-s0-u01-mc-q2",
    type: "vocab",
    prompt: {
      id: "Di loket stasiun, Raka hendak naik kereta ke kampus. Apa yang harus ia beli?",
      en: "At the station counter before boarding the train, what should Raka buy?",
    },
    options: [
      { id: "a", label: { id: "きって (kitte)", en: "きって (kitte)" } },
      { id: "b", label: { id: "きっぷ (kippu)", en: "きっぷ (kippu)" } },
      { id: "c", label: { id: "おばさん (obasan)", en: "おばさん (obasan)" } },
      { id: "d", label: { id: "はい (hai)", en: "はい (hai)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "きっぷ (kippu) adalah tiket kereta/bus. きって (kitte) artinya prangko—keduanya punya jeda sokuon っ yang wajib dibaca tegas satu ketukan.",
      en: "きっぷ (kippu) is a transit ticket, while きって (kitte) is a postage stamp.",
    },
    refIds: ["vocab-n5-kippu", "vocab-n5-kitte"],
  },
  {
    id: "n5-s0-u01-mc-q3",
    type: "situation",
    prompt: {
      id: "Miki baru saja menyajikan semangkuk sup hangat untuk Raka. Sebelum mulai makan, apa yang diucapkan Raka?",
      en: "Miki just served Raka a bowl of warm soup. What does Raka say before eating?",
    },
    options: [
      { id: "a", label: { id: "ごちそうさま (gochisousama)", en: "ごちそうさま (gochisousama)" } },
      { id: "b", label: { id: "いただきます (itadakimasu)", en: "いただきます (itadakimasu)" } },
      { id: "c", label: { id: "おやすみなさい (oyasuminasai)", en: "おやすみなさい (oyasuminasai)" } },
      { id: "d", label: { id: "いらっしゃいませ (irasshaimase)", en: "いらっしゃいませ (irasshaimase)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "いただきます diucapkan sebelum makan. ごちそうさま diucapkan sesudah makan, おやすみなさい sebelum tidur, dan いらっしゃいませ oleh staf toko kepada pelanggan.",
      en: "いただきます is said before eating. ごちそうさま is said after finishing a meal.",
    },
    refIds: ["vocab-n5-itadakimasu", "vocab-n5-gochisousama"],
  },
  {
    id: "n5-s0-u01-mc-q4",
    type: "situation",
    prompt: {
      id: "Raka masuk ke kedai kecil milik Miki. Sapaan apa yang paling mungkin Miki ucapkan kepadanya?",
      en: "Raka walks into Miki's small shop. What greeting will Miki most likely say?",
    },
    options: [
      { id: "a", label: { id: "さようなら (sayounara)", en: "さようなら (sayounara)" } },
      { id: "b", label: { id: "おやすみなさい (oyasuminasai)", en: "おやすみなさい (oyasuminasai)" } },
      { id: "c", label: { id: "いらっしゃいませ (irasshaimase)", en: "いらっしゃいませ (irasshaimase)" } },
      { id: "d", label: { id: "いいえ (iie)", en: "いいえ (iie)" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "いらっしゃいませ adalah sapaan standar staf toko/kedai saat menyambut pelanggan masuk. Pelanggan cukup mengangguk kecil atau membalas dengan senyum.",
      en: "いらっしゃいませ is the standard shop greeting when welcoming customers.",
    },
    refIds: ["vocab-n5-irasshaimase"],
  },
  {
    id: "n5-s0-u01-mc-q5",
    type: "listening",
    prompt: {
      id: "Saat kamu tidak menangkap jelas penjelasan Kenji, ungkapan mana yang sopan untuk meminta pengulangan?",
      en: "When you didn't quite catch Kenji's explanation, which phrase politely asks him to repeat?",
    },
    options: [
      { id: "a", label: { id: "すみません、もう いちど おねがいします。", en: "すみません、もう いちど おねがいします。" } },
      { id: "b", label: { id: "ごちそうさまでした。", en: "ごちそうさまでした。" } },
      { id: "c", label: { id: "おやすみなさい。", en: "おやすみなさい。" } },
      { id: "d", label: { id: "さようなら。", en: "さようなら。" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "すみません (permisi/maaf) + もう いちど おねがいします (mohon ulangi sekali lagi) adalah kalimat penyelamat hari pertama di Jepang.",
      en: "すみません、もう いちど おねがいします means 'Excuse me, once more please.'",
    },
    refIds: ["vocab-n5-sumimasen", "vocab-n5-onegaishimasu"],
  },
  {
    id: "n5-s0-u01-mc-q6",
    type: "reading",
    prompt: {
      id: "Berapa jumlah ketukan (mora) pada kata 「きって」 (kitte — prangko)?",
      en: "How many beats (morae) are in the word 「きって」 (kitte — stamp)?",
    },
    options: [
      { id: "a", label: { id: "2 mora (き・て)", en: "2 morae (き・て)" } },
      { id: "b", label: { id: "3 mora (き・っ・て)", en: "3 morae (き・っ・て)" } },
      { id: "c", label: { id: "4 mora (き・っ・て・え)", en: "4 morae (き・っ・て・え)" } },
      { id: "d", label: { id: "1 mora (きって)", en: "1 mora (きって)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Sokuon っ tetap dihitung satu ketukan penuh (jeda konsonan), jadi き・っ・て = 3 mora. Jika dipotong jadi 2 mora (きて), artinya berubah menjadi 'datanglah'.",
      en: "The small っ counts as one full beat, so き・っ・て has 3 morae.",
    },
    refIds: ["vocab-n5-kitte"],
  },
  {
    id: "n5-s0-u01-mc-q7",
    type: "situation",
    prompt: {
      id: "Pukul 20.00 malam, Siti berpapasan dengan tetangganya di lorong asrama. Sapaan apa yang tepat?",
      en: "At 8:00 PM, Siti passes her neighbor in the dorm hallway. Which greeting fits?",
    },
    options: [
      { id: "a", label: { id: "おはよう (ohayou)", en: "おはよう (ohayou)" } },
      { id: "b", label: { id: "こんにちは (konnichiwa)", en: "こんにちは (konnichiwa)" } },
      { id: "c", label: { id: "こんばんは (konbanwa)", en: "こんばんは (konbanwa)" } },
      { id: "d", label: { id: "いただきます (itadakimasu)", en: "いただきます (itadakimasu)" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "こんばんは digunakan untuk menyapa pada malam hari saat bertemu. おはよう untuk pagi, こんにちは untuk siang/sore.",
      en: "こんばんは is used when greeting someone in the evening.",
    },
    refIds: ["vocab-n5-konbanwa", "vocab-n5-konnichiwa"],
  },
  {
    id: "n5-s0-u01-mc-q8",
    type: "situation",
    prompt: {
      id: "Siti selesai makan malam di kedai Miki dan berterima kasih atas makanannya. Apa yang ia ucapkan?",
      en: "Siti finishes dinner at Miki's shop and thanks her for the meal. What does she say?",
    },
    options: [
      { id: "a", label: { id: "いただきます", en: "いただきます" } },
      { id: "b", label: { id: "ごちそうさま でした", en: "ごちそうさま でした" } },
      { id: "c", label: { id: "こんにちは", en: "こんにちは" } },
      { id: "d", label: { id: "いいえ、ちがいます", en: "いいえ、ちがいます" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "ごちそうさま (でした) diucapkan sesudah selesai makan untuk menghargai pembuat makanan. いただきます hanya dipakai sebelum makan.",
      en: "ごちそうさま (でした) is said after finishing a meal.",
    },
    refIds: ["vocab-n5-gochisousama"],
  },
];

const S0_U02_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s0-u02-mc-q1",
    type: "reading",
    prompt: {
      id: "Baca label kandang di taman ini: 「いぬ」. Hewan apa yang dimaksud?",
      en: "Read this tag in the park: 「いぬ」. Which animal is it?",
    },
    options: [
      { id: "a", label: { id: "kucing (ねこ)", en: "cat (ねこ)" } },
      { id: "b", label: { id: "anjing (いぬ)", en: "dog (いぬ)" } },
      { id: "c", label: { id: "burung (とり)", en: "bird (とり)" } },
      { id: "d", label: { id: "ikan (さかな)", en: "fish (さかな)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "いぬ (inu) berarti anjing. Hati-hati pasangan mirip ぬ (nu, punya simpul di ekor kanan) vs め (me, tidak punya simpul).",
      en: "いぬ (inu) means dog. Watch the loop on ぬ vs め.",
    },
    refIds: ["vocab-n5-inu"],
  },
  {
    id: "n5-s0-u02-mc-q2",
    type: "reading",
    prompt: {
      id: "Haruka mengirim pesan singkat: 「きょうは あめ です。かさ を もちます。」 Apa yang ia bawa?",
      en: "Haruka texts: 「きょうは あめ です。かさ を もちます。」 What is she bringing?",
    },
    options: [
      { id: "a", label: { id: "sepatu (くつ)", en: "shoes (くつ)" } },
      { id: "b", label: { id: "payung (かさ)", en: "umbrella (かさ)" } },
      { id: "c", label: { id: "ikan (さかな)", en: "fish (さかな)" } },
      { id: "d", label: { id: "apel (りんご)", en: "apple (りんご)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "かさ (kasa) artinya payung. あめ (ame) artinya hujan, sehingga keduanya sering muncul berpasangan.",
      en: "かさ (kasa) means umbrella; あめ (ame) means rain.",
    },
    refIds: ["vocab-n5-kasa", "vocab-n5-ame"],
  },
  {
    id: "n5-s0-u02-mc-q3",
    type: "reading",
    prompt: {
      id: "Pasangan huruf hiragana mana yang BENAR dibaca 'neko' (kucing)?",
      en: "Which hiragana spelling correctly reads 'neko' (cat)?",
    },
    options: [
      { id: "a", label: { id: "わこ", en: "わこ" } },
      { id: "b", label: { id: "れこ", en: "れこ" } },
      { id: "c", label: { id: "ねこ", en: "ねこ" } },
      { id: "d", label: { id: "めこ", en: "めこ" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "Huruf ね (ne) punya simpul kecil di kanan bawah, berbeda dengan れ (re, menjuntai ke kanan) dan わ (wa, melengkung membulat).",
      en: "ね (ne) has a small loop on the bottom right, unlike れ (re) and わ (wa).",
    },
    refIds: ["vocab-n5-neko"],
  },
  {
    id: "n5-s0-u02-mc-q4",
    type: "reading",
    prompt: {
      id: "Di papan menu warung tertulis 「さかな」 dan 「にく」. Apa arti 「さかな」?",
      en: "A menu board lists 「さかな」 and 「にく」. What is 「さかな」?",
    },
    options: [
      { id: "a", label: { id: "telur", en: "egg" } },
      { id: "b", label: { id: "sayuran", en: "vegetables" } },
      { id: "c", label: { id: "ikan", en: "fish" } },
      { id: "d", label: { id: "buah", en: "fruit" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "さかな (sakana) berarti ikan. Jangan tertukar huruf さ (sa, menghadap kanan) dengan ち (chi, menghadap kanan juga tetapi lengkungan atasnya menyatu di kanan).",
      en: "さかな (sakana) means fish. Keep さ distinct from ち.",
    },
    refIds: ["vocab-n5-sakana", "vocab-n5-niku"],
  },
  {
    id: "n5-s0-u02-mc-q5",
    type: "reading",
    prompt: {
      id: "Raka melihat tiga kata alam di buku catatan: 「やま・かわ・そら」. Urutan artinya yang tepat adalah...",
      en: "Raka sees three nature words: 「やま・かわ・そら」. The matching meanings are...",
    },
    options: [
      { id: "a", label: { id: "gunung · sungai · langit", en: "mountain · river · sky" } },
      { id: "b", label: { id: "hujan · salju · angin", en: "rain · snow · wind" } },
      { id: "c", label: { id: "apel · teh · rumah", en: "apple · tea · house" } },
      { id: "d", label: { id: "sepatu · payung · kucing", en: "shoes · umbrella · cat" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "やま (yama) = gunung, かわ (kawa) = sungai, そら (sora) = langit.",
      en: "やま = mountain, かわ = river, そら = sky.",
    },
    refIds: ["vocab-n5-yama", "vocab-n5-kawa", "vocab-n5-sora"],
  },
  {
    id: "n5-s0-u02-mc-q6",
    type: "vocab",
    prompt: {
      id: "Di pintu masuk rumah Jepang (げんかん), benda apa yang dilepas sebelum masuk ke dalam 「いえ」?",
      en: "At the entryway of a Japanese home (げんかん), what do you take off before entering the 「いえ」?",
    },
    options: [
      { id: "a", label: { id: "たまご (telur)", en: "たまご (egg)" } },
      { id: "b", label: { id: "くつ (sepatu)", en: "くつ (shoes)" } },
      { id: "c", label: { id: "やま (gunung)", en: "やま (mountain)" } },
      { id: "d", label: { id: "ゆき (salju)", en: "ゆき (snow)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "くつ (kutsu) adalah sepatu. Melepas sepatu di げんかん (genkan) adalah kebiasaan dasar di rumah Jepang.",
      en: "くつ (kutsu) means shoes, which are removed at the entryway.",
    },
    refIds: ["vocab-n5-kutsu", "vocab-n5-ie"],
  },
  {
    id: "n5-s0-u02-mc-q7",
    type: "reading",
    prompt: {
      id: "Manakah ejaan hiragana untuk 'buah-buahan'?",
      en: "Which hiragana spells 'fruit'?",
    },
    options: [
      { id: "a", label: { id: "やさい", en: "やさい" } },
      { id: "b", label: { id: "たまご", en: "たまご" } },
      { id: "c", label: { id: "くだもの", en: "くだもの" } },
      { id: "d", label: { id: "おちゃ", en: "おちゃ" } },
    ],
    answerOptionId: "c",
    explanation: {
      id: "くだもの (kudamono) berarti buah-buahan. やさい adalah sayuran, たまご adalah telur, dan おちゃ adalah teh.",
      en: "くだもの (kudamono) means fruit; やさい is vegetables.",
    },
    refIds: ["vocab-n5-kudamono", "vocab-n5-yasai"],
  },
  {
    id: "n5-s0-u02-mc-q8",
    type: "reading",
    prompt: {
      id: "Perhatikan huruf は pada kata 「はな」 (hidung). Apa perbedaan bentuk は (ha) dengan ほ (ho)?",
      en: "Look at は in 「はな」 (nose). How does は (ha) differ visually from ほ (ho)?",
    },
    options: [
      { id: "a", label: { id: "ほ punya dua garis horizontal di sisi kanan", en: "ほ has two horizontal bars on the right side" } },
      { id: "b", label: { id: "は punya tanda tenten (゛) di kanan atas", en: "は has a tenten mark at top right" } },
      { id: "c", label: { id: "ほ tidak punya garis vertikal di kiri", en: "ほ has no vertical stroke on the left" } },
      { id: "d", label: { id: "Keduanya selalu dibaca sama", en: "Both are always pronounced identically" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "は (ha) hanya punya 1 garis horizontal di kanan, sedangkan ほ (ho) punya 2 garis horizontal di kanan (ditutup di atasnya).",
      en: "は (ha) has one crossbar on the right; ほ (ho) has two crossbars on the right.",
    },
    refIds: ["vocab-n5-hana"],
  },
];

const S0_U03_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s0-u03-mc-q1",
    type: "reading",
    prompt: {
      id: "Pilih cara baca yang benar untuk kalimat 「わたしは でんしゃで としょかんへ いきます。」",
      en: "Choose the correct reading of the particles in 「わたしは でんしゃで としょかんへ いきます。」",
    },
    options: [
      { id: "a", label: { id: "watashi ha ... toshokan he", en: "watashi ha ... toshokan he" } },
      { id: "b", label: { id: "watashi wa ... toshokan e", en: "watashi wa ... toshokan e" } },
      { id: "c", label: { id: "watashi wa ... toshokan he", en: "watashi wa ... toshokan he" } },
      { id: "d", label: { id: "watashi ha ... toshokan e", en: "watashi ha ... toshokan e" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Sebagai partikel, は selalu dibaca 'wa' dan へ selalu dibaca 'e' (sementara を dibaca 'o').",
      en: "As particles, は is read 'wa' and へ is read 'e'.",
    },
    refIds: ["vocab-n5-densha", "vocab-n5-toshokan"],
  },
  {
    id: "n5-s0-u03-mc-q2",
    type: "reading",
    prompt: {
      id: "Kata mana yang mengandung bunyi yōon (huruf kecil ゃ/ゅ/ょ) yang berarti 'perpustakaan'?",
      en: "Which word contains a yōon combo (small ゃ/ゅ/ょ) and means 'library'?",
    },
    options: [
      { id: "a", label: { id: "しょくどう (shokudou)", en: "しょくどう (shokudou)" } },
      { id: "b", label: { id: "としょかん (toshokan)", en: "としょかん (toshokan)" } },
      { id: "c", label: { id: "きょうしつ (kyoushitsu)", en: "きょうしつ (kyoushitsu)" } },
      { id: "d", label: { id: "びょういん (byouin)", en: "びょういん (byouin)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "としょかん (toshokan) = perpustakaan. しょくどう = kantin, きょうしつ = ruang kelas, びょういん = rumah sakit.",
      en: "としょかん means library; しょくどう is cafeteria, きょうしつ is classroom, びょういん is hospital.",
    },
    refIds: ["vocab-n5-toshokan", "vocab-n5-shokudou", "vocab-n5-kyoushitsu", "vocab-n5-byouin"],
  },
  {
    id: "n5-s0-u03-mc-q3",
    type: "reading",
    prompt: {
      id: "Pilih ejaan yang benar untuk 'susu sapi' (hati-hati bunyi panjang yōon).",
      en: "Choose the correct spelling for 'milk' (watch the long yōon sounds).",
    },
    options: [
      { id: "a", label: { id: "ぎゆにゆ", en: "ぎゆにゆ" } },
      { id: "b", label: { id: "ぎゅうにゅう", en: "ぎゅうにゅう" } },
      { id: "c", label: { id: "きゅうにゅう", en: "きゅうにゅう" } },
      { id: "d", label: { id: "びゅうにゅう", en: "びゅうにゅう" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "ぎゅうにゅう (gyuunyuu) memakai ぎ (dakuten) + ゅ kecil + う panjang di kedua suku kata. Jika ゅ ditulis besar (ぎゆ), bunyinya menjadi 2 ketukan terpisah 'gi-yu'.",
      en: "ぎゅうにゅう (gyuunyuu) uses voiced ぎ with small ゅ and long う in both syllables.",
    },
    refIds: ["vocab-n5-gyuunyuu"],
  },
  {
    id: "n5-s0-u03-mc-q4",
    type: "vocab",
    prompt: {
      id: "Alat tulis mana yang memakai handakuten (maru ゜) di dalamnya?",
      en: "Which writing tool word contains a handakuten (small circle ゜)?",
    },
    options: [
      { id: "a", label: { id: "かばん (kaban)", en: "かばん (kaban)" } },
      { id: "b", label: { id: "えんぴつ (enpitsu)", en: "えんぴつ (enpitsu)" } },
      { id: "c", label: { id: "じしょ (jisho)", en: "じしょ (jisho)" } },
      { id: "d", label: { id: "ちず (chizu)", en: "ちず (chizu)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "えんぴつ (enpitsu — pensil) memuat huruf ぴ (pi) dengan tanda bulat kecil handakuten (゜). かばん, じしょ, dan ちず memakai dakuten (゛).",
      en: "えんぴつ (pencil) contains ぴ with the handakuten circle ゜.",
    },
    refIds: ["vocab-n5-enpitsu", "vocab-n5-kaban", "vocab-n5-jisho", "vocab-n5-chizu"],
  },
  {
    id: "n5-s0-u03-mc-q5",
    type: "reading",
    prompt: {
      id: "Raka ingin mencari kata baru di 「じしょ」 dan menulis jawaban di 「てがみ」. Apa arti 「じしょ」?",
      en: "Raka looks up a new word in a 「じしょ」. What is 「じしょ」?",
    },
    options: [
      { id: "a", label: { id: "kamus", en: "dictionary" } },
      { id: "b", label: { id: "koran", en: "newspaper" } },
      { id: "c", label: { id: "majalah", en: "magazine" } },
      { id: "d", label: { id: "foto", en: "photograph" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "じしょ (jisho) = kamus. しんぶん = koran, ざっし = majalah, しゃしん = foto.",
      en: "じしょ = dictionary; しんぶん = newspaper, ざっし = magazine, しゃしん = photo.",
    },
    refIds: ["vocab-n5-jisho", "vocab-n5-shinbun", "vocab-n5-zasshi", "vocab-n5-shashin"],
  },
  {
    id: "n5-s0-u03-mc-q6",
    type: "vocab",
    prompt: {
      id: "Di jalan keluar stasiun, Raka melihat papan 「ちかてつ」. Apa yang ditunjuk papan itu?",
      en: "Exiting the station, Raka sees a sign reading 「ちかてつ」. What does it point to?",
    },
    options: [
      { id: "a", label: { id: "rumah sakit", en: "hospital" } },
      { id: "b", label: { id: "kereta bawah tanah", en: "subway" } },
      { id: "c", label: { id: "ruang kelas", en: "classroom" } },
      { id: "d", label: { id: "kantin", en: "cafeteria" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "ちかてつ (chikatetsu) = kereta bawah tanah (subway). Berbeda dengan でんしゃ (kereta listrik umum).",
      en: "ちかてつ (chikatetsu) means subway.",
    },
    refIds: ["vocab-n5-chikatetsu", "vocab-n5-densha"],
  },
  {
    id: "n5-s0-u03-mc-q7",
    type: "reading",
    prompt: {
      id: "Bagaimana membaca partikel を dalam kalimat 「しゃしんを とります」?",
      en: "How is the particle を pronounced in 「しゃしんを とります」?",
    },
    options: [
      { id: "a", label: { id: "wo (tegas dengan w)", en: "wo (strong w)" } },
      { id: "b", label: { id: "o (halus seperti お)", en: "o (smooth like お)" } },
      { id: "c", label: { id: "wa", en: "wa" } },
      { id: "d", label: { id: "e", en: "e" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Dalam bahasa Jepang modern standar, partikel objek を dibaca 'o', sama dengan bunyi vokal お.",
      en: "In modern standard Japanese, the object particle を is pronounced 'o'.",
    },
    refIds: ["vocab-n5-shashin"],
  },
  {
    id: "n5-s0-u03-mc-q8",
    type: "vocab",
    prompt: {
      id: "Jika kamu demam dan perlu periksa ke dokter, tempat mana yang kamu tuju?",
      en: "If you have a fever and need to see a doctor, where do you go?",
    },
    options: [
      { id: "a", label: { id: "りょこう (perjalanan)", en: "りょこう (trip)" } },
      { id: "b", label: { id: "びょういん (rumah sakit)", en: "びょういん (hospital)" } },
      { id: "c", label: { id: "りょうり (masakan)", en: "りょうり (cooking)" } },
      { id: "d", label: { id: "しゅくだい (PR)", en: "しゅくだい (homework)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "びょういん (byouin) = rumah sakit. Berhati-hatilah dengan kata びょうき (byouki) yang artinya penyakit/sakit.",
      en: "びょういん (byouin) means hospital, related to びょうき (illness).",
    },
    refIds: ["vocab-n5-byouin", "vocab-n5-byouki"],
  },
];

const S0_U04_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s0-u04-mc-q1",
    type: "reading",
    prompt: {
      id: "Raka melihat menu sarapan pagi: 「コーヒー」 dan 「パン」. Apa artinya?",
      en: "Raka sees a breakfast menu: 「コーヒー」 and 「パン」. What are they?",
    },
    options: [
      { id: "a", label: { id: "jus dan ramen", en: "juice and ramen" } },
      { id: "b", label: { id: "kopi dan roti", en: "coffee and bread" } },
      { id: "c", label: { id: "teh dan pisang", en: "tea and banana" } },
      { id: "d", label: { id: "kopi dan buku catatan", en: "coffee and notebook" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "コーヒー (koohii) = kopi, dengan tanda panjang ー yang memanjangkan vokal sebelumnya. パン (pan) = roti (serapan Portugis 'pão').",
      en: "コーヒー (koohii) is coffee and パン (pan) is bread.",
    },
    refIds: ["vocab-n5-koohii", "vocab-n5-pan"],
  },
  {
    id: "n5-s0-u04-mc-q2",
    type: "reading",
    prompt: {
      id: "Di mal, kamu mencari lift untuk naik ke lantai 3. Papan katakana mana yang kamu ikuti?",
      en: "In a mall, you look for the elevator to floor 3. Which katakana sign do you follow?",
    },
    options: [
      { id: "a", label: { id: "エレベーター", en: "エレベーター" } },
      { id: "b", label: { id: "アパート", en: "アパート" } },
      { id: "c", label: { id: "デパート", en: "デパート" } },
      { id: "d", label: { id: "スーパー", en: "スーパー" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "エレベーター (erebeetaa) = lift/elevator. アパート = apartemen, デパート = department store, スーパー = supermarket.",
      en: "エレベーター (erebeetaa) means elevator.",
    },
    refIds: ["vocab-n5-erebeetaa", "vocab-n5-apaato", "vocab-n5-depaato", "vocab-n5-suupaa"],
  },
  {
    id: "n5-s0-u04-mc-q3",
    type: "reading",
    prompt: {
      id: "Pasangan katakana 「シ」 (shi) dan 「ツ」 (tsu) sering tertukar. Mana ejaan yang BENAR untuk 'kemeja' (shatsu)?",
      en: "The katakana pair 「シ」 (shi) and 「ツ」 (tsu) are easily confused. Which spelling is 'shirt' (shatsu)?",
    },
    options: [
      { id: "a", label: { id: "ツャシ", en: "ツャシ" } },
      { id: "b", label: { id: "シャツ", en: "シャツ" } },
      { id: "c", label: { id: "ソャン", en: "ソャン" } },
      { id: "d", label: { id: "シャソ", en: "シャソ" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "シャツ (shatsu): シ punya tarikan naik lebih datar ke kanan atas (seperti senyum), sedangkan ツ punya dua goresan pendek lebih tegak turun dari atas.",
      en: "シャツ (shatsu): シ sweeps upward from the bottom left, while ツ strokes downward from the top.",
    },
    refIds: ["vocab-n5-shatsu"],
  },
  {
    id: "n5-s0-u04-mc-q4",
    type: "vocab",
    prompt: {
      id: "Tempat membeli minuman dan membayar tagihan cepat 24 jam di Jepang disebut...",
      en: "A 24-hour store in Japan for quick snacks and bill payments is called...",
    },
    options: [
      { id: "a", label: { id: "ホテル (hotel)", en: "ホテル (hotel)" } },
      { id: "b", label: { id: "コンビニ (konbini)", en: "コンビニ (konbini)" } },
      { id: "c", label: { id: "プール (kolam renang)", en: "プール (pool)" } },
      { id: "d", label: { id: "ドア (pintu)", en: "ドア (door)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "コンビニ (konbini) adalah kependekan dari コンビニエンスストア (convenience store).",
      en: "コンビニ (konbini) is the shortened Japanese word for convenience store.",
    },
    refIds: ["vocab-n5-konbini"],
  },
  {
    id: "n5-s0-u04-mc-q5",
    type: "reading",
    prompt: {
      id: "Dalam papan 「レストラン」 dan 「ノート」, apa fungsi tanda garis 「ー」 pada 「ノート」?",
      en: "On the signs 「レストラン」 and 「ノート」, what does the bar 「ー」 do in 「ノート」?",
    },
    options: [
      { id: "a", label: { id: "Memanjangkan bunyi vokal 'o' (no-o-to)", en: "Lengthens the 'o' vowel (no-o-to)" } },
      { id: "b", label: { id: "Menjadikan konsonan ganda seperti っ", en: "Doubles the next consonant like っ" } },
      { id: "c", label: { id: "Menandakan akhir kalimat", en: "Marks the end of a sentence" } },
      { id: "d", label: { id: "Mengubah huruf menjadi bunyi 'p'", en: "Turns the letter into a 'p' sound" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Dalam katakana, tanda chōonpu 「ー」 memanjangkan vokal tepat sebelumnya satu ketukan penuh (ノ・ー・ト = 3 mora).",
      en: "In katakana, the bar 「ー」 extends the preceding vowel by one full mora.",
    },
    refIds: ["vocab-n5-nooto", "vocab-n5-resutoran"],
  },
  {
    id: "n5-s0-u04-mc-q6",
    type: "vocab",
    prompt: {
      id: "Mana yang merupakan alat transportasi dari daftar berikut?",
      en: "Which word in this list is a mode of transportation?",
    },
    options: [
      { id: "a", label: { id: "テーブル", en: "テーブル" } },
      { id: "b", label: { id: "タクシー", en: "タクシー" } },
      { id: "c", label: { id: "タオル", en: "タオル" } },
      { id: "d", label: { id: "テスト", en: "テスト" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "タクシー (takushii) = taksi. テーブル = meja, タオル = handuk, テスト = ujian/tes.",
      en: "タクシー (takushii) means taxi.",
    },
    refIds: ["vocab-n5-takushii", "vocab-n5-teeburu", "vocab-n5-taoru", "vocab-n5-tesuto"],
  },
  {
    id: "n5-s0-u04-mc-q7",
    type: "reading",
    prompt: {
      id: "Baca pesan dari Siti: 「ドア の まえ で バス を まちます。」 Arti kata katakana 「ドア」 adalah...",
      en: "Read Siti's message: 「ドア の まえ で バス を まちます。」 What does 「ドア」 mean?",
    },
    options: [
      { id: "a", label: { id: "pintu", en: "door" } },
      { id: "b", label: { id: "kamera", en: "camera" } },
      { id: "c", label: { id: "tempat tidur", en: "bed" } },
      { id: "d", label: { id: "toilet", en: "restroom" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "ドア (doa) = pintu. バス (basu) = bus.",
      en: "ドア (doa) means door, and バス (basu) means bus.",
    },
    refIds: ["vocab-n5-doa", "vocab-n5-basu"],
  },
  {
    id: "n5-s0-u04-mc-q8",
    type: "vocab",
    prompt: {
      id: "Pilih pasangan kata yang berarti 'olahraga' dan 'kolam renang'.",
      en: "Pick the pair meaning 'sports' and 'swimming pool'.",
    },
    options: [
      { id: "a", label: { id: "スポーツ dan プール", en: "スポーツ and プール" } },
      { id: "b", label: { id: "ラーメン dan ジュース", en: "ラーメン and ジュース" } },
      { id: "c", label: { id: "カメラ dan テレビ", en: "カメラ and テレビ" } },
      { id: "d", label: { id: "ペン dan ボールペン", en: "ペン and ボールペン" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "スポーツ (supootsu) = olahraga dan プール (puuru) = kolam renang.",
      en: "スポーツ means sports and プール means swimming pool.",
    },
    refIds: ["vocab-n5-supootsu", "vocab-n5-puuru"],
  },
];

const S0_R01_MINI_CHECK: readonly QuizQuestion[] = [
  {
    id: "n5-s0-r01-mc-q1",
    type: "reading",
    prompt: {
      id: "Cek pasangan vokal panjang: mana yang berarti 'kakek' (5 mora)?",
      en: "Long-vowel check: which word means 'grandfather' (5 morae)?",
    },
    options: [
      { id: "a", label: { id: "おじさん", en: "おじさん" } },
      { id: "b", label: { id: "おじいさん", en: "おじいさん" } },
      { id: "c", label: { id: "おばさん", en: "おばさん" } },
      { id: "d", label: { id: "おばあさん", en: "おばあさん" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "おじいさん (ojiisan) = kakek. おじさん = paman, おばさん = bibi, おばあさん = nenek.",
      en: "おじいさん (ojiisan) means grandfather.",
    },
    refIds: ["vocab-n5-ojiisan", "vocab-n5-ojisan"],
  },
  {
    id: "n5-s0-r01-mc-q2",
    type: "reading",
    prompt: {
      id: "Cek sokuon っ: Raka ingin mengirim surat ke Indonesia. Apa yang ia tempelkan di amplop?",
      en: "Sokuon check: Raka mails a letter to Indonesia. What does he stick on the envelope?",
    },
    options: [
      { id: "a", label: { id: "きっぷ (tiket)", en: "きっぷ (ticket)" } },
      { id: "b", label: { id: "きって (prangko)", en: "きって (stamp)" } },
      { id: "c", label: { id: "てがみ (surat)", en: "てがみ (letter)" } },
      { id: "d", label: { id: "ちず (peta)", en: "ちず (map)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "きって (kitte) = prangko. きっぷ (kippu) = tiket kereta/bus.",
      en: "きって (kitte) is a postage stamp; きっぷ (kippu) is a transit ticket.",
    },
    refIds: ["vocab-n5-kitte", "vocab-n5-kippu", "vocab-n5-tegami"],
  },
  {
    id: "n5-s0-r01-mc-q3",
    type: "reading",
    prompt: {
      id: "Mana kalimat dengan bacaan partikel 「は = wa」, 「へ = e」, dan 「を = o」 yang benar?",
      en: "Which matches the particle readings 「は = wa」, 「へ = e」, and 「を = o」?",
    },
    options: [
      { id: "a", label: { id: "わたし(wa) は だいがく(e) へ パン(o) を かいます", en: "わたし(wa) だいがく(e) パン(o)" } },
      { id: "b", label: { id: "わたし(ha) は だいがく(he) へ パン(wo) を かいます", en: "わたし(ha) だいがく(he) パン(wo)" } },
      { id: "c", label: { id: "わたし(o) は だいがく(wa) へ パン(e) を かいます", en: "わたし(o) だいがく(wa) パン(e)" } },
      { id: "d", label: { id: "わたし(e) は だいがく(o) へ パン(wa) を かいます", en: "わたし(e) だいがく(o) パン(wa)" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "Saat berfungsi sebagai partikel: は dibaca 'wa', へ dibaca 'e', dan を dibaca 'o'.",
      en: "As particles, は = 'wa', へ = 'e', and を = 'o'.",
    },
  },
  {
    id: "n5-s0-r01-mc-q4",
    type: "reading",
    prompt: {
      id: "Cek hiragana mirip: mana huruf 'nu' (dalam いぬ / anjing)?",
      en: "Confusable hiragana: which character is 'nu' (as in いぬ / dog)?",
    },
    options: [
      { id: "a", label: { id: "め", en: "め" } },
      { id: "b", label: { id: "ぬ", en: "ぬ" } },
      { id: "c", label: { id: "ね", en: "ね" } },
      { id: "d", label: { id: "れ", en: "れ" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "ぬ (nu) punya simpul kecil di akhir goresan kanan. め (me) tidak punya simpul; ね (ne) dan れ (re) punya batang vertikal lurus di kiri.",
      en: "ぬ (nu) has a loop at the end of its right curve, unlike め (me).",
    },
    refIds: ["vocab-n5-inu"],
  },
  {
    id: "n5-s0-r01-mc-q5",
    type: "reading",
    prompt: {
      id: "Cek katakana mirip: pilih ejaan benar untuk 'televisi' (terebi).",
      en: "Katakana check: choose the correct spelling for 'television' (terebi).",
    },
    options: [
      { id: "a", label: { id: "テレビ", en: "テレビ" } },
      { id: "b", label: { id: "デレビ", en: "デレビ" } },
      { id: "c", label: { id: "テレヒ", en: "テレヒ" } },
      { id: "d", label: { id: "テソビ", en: "テソビ" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "テレビ (terebi): テ tanpa tenten dan ビ memakai tenten. デレビ salah karena デ berbunyi 'de'.",
      en: "テレビ (terebi) uses テ (no tenten) and ビ (with tenten).",
    },
    refIds: ["vocab-n5-terebi"],
  },
  {
    id: "n5-s0-r01-mc-q6",
    type: "vocab",
    prompt: {
      id: "Apa arti gabungan dua kata 「でんしゃ」 dan 「ちかてつ」?",
      en: "What do 「でんしゃ」 and 「ちかてつ」 mean?",
    },
    options: [
      { id: "a", label: { id: "kereta listrik & kereta bawah tanah", en: "train & subway" } },
      { id: "b", label: { id: "bus & taksi", en: "bus & taxi" } },
      { id: "c", label: { id: "koran & majalah", en: "newspaper & magazine" } },
      { id: "d", label: { id: "kantin & perpustakaan", en: "cafeteria & library" } },
    ],
    answerOptionId: "a",
    explanation: {
      id: "でんしゃ (densha) = kereta listrik, ちかてつ (chikatetsu) = kereta bawah tanah (subway).",
      en: "でんしゃ is train and ちかてつ is subway.",
    },
    refIds: ["vocab-n5-densha", "vocab-n5-chikatetsu"],
  },
  {
    id: "n5-s0-r01-mc-q7",
    type: "listening",
    prompt: {
      id: "Pada audio Review Stage 0 (Siti & Raka), di mana Raka membeli tiketnya?",
      en: "In the Stage 0 review audio (Siti & Raka), where did Raka buy his ticket?",
    },
    options: [
      { id: "a", label: { id: "コンビニ (konbini)", en: "コンビニ (konbini)" } },
      { id: "b", label: { id: "えき (stasiun)", en: "えき (station)" } },
      { id: "c", label: { id: "ホテル (hotel)", en: "ホテル (hotel)" } },
      { id: "d", label: { id: "デパート (department store)", en: "デパート (department store)" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Raka mengatakan えきで きっぷを かいました (membeli tiket di stasiun). Di konbini ia tidak membeli prangko (きって).",
      en: "Raka says he bought his ticket (きっぷ) at the station (えき).",
    },
    refIds: ["vocab-n5-kippu", "vocab-n5-kitte", "vocab-n5-konbini"],
  },
  {
    id: "n5-s0-r01-mc-q8",
    type: "situation",
    prompt: {
      id: "Pilih pasangan salam makan yang urutannya benar: sebelum makan → sesudah makan.",
      en: "Choose the mealtime greetings in order: before eating → after eating.",
    },
    options: [
      { id: "a", label: { id: "ごちそうさま → いただきます", en: "ごちそうさま → いただきます" } },
      { id: "b", label: { id: "いただきます → ごちそうさま", en: "いただきます → ごちそうさま" } },
      { id: "c", label: { id: "こんばんは → おやすみなさい", en: "こんばんは → おやすみなさい" } },
      { id: "d", label: { id: "こんにちは → さようなら", en: "こんにちは → さようなら" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "Mulai makan dengan いただきます dan akhiri dengan ごちそうさま (でした).",
      en: "Start with いただきます and end with ごちそうさま (でした).",
    },
    refIds: ["vocab-n5-itadakimasu", "vocab-n5-gochisousama"],
  },
  {
    id: "n5-s0-r01-mc-q9",
    type: "reading",
    prompt: {
      id: "Pilih kata katakana yang artinya 'supermarket' (bukan department store).",
      en: "Choose the katakana word for 'supermarket' (not department store).",
    },
    options: [
      { id: "a", label: { id: "デパート", en: "デパート" } },
      { id: "b", label: { id: "スーパー", en: "スーパー" } },
      { id: "c", label: { id: "アパート", en: "アパート" } },
      { id: "d", label: { id: "プール", en: "プール" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "スーパー (suupaa) = supermarket. デパート = department store, アパート = apartemen, プール = kolam renang.",
      en: "スーパー (suupaa) means supermarket.",
    },
    refIds: ["vocab-n5-suupaa", "vocab-n5-depaato"],
  },
  {
    id: "n5-s0-r01-mc-q10",
    type: "reading",
    prompt: {
      id: "Mana penulisan yōon yang benar untuk 'foto' (shashin)?",
      en: "Which yōon spelling is correct for 'photo' (shashin)?",
    },
    options: [
      { id: "a", label: { id: "しやしん", en: "しやしん" } },
      { id: "b", label: { id: "しゃしん", en: "しゃしん" } },
      { id: "c", label: { id: "しゅしん", en: "しゅしん" } },
      { id: "d", label: { id: "しょしん", en: "しょしん" } },
    ],
    answerOptionId: "b",
    explanation: {
      id: "しゃしん (shashin) memakai ゃ kecil agar dibaca 'sha' (1 mora), bukan 'shi-ya' (しや).",
      en: "しゃしん (shashin) uses a small ゃ so it blends into 'sha'.",
    },
    refIds: ["vocab-n5-shashin"],
  },
];

const S0_U01_CORE = [
  "vocab-n5-obasan",
  "vocab-n5-obaasan",
  "vocab-n5-ojisan",
  "vocab-n5-ojiisan",
  "vocab-n5-kippu",
  "vocab-n5-kitte",
  "vocab-n5-konnichiwa",
  "vocab-n5-konbanwa",
  "vocab-n5-sayounara",
  "vocab-n5-oyasuminasai",
  "vocab-n5-sumimasen",
  "vocab-n5-onegaishimasu",
  "vocab-n5-hai",
  "vocab-n5-iie",
  "vocab-n5-itadakimasu",
  "vocab-n5-gochisousama",
  "vocab-n5-irasshaimase",
];

const S0_U01_BONUS = ["vocab-n5-ohayou", "vocab-n5-arigatou"];

const S0_U02_CORE = [
  "vocab-n5-inu",
  "vocab-n5-neko",
  "vocab-n5-yama",
  "vocab-n5-kawa",
  "vocab-n5-sora",
  "vocab-n5-ame",
  "vocab-n5-yuki",
  "vocab-n5-kasa",
  "vocab-n5-kutsu",
  "vocab-n5-sakana",
  "vocab-n5-tori",
  "vocab-n5-niku",
  "vocab-n5-tamago",
  "vocab-n5-yasai",
  "vocab-n5-kudamono",
  "vocab-n5-ringo",
  "vocab-n5-ocha",
  "vocab-n5-ie",
  "vocab-n5-hana",
];

const S0_U03_CORE = [
  "vocab-n5-kaban",
  "vocab-n5-enpitsu",
  "vocab-n5-tegami",
  "vocab-n5-denwa",
  "vocab-n5-zasshi",
  "vocab-n5-chizu",
  "vocab-n5-kagi",
  "vocab-n5-shinbun",
  "vocab-n5-densha",
  "vocab-n5-chikatetsu",
  "vocab-n5-jisho",
  "vocab-n5-shashin",
  "vocab-n5-ryouri",
  "vocab-n5-shukudai",
  "vocab-n5-gyuunyuu",
  "vocab-n5-koucha",
  "vocab-n5-byouin",
  "vocab-n5-byouki",
  "vocab-n5-ryokou",
];

const S0_U03_BONUS = [
  "vocab-n5-toshokan",
  "vocab-n5-shokudou",
  "vocab-n5-kyoushitsu",
];

const S0_U04_CORE = [
  "vocab-n5-koohii",
  "vocab-n5-konbini",
  "vocab-n5-pan",
  "vocab-n5-terebi",
  "vocab-n5-nooto",
  "vocab-n5-tesuto",
  "vocab-n5-basu",
  "vocab-n5-takushii",
  "vocab-n5-hoteru",
  "vocab-n5-resutoran",
  "vocab-n5-depaato",
  "vocab-n5-suupaa",
  "vocab-n5-kamera",
  "vocab-n5-pen",
  "vocab-n5-doa",
  "vocab-n5-banana",
  "vocab-n5-teeburu",
  "vocab-n5-beddo",
  "vocab-n5-raamen",
  "vocab-n5-juusu",
];

const S0_U04_BONUS = [
  "vocab-n5-puuru",
  "vocab-n5-boorupen",
  "vocab-n5-toire",
  "vocab-n5-erebeetaa",
  "vocab-n5-apaato",
  "vocab-n5-taoru",
  "vocab-n5-shatsu",
  "vocab-n5-supootsu",
];

export const N5_UNITS_S0: readonly LearningUnit[] = [
  {
    id: "n5-s0-u01-sounds-rhythm",
    slug: "sounds-rhythm",
    order: 1,
    level: "N5",
    stageId: "n5-s0",
    unitKind: "study",
    title: {
      id: "Ritme Bunyi, Vokal Panjang & Salam Hari Pertama",
      en: "Sound Rhythm, Long Vowels & Day-One Greetings",
    },
    summary: {
      id: "Kenali ketukan mora, vokal panjang, jeda konsonan kecil っ, serta salam wajib saat tiba di Jepang.",
      en: "Learn mora beats, long vowels, small っ pauses, and essential greetings for your first day in Japan.",
    },
    canDo: {
      id: "Setelah unit ini, kamu bisa membedakan bunyi panjang vs pendek, mendengar jeda sokuon っ, dan menyapa secara sopan di hari pertama.",
      en: "After this unit, you can distinguish long vs. short vowels, hear small っ pauses, and give polite day-one greetings.",
    },
    storyOpener: {
      id: "Hari pertama Raka tiba di asrama Tokyo, Siti langsung mengajak berjalan keliling lingkungan sekitar. Di jalan, Raka belajar mengapa memanjangkan satu ketukan 'a' bisa mengubah bibi (おばさん) menjadi nenek (おばあさん)—dan mengapa sapaan di kedai Miki selalu terdengar rapi.",
      en: "On Raka's first day at the Tokyo dorm, Siti takes him for a short walk around the neighborhood. Along the way, Raka learns why holding one 'a' beat turns 'aunt' (おばさん) into 'grandmother' (おばあさん)—and hears classic shop greetings at Miki's place.",
    },
    estimatedMinutes: 15,
    kanjiIds: [],
    vocabIds: [...S0_U01_CORE, ...S0_U01_BONUS],
    coreVocabIds: S0_U01_CORE,
    bonusVocabIds: S0_U01_BONUS,
    grammarIds: [],
    dokkaiIds: [],
    choukaiIds: ["choukai-n5-s0-u01-rhythm-greetings"],
    dialogues: [
      {
        id: "dlg-n5-s0-u01-01",
        register: "polite",
        title: {
          id: "Salam di Depan Kedai Miki",
          en: "Greetings Outside Miki's Shop",
        },
        context: {
          id: "Siti memperkenalkan Raka pada sapaan dasar pagi dan siang.",
          en: "Siti walks Raka through basic day-one greetings.",
        },
        turns: [
          {
            speaker: "Miki",
            segments: [{ surface: "いらっしゃいませ。", romaji: "irasshaimase." }],
            translation: { id: "Selamat datang!", en: "Welcome!" },
          },
          {
            speaker: "Raka",
            segments: [
              { surface: "こんにちは。", romaji: "konnichiwa." },
              { surface: "すみません、", romaji: "sumimasen," },
              { surface: "おみずを", romaji: "omizu o" },
              { surface: "おねがいします。", romaji: "onegaishimasu." },
            ],
            translation: {
              id: "Selamat siang. Permisi, minta air putih ya.",
              en: "Hello. Excuse me, water please.",
            },
          },
          {
            speaker: "Miki",
            segments: [
              { surface: "はい、", romaji: "hai," },
              { surface: "どうぞ。", romaji: "douzo." },
            ],
            translation: { id: "Ya, silakan.", en: "Yes, here you go." },
          },
          {
            speaker: "Raka",
            segments: [{ surface: "ありがとうございます。", romaji: "arigatou gozaimasu." }],
            translation: { id: "Terima kasih banyak.", en: "Thank you very much." },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Jebakan bunyi penutur Indonesia: di bahasa Indonesia, memanjangkan huruf ('nenek' vs 'neneeek') hanya memberi penekanan emosi. Di bahasa Jepang, panjang vokal (おばさん vs おばあさん) dan jeda っ (きって vs きっぷ) adalah pembeda arti kata!",
      en: "Indonesian-learner trap: stretching a vowel in Indonesian only adds emphasis, whereas in Japanese vowel length (おばさん vs おばあさん) and small っ (きって vs きっぷ) change the word's meaning.",
    },
    miniCheck: [...S0_U01_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s0-u02-hiragana-core",
    slug: "hiragana-core",
    order: 2,
    level: "N5",
    stageId: "n5-s0",
    unitKind: "study",
    title: {
      id: "Hiragana Dasar & Pasangan Bentuk Mirip",
      en: "Core Hiragana & Lookalike Pairs",
    },
    summary: {
      id: "Baca dan kenali kosakata harian berhuruf hiragana murni sekaligus membedakan pasangan mirip seperti ぬ/め, わ/れ/ね, さ/ち, dan は/ほ.",
      en: "Read everyday pure-hiragana words while keeping lookalikes like ぬ/め, わ/れ/ね, さ/ち, and は/ほ straight.",
    },
    canDo: {
      id: "Setelah unit ini, kamu bisa membaca kata hiragana dasar dan tidak tertukar pada pasangan huruf yang bentuknya mirip.",
      en: "After this unit, you can read core hiragana words and tell apart common lookalike characters.",
    },
    storyOpener: {
      id: "Sore hari turun hujan rintik di dekat kampus. Haruka menunjukkan daftar belanja singkat dan papan nama di taman—semuanya ditulis dalam hiragana agar mudah dibaca Raka tanpa menebak-nebak kanji dulu.",
      en: "Light rain falls near campus in the afternoon. Haruka shows Raka a short shopping list and park signs written in plain hiragana so he can read them confidently before tackling kanji.",
    },
    prerequisiteUnitIds: ["n5-s0-u01-sounds-rhythm"],
    estimatedMinutes: 20,
    kanjiIds: [],
    vocabIds: [...S0_U02_CORE],
    coreVocabIds: S0_U02_CORE,
    grammarIds: [],
    dokkaiIds: [],
    choukaiIds: ["choukai-n5-s0-u02-hiragana-words"],
    dialogues: [
      {
        id: "dlg-n5-s0-u02-01",
        register: "polite",
        title: {
          id: "Belanja Singkat Saat Hujan",
          en: "A Quick Rainy-Day Errand",
        },
        context: {
          id: "Haruka dan Raka membaca catatan barang yang akan dibeli.",
          en: "Haruka and Raka check a short list of everyday items.",
        },
        turns: [
          {
            speaker: "Haruka",
            segments: [
              { surface: "あめ", romaji: "ame" },
              { surface: "ですから、", romaji: "desu kara," },
              { surface: "かさ", romaji: "kasa" },
              { surface: "を", romaji: "o" },
              { surface: "もちます。", romaji: "mochimasu." },
            ],
            translation: {
              id: "Karena hujan, saya bawa payung.",
              en: "Since it's raining, I'll bring an umbrella.",
            },
          },
          {
            speaker: "Raka",
            segments: [
              { surface: "わたしは", romaji: "watashi wa" },
              { surface: "りんごと", romaji: "ringo to" },
              { surface: "おちゃ", romaji: "ocha" },
              { surface: "を", romaji: "o" },
              { surface: "かいます。", romaji: "kaimasu." },
            ],
            translation: {
              id: "Saya beli apel dan teh.",
              en: "I'll buy apples and tea.",
            },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Trik hafal pasangan mirip: ぬ (nu) punya 'ekor simpul' di kanan bawah seperti mi (nu-dle), sedangkan め (me) polos. Pada は (ha) vs ほ (ho), ほ memakai 'topi' tambahan di atas garis kanan. Catat juga: はな di sini berarti 'hidung' (鼻), sama bunyi dengan 'bunga' (花)!",
      en: "Quick mnemonic: ぬ (nu) has a loop like a noodle, while め (me) stays open. ほ (ho) wears an extra crossbar 'hat' over the right stroke compared to は (ha).",
    },
    miniCheck: [...S0_U02_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s0-u03-hiragana-combos",
    slug: "hiragana-combos",
    order: 3,
    level: "N5",
    stageId: "n5-s0",
    unitKind: "study",
    title: {
      id: "Dakuten, Handakuten, Yōon & Bacaan Partikel",
      en: "Dakuten, Handakuten, Yōon & Particle Readings",
    },
    summary: {
      id: "Kuasai bunyi getar (゛), bunyi 'p' (゜), kombinasi huruf kecil (きゃ/しゅ/ちょ), dan aturan baca partikel は (wa), へ (e), serta を (o).",
      en: "Master voiced (゛), p-sounds (゜), small-kana combos (きゃ/しゅ/ちょ), and the special particle readings は (wa), へ (e), and を (o).",
    },
    canDo: {
      id: "Setelah unit ini, kamu bisa membaca kata dakuten/handakuten/yōon dengan tepat dan melafalkan partikel は・へ・を sesuai aturan.",
      en: "After this unit, you can accurately read dakuten, handakuten, and yōon words, and pronounce は・へ・を correctly as particles.",
    },
    storyOpener: {
      id: "Kenji mengajak Raka naik kereta menuju perpustakaan kampus. Di sepanjang jalan, papan petunjuk penuh dengan kombinasi huruf seperti でんしゃ, ちかてつ, dan としょかん—plus satu kejutan kecil: mengapa 「としょかんへ」 dibaca 'e', bukan 'he'?",
      en: "Kenji takes Raka by train to the university library. Signs along the way are packed with combo sounds like でんしゃ, ちかてつ, and としょかん—plus a classic surprise: why is 「としょかんへ」 pronounced 'e' instead of 'he'?",
    },
    prerequisiteUnitIds: ["n5-s0-u02-hiragana-core"],
    estimatedMinutes: 20,
    kanjiIds: [],
    vocabIds: [...S0_U03_CORE, ...S0_U03_BONUS],
    coreVocabIds: S0_U03_CORE,
    bonusVocabIds: S0_U03_BONUS,
    grammarIds: [],
    dokkaiIds: [],
    choukaiIds: ["choukai-n5-s0-u03-combos-particles"],
    dialogues: [
      {
        id: "dlg-n5-s0-u03-01",
        register: "polite",
        title: {
          id: "Naik Kereta ke Perpustakaan",
          en: "Heading to the Library by Train",
        },
        context: {
          id: "Kenji mencontohkan bunyi gabungan dan partikel arah.",
          en: "Kenji models combo sounds and direction particles.",
        },
        turns: [
          {
            speaker: "Kenji",
            segments: [
              { surface: "わたしは", romaji: "watashi wa" },
              { surface: "でんしゃで", romaji: "densha de" },
              { surface: "としょかんへ", romaji: "toshokan e" },
              { surface: "いきます。", romaji: "ikimasu." },
            ],
            translation: {
              id: "Saya pergi ke perpustakaan naik kereta.",
              en: "I'm going to the library by train.",
            },
          },
          {
            speaker: "Raka",
            segments: [
              { surface: "かばんに", romaji: "kaban ni" },
              { surface: "じしょと", romaji: "jisho to" },
              { surface: "えんぴつを", romaji: "enpitsu o" },
              { surface: "いれました。", romaji: "iremashita." },
            ],
            translation: {
              id: "Saya memasukkan kamus dan pensil ke dalam tas.",
              en: "I put a dictionary and a pencil in my bag.",
            },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Ingat 3 partikel ajaib: hanya saat menjadi partikel tata bahasa, は dibaca 'wa', へ dibaca 'e', dan を dibaca 'o'. Di dalam kata biasa seperti はな (hidung) atau へや (kamar), bunyinya tetap 'ha' dan 'he'. Pastikan juga ukuran ゃ/ゅ/ょ selalu lebih kecil (びょういん ≠ びよういん)!",
      en: "Remember the 3 special particles: は = 'wa', へ = 'e', and を = 'o' only when acting as grammatical particles. Inside regular words like はな or へや they stay 'ha' and 'he'. Keep ゃ/ゅ/ょ small so びょういん (hospital) doesn't turn into びよういん (beauty salon)!",
    },
    miniCheck: [...S0_U03_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s0-u04-katakana-loanwords",
    slug: "katakana-loanwords",
    order: 4,
    level: "N5",
    stageId: "n5-s0",
    unitKind: "study",
    title: {
      id: "Katakana Lengkap & Kata Serapan",
      en: "Full Katakana & Everyday Loanwords",
    },
    summary: {
      id: "Baca papan menu, nama tempat, dan barang harian dalam katakana beserta tanda vokal panjang 「ー」 dan pasangan mirip シ/ツ.",
      en: "Read menus, places, and everyday loanwords in katakana including the long-vowel bar 「ー」 and lookalikes シ/ツ.",
    },
    canDo: {
      id: "Setelah unit ini, kamu bisa membaca kata serapan katakana di konbini, restoran, dan papan kota Jepang tanpa bingung.",
      en: "After this unit, you can read common katakana loanwords on convenience store shelves, menus, and city signs.",
    },
    storyOpener: {
      id: "Saat masuk ke konbini dan kedai Miki, hampir semua tulisan menu ditulis memakai katakana yang bersudut tajam: コーヒー, パン, ジュース, バナナ. Dengan satu trik mengenali arah goresan シ vs ツ, membaca katakana jadi jauh lebih cepat.",
      en: "Inside the convenience store and Miki's shop, almost every menu item is written in angular katakana: コーヒー, パン, ジュース, バナナ. With one stroke-direction trick for シ vs ツ, reading katakana becomes much faster.",
    },
    prerequisiteUnitIds: ["n5-s0-u03-hiragana-combos"],
    estimatedMinutes: 20,
    kanjiIds: [],
    vocabIds: [...S0_U04_CORE, ...S0_U04_BONUS],
    coreVocabIds: S0_U04_CORE,
    bonusVocabIds: S0_U04_BONUS,
    grammarIds: [],
    dokkaiIds: [],
    choukaiIds: ["choukai-n5-s0-u04-konbini-loanwords"],
    dialogues: [
      {
        id: "dlg-n5-s0-u04-01",
        register: "polite",
        title: {
          id: "Sarapan Cepat di Kedai Miki",
          en: "Quick Breakfast at Miki's Shop",
        },
        context: {
          id: "Raka memesan tiga menu katakana sehari-hari.",
          en: "Raka orders three everyday katakana items.",
        },
        turns: [
          {
            speaker: "Miki",
            segments: [{ surface: "いらっしゃいませ。", romaji: "irasshaimase." }],
            translation: { id: "Selamat datang!", en: "Welcome!" },
          },
          {
            speaker: "Raka",
            segments: [
              { surface: "コーヒーと", romaji: "koohii to" },
              { surface: "パンと", romaji: "pan to" },
              { surface: "バナナを", romaji: "banana o" },
              { surface: "ください。", romaji: "kudasai." },
            ],
            translation: {
              id: "Minta kopi, roti, dan pisang.",
              en: "Coffee, bread, and a banana, please.",
            },
          },
        ],
      },
    ],
    cultureNote: {
      id: "Tidak semua kata katakana berasal dari bahasa Inggris! Misalnya パン (roti) berasal dari bahasa Portugis 'pão'. Dan ingat tanda panjang 「ー」 selalu memanjangkan vokal sebelumnya (コーヒー = ko-o-hi-i), bukan jeda mati.",
      en: "Not every katakana loanword comes from English! パン (bread) comes from Portuguese 'pão', and the bar 「ー」 always stretches the previous vowel (コーヒー = ko-o-hi-i).",
    },
    miniCheck: [...S0_U04_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "n5-s0-r01-script-check",
    slug: "stage-0-review",
    order: 5,
    level: "N5",
    stageId: "n5-s0",
    unitKind: "review",
    title: {
      id: "Review Stage 0: Uji Baca Cepat & Pasangan Mirip",
      en: "Stage 0 Review: Quick Script & Lookalike Check",
    },
    summary: {
      id: "Pastikan kamu siap mematikan romaji sebelum masuk Stage 1 lewat peta ringkas bunyi/aksara, daftar pasangan kana mirip, dan 10 soal campuran.",
      en: "Make sure you're ready to turn romaji OFF before Stage 1 with a sound/script map, lookalike pairs, and 10 mixed questions.",
    },
    canDo: {
      id: "Setelah Review Unit ini, kamu siap membaca hiragana & katakana N5 tanpa mengandalkan romaji di Stage 1.",
      en: "After this Review Unit, you are ready to read N5 hiragana and katakana without relying on romaji in Stage 1.",
    },
    storyOpener: {
      id: "Sebelum memulai pelajaran tata bahasa pertama, Siti mengajak Raka tes baca cepat 5 menit. Bila sebagian besar sudah lancar, Raka siap melangkah ke Stage 1 dengan romaji default OFF!",
      en: "Before starting the first grammar lesson, Siti runs a quick 5-minute reading check with Raka. Once these feel comfortable, he is ready to enter Stage 1 with romaji turned OFF by default!",
    },
    prerequisiteUnitIds: ["n5-s0-u04-katakana-loanwords"],
    estimatedMinutes: 15,
    kanjiIds: [],
    vocabIds: [],
    grammarIds: [],
    dokkaiIds: [],
    choukaiIds: ["choukai-n5-s0-r01-script-check"],
    reviewSummary: {
      patternMap: [
        {
          id: "Mora & vokal panjang: setiap kana, tanda panjang 「ー」, dan sokuon 「っ」 bernilai tepat 1 ketukan.",
          en: "Mora & long vowels: each kana, bar 「ー」, and small 「っ」 counts as 1 full beat.",
        },
        {
          id: "Hiragana dasar (あ〜ん) → gunakan tanda ゛(dakuten), ゜(handakuten), dan ゃ/ゅ/ょ kecil (yōon).",
          en: "Core hiragana (あ–ん) → extend with ゛(dakuten), ゜(handakuten), and small ゃ/ゅ/ょ (yōon).",
        },
        {
          id: "Partikel bacaan khusus: は dibaca 'wa', へ dibaca 'e', を dibaca 'o' (hanya saat menjadi partikel).",
          en: "Special particle readings: は = 'wa', へ = 'e', を = 'o' (only as particles).",
        },
        {
          id: "Katakana & kata serapan: tanda 「ー」 memanjangkan vokal tepat di depannya.",
          en: "Katakana & loanwords: the bar 「ー」 lengthens the preceding vowel.",
        },
      ],
      confusedPairs: [
        {
          title: { id: "Vokal pendek vs panjang", en: "Short vs. long vowels" },
          items: [
            { id: "おばさん (bibi, 4 mora)", en: "おばさん (aunt, 4 morae)" },
            { id: "おばあさん (nenek, 5 mora)", en: "おばあさん (grandmother, 5 morae)" },
          ],
          tip: {
            id: "Tahan vokal satu ketukan penuh; jangan potong menjadi bunyi pendek.",
            en: "Hold the extra vowel for a full beat.",
          },
        },
        {
          title: { id: "Sokuon っ kembar", en: "Small っ double consonant" },
          items: [
            { id: "きっぷ (tiket kereta/bus)", en: "きっぷ (transit ticket)" },
            { id: "きって (prangko)", en: "きって (postage stamp)" },
          ],
          tip: {
            id: "Beri jeda diam singkat sebelum melepaskan konsonan p atau t.",
            en: "Pause briefly before releasing p or t.",
          },
        },
        {
          title: { id: "Hiragana mirip", en: "Lookalike hiragana" },
          items: [
            { id: "ぬ (ada simpul) vs め (polos)", en: "ぬ (loop) vs め (open)" },
            { id: "は (1 palang) vs ほ (2 palang)", en: "は (1 bar) vs ほ (2 bars)" },
          ],
          tip: {
            id: "Periksa ekor kanan bawah (ぬ/め/ね/れ/わ) dan garis atas (は/ほ).",
            en: "Check the bottom-right loop (ぬ/め/ね/れ/わ) and top bar (は/ほ).",
          },
        },
        {
          title: { id: "Katakana mirip", en: "Lookalike katakana" },
          items: [
            { id: "シ (naik dari kiri bawah)", en: "シ (sweeps up from bottom left)" },
            { id: "ツ (turun dari atas)", en: "ツ (strokes down from top)" },
          ],
          tip: {
            id: "Arah tarikan kuas membedakan pasangan シ/ツ dan ソ/ン.",
            en: "Stroke direction separates シ/ツ and ソ/ン.",
          },
        },
      ],
    },
    miniCheck: [...S0_R01_MINI_CHECK],
    tier: "free",
    sourceType: "original",
  },
];
