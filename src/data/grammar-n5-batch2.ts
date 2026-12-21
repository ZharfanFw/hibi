import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

interface RawGrammarItem {
  slug: string;
  pattern: string;
  title: { id: string; en: string };
  explanation: { id: string; en: string };
  notes?: { id: string; en: string };
  exampleSegments: readonly TokenSegment[];
  exampleTranslation: { id: string; en: string };
}

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

const BATCH2_GRAMMAR_RAW: readonly RawGrammarItem[] = [
  // Unit 4: Angka, Waktu & Kalender (6)
  {
    slug: "ni-time",
    pattern: "Waktu + に",
    title: { id: "Menyatakan titik waktu spesifik", en: "Specific point in time with に" },
    explanation: {
      id: "Partikel に digunakan setelah waktu spesifik seperti jam, hari, tanggal, atau bulan untuk menandai kapan suatu aksi terjadi.",
      en: "Use に after specific time expressions (clock time, days, dates, months) to mark when an action occurs.",
    },
    exampleSegments: [s("毎日", "mainichi", "まいにち"), s("七時", "shichiji", "しちじ"), s("に", "ni"), s("起きます。", "okimasu.", "おきます")],
    exampleTranslation: { id: "Setiap hari saya bangun pukul tujuh.", en: "I wake up at seven every day." },
  },
  {
    slug: "kara-made",
    pattern: "A から B まで",
    title: { id: "Rentang waktu atau tempat (dari ... sampai ...)", en: "From A to B (time or place range)" },
    explanation: {
      id: "から menandai titik awal dan まで menandai titik akhir, baik untuk waktu maupun tempat.",
      en: "から marks the starting point and まで marks the endpoint for either time or place.",
    },
    exampleSegments: [s("九時", "kuji", "くじ"), s("から", "kara"), s("五時", "goji", "ごじ"), s("まで", "made"), s("働きます。", "hatarakimasu.", "はたらきます")],
    exampleTranslation: { id: "Saya bekerja dari pukul 9 sampai pukul 5.", en: "I work from 9 to 5." },
  },
  {
    slug: "gurai-goro",
    pattern: "Jumlah + ぐらい / Waktu + ごろ",
    title: { id: "Perkiraan durasi/jumlah dan waktu", en: "Approximate duration/amount and time" },
    explanation: {
      id: "ぐらい menyatakan perkiraan jumlah atau durasi, sedangkan ごろ digunakan untuk perkiraan titik waktu.",
      en: "ぐらい approximates quantity or duration, while ごろ approximates a point in time.",
    },
    exampleSegments: [s("八時", "hachiji", "はちじ"), s("ごろ", "goro"), s("家", "ie", "いえ"), s("を", "o"), s("出ます。", "demasu.", "でます")],
    exampleTranslation: { id: "Saya keluar rumah sekitar pukul delapan.", en: "I leave home around eight o'clock." },
  },
  {
    slug: "nanji-nannichi",
    pattern: "何時 / 何日 / 何月",
    title: { id: "Menanyakan jam, tanggal, dan bulan", en: "Asking time, date, and month" },
    explanation: {
      id: "Tambahkan 何 (なん) di depan kata bantu waktu untuk menanyakan jam (何時), hari/tanggal (何日), atau bulan (何月).",
      en: "Prefix time units with 何 (nan) to ask what time (何時), date (何日), or month (何月).",
    },
    exampleSegments: [s("今", "ima", "いま"), s("何時", "nanji", "なんじ"), s("ですか。", "desu ka.")],
    exampleTranslation: { id: "Sekarang pukul berapa?", en: "What time is it now?" },
  },
  {
    slug: "counter-basic",
    pattern: "Kata benda + Jumlah + Partikel",
    title: { id: "Meletakkan kata bilangan setelah partikel", en: "Placing counters in a sentence" },
    explanation: {
      id: "Dalam kalimat bahasa Jepang, jumlah barang biasanya diletakkan tepat sebelum kata kerja tanpa partikel penghubung.",
      en: "In Japanese, counters typically appear directly before the verb without an extra particle.",
    },
    exampleSegments: [s("りんご", "ringo"), s("を", "o"), s("二つ", "futatsu", "ふたつ"), s("買いました。", "kaimashita.", "かいました")],
    exampleTranslation: { id: "Saya membeli dua buah apel.", en: "I bought two apples." },
  },
  {
    slug: "masu-past",
    pattern: "〜ました / 〜ませんでした",
    title: { id: "Bentuk lampau sopan kata kerja", en: "Polite past tense of verbs" },
    explanation: {
      id: "Ubah 〜ます menjadi 〜ました untuk bentuk lampau positif dan 〜ませんでした untuk bentuk lampau negatif.",
      en: "Change 〜ます to 〜ました for affirmative past and 〜ませんでした for negative past.",
    },
    exampleSegments: [s("昨日", "kinou", "きのう"), s("は", "wa"), s("勉強しませんでした。", "benkyou shimasen deshita.", "べんきょうしませんでした")],
    exampleTranslation: { id: "Kemarin saya tidak belajar.", en: "I did not study yesterday." },
  },

  // Unit 5: Arah, Posisi & Tempat (6)
  {
    slug: "ga-arimasu-imasu",
    pattern: "Tempat に Benda が あります / います",
    title: { id: "Menyatakan keberadaan benda dan makhluk hidup", en: "Existence with あります and います" },
    explanation: {
      id: "あります dipakai untuk benda mati atau tumbuhan, sedangkan います dipakai untuk manusia dan hewan.",
      en: "Use あります for inanimate objects/plants and います for people and animals.",
    },
    exampleSegments: [s("部屋", "heya", "へや"), s("に", "ni"), s("机", "tsukue", "つくえ"), s("が", "ga"), s("あります。", "arimasu.")],
    exampleTranslation: { id: "Di kamar ada meja belajar.", en: "There is a desk in the room." },
  },
  {
    slug: "position-no",
    pattern: "A の 上 / 下 / 中 / 前 / 後ろ に",
    title: { id: "Menjelaskan posisi relatif suatu benda", en: "Describing relative positions" },
    explanation: {
      id: "Gabungkan kata benda acuan dengan の lalu kata posisi (上, 下, 中, 外, 前, 後ろ, 隣, 間) diikuti に.",
      en: "Combine a reference noun with の and a location word (上, 下, 中, etc.) followed by に.",
    },
    exampleSegments: [s("本", "hon", "ほん"), s("は", "wa"), s("テーブル", "teeburu"), s("の", "no"), s("上", "ue", "うえ"), s("に", "ni"), s("あります。", "arimasu.")],
    exampleTranslation: { id: "Buku ada di atas meja.", en: "The book is on the table." },
  },
  {
    slug: "wa-doko-desu-ka",
    pattern: "Benda/Tempat は どこですか",
    title: { id: "Menanyakan lokasi", en: "Asking where something is" },
    explanation: {
      id: "Gunakan どこ (atau どちら untuk bentuk lebih sopan) untuk menanyakan lokasi suatu tempat atau barang.",
      en: "Use どこ (or polite どちら) to ask the location of a place or item.",
    },
    exampleSegments: [s("トイレ", "toire"), s("は", "wa"), s("どこ", "doko"), s("ですか。", "desu ka.")],
    exampleTranslation: { id: "Di mana toiletnya?", en: "Where is the restroom?" },
  },
  {
    slug: "koko-soko-asoko",
    pattern: "ここ / そこ / あそこ",
    title: { id: "Kata tunjuk lokasi", en: "Demonstrative location words" },
    explanation: {
      id: "ここ menunjuk lokasi dekat pembicara, そこ dekat lawan bicara, dan あそこ jauh dari keduanya.",
      en: "ここ is near the speaker, そこ near the listener, and あそこ far from both.",
    },
    exampleSegments: [s("ここ", "koko"), s("は", "wa"), s("図書館", "toshokan", "としょかん"), s("です。", "desu.")],
    exampleTranslation: { id: "Di sini adalah perpustakaan.", en: "This place is the library." },
  },
  {
    slug: "no-naka-de",
    pattern: "A の 中で B が 一番",
    title: { id: "Menyatakan yang paling (superlatif)", en: "Superlative with の中で一番" },
    explanation: {
      id: "Gunakan 〜の中で一番〜 untuk menyatakan pilihan paling unggul di dalam suatu kelompok.",
      en: "Use 〜の中で一番〜 to express the superlative within a group or category.",
    },
    exampleSegments: [s("日本", "nihon", "にほん"), s("で", "de"), s("東京", "toukyou", "とうきょう"), s("が", "ga"), s("一番", "ichiban", "いちばん"), s("大きい", "ookii", "おおきい"), s("です。", "desu.")],
    exampleTranslation: { id: "Di Jepang, Tokyo adalah yang paling besar.", en: "In Japan, Tokyo is the biggest." },
  },
  {
    slug: "te-kudasai-direction",
    pattern: "Tempat を まっすぐ 行ってください",
    title: { id: "Memberi arahan jalan sopan", en: "Giving polite directions" },
    explanation: {
      id: "Partikel を dipakai bersama kata kerja gerak melintasi ruang seperti まっすぐ行く, 曲がる, dan 渡る.",
      en: "The particle を marks the path traveled with motion verbs like go straight, turn, or cross.",
    },
    exampleSegments: [s("この", "kono"), s("道", "michi", "みち"), s("を", "o"), s("まっすぐ", "massugu"), s("行ってください。", "itte kudasai.", "いってください")],
    exampleTranslation: { id: "Silakan jalan lurus di jalan ini.", en: "Please go straight along this road." },
  },

  // Unit 6: Keluarga, Tubuh & Orang (6)
  {
    slug: "wa-ga-desu",
    pattern: "Topik は Bagian が Kata sifat",
    title: { id: "Mendeskripsikan ciri bagian tubuh", en: "Describing attributes with は ... が" },
    explanation: {
      id: "Pola X は Y が [kata sifat] digunakan untuk menerangkan ciri khusus bagian dari topik X.",
      en: "The X は Y が [adjective] pattern describes a specific part or feature of topic X.",
    },
    exampleSegments: [s("母", "haha", "はは"), s("は", "wa"), s("目", "me", "め"), s("が", "ga"), s("大きい", "ookii", "おおきい"), s("です。", "desu.")],
    exampleTranslation: { id: "Mata ibu saya besar.", en: "My mother has big eyes." },
  },
  {
    slug: "mo-particle",
    pattern: "A も B です",
    title: { id: "Partikel も (juga)", en: "Inclusive particle も (also/too)" },
    explanation: {
      id: "も menggantikan は atau が ketika ingin menyatakan kesamaan informasi ('juga').",
      en: "も replaces は or が to indicate similarity ('also' or 'too').",
    },
    exampleSegments: [s("兄", "ani", "あに"), s("も", "mo"), s("学生", "gakusei", "がくせい"), s("です。", "desu.")],
    exampleTranslation: { id: "Kakak laki-laki saya juga pelajar.", en: "My older brother is also a student." },
  },
  {
    slug: "dare-donata",
    pattern: "誰 / どなた",
    title: { id: "Menanyakan orang secara biasa dan sopan", en: "Asking who (plain vs polite)" },
    explanation: {
      id: "誰 (だれ) dipakai dalam percakapan biasa, sedangkan どなた adalah bentuk sopan untuk menanyakan 'siapa'.",
      en: "誰 (dare) is standard, while どなた (donata) is the polite way to ask 'who'.",
    },
    exampleSegments: [s("あの方", "ano kata", "あのかた"), s("は", "wa"), s("どなた", "donata"), s("ですか。", "desu ka.")],
    exampleTranslation: { id: "Orang di sana itu siapa?", en: "Who is that person over there?" },
  },
  {
    slug: "te-imasu-state",
    pattern: "Kata kerja ています (keadaan)",
    title: { id: "Menyatakan status atau profesi/pakaian", en: "Resulting state with 〜ています" },
    explanation: {
      id: "Selain aksi yang sedang berlangsung, 〜ています menyatakan keadaan yang masih bertahan seperti 結婚しています atau 住んでいます.",
      en: "Besides ongoing actions, 〜ています expresses continuing states like being married or living somewhere.",
    },
    exampleSegments: [s("姉", "ane", "あね"), s("は", "wa"), s("大阪", "oosaka", "おおさか"), s("に", "ni"), s("住んでいます。", "sunde imasu.", "すんでいます")],
    exampleTranslation: { id: "Kakak perempuan saya tinggal di Osaka.", en: "My older sister lives in Osaka." },
  },
  {
    slug: "ya-nado",
    pattern: "A や B など",
    title: { id: "Menyebutkan contoh daftar tidak lengkap", en: "Listing non-exhaustive examples with や ... など" },
    explanation: {
      id: "Berbeda dari と yang menyebut seluruh daftar, や dipakai untuk memberi beberapa contoh ('seperti A, B, dan lain-lain').",
      en: "Unlike と (exhaustive), や lists representative examples ('things like A and B').",
    },
    exampleSegments: [s("シャツ", "shatsu"), s("や", "ya"), s("靴", "kutsu", "くつ"), s("など", "nado"), s("を", "o"), s("買いました。", "kaimashita.", "かいました")],
    exampleTranslation: { id: "Saya membeli kemeja, sepatu, dan lain-lain.", en: "I bought shirts, shoes, and so on." },
  },
  {
    slug: "ga-itai",
    pattern: "Bagian tubuh が 痛いです",
    title: { id: "Menyatakan bagian tubuh yang sakit", en: "Expressing bodily pain" },
    explanation: {
      id: "Sebutkan bagian tubuh diikuti partikel が dan 痛い (いたい) untuk menyatakan rasa sakit.",
      en: "State the body part followed by が and 痛い (itai) to express pain.",
    },
    exampleSegments: [s("頭", "atama", "あたま"), s("が", "ga"), s("痛い", "itai", "いたい"), s("です。", "desu.")],
    exampleTranslation: { id: "Kepala saya sakit.", en: "My head hurts." },
  },

  // Unit 7: Alam, Cuaca & Musim (6)
  {
    slug: "deshita-jyanakatta",
    pattern: "Kata benda / な-adj でした・じゃありませんでした",
    title: { id: "Bentuk lampau sopan kata benda dan kata sifat-な", en: "Past tense of nouns and na-adjectives" },
    explanation: {
      id: "Ubah です menjadi でした untuk lampau positif, dan じゃありませんでした untuk lampau negatif.",
      en: "Change です to でした for affirmative past, and じゃありませんでした for negative past.",
    },
    exampleSegments: [s("昨日", "kinou", "きのう"), s("は", "wa"), s("雨", "ame", "あめ"), s("でした。", "deshita.")],
    exampleTranslation: { id: "Kemarin turun hujan.", en: "Yesterday was rainy." },
  },
  {
    slug: "i-adj-past",
    pattern: "い-adj 〜かったです / 〜くなかったです",
    title: { id: "Bentuk lampau kata sifat-い", en: "Past tense of i-adjectives" },
    explanation: {
      id: "Buang huruf い terakhir, lalu tambahkan かったです (positif) atau くなかったです (negatif).",
      en: "Drop the final い and add かったです (affirmative) or くなかったです (negative).",
    },
    exampleSegments: [s("冬", "fuyu", "ふゆ"), s("は", "wa"), s("とても", "totemo"), s("寒かったです。", "samukatta desu.", "さむかったです")],
    exampleTranslation: { id: "Musim dingin sangat dingin.", en: "Winter was very cold." },
  },
  {
    slug: "naru-change",
    pattern: "い-adj く / な-adj に / Noun に なります",
    title: { id: "Menyatakan perubahan keadaan (menjadi)", en: "Becoming / change of state with なります" },
    explanation: {
      id: "Gunakan く untuk kata sifat-い dan に untuk kata sifat-な atau kata benda sebelum なります.",
      en: "Use く with i-adjectives and に with na-adjectives or nouns before なります.",
    },
    exampleSegments: [s("春", "haru", "はる"), s("は", "wa"), s("暖かく", "atatakaku", "あたたかく"), s("なります。", "narimasu.")],
    exampleTranslation: { id: "Pada musim semi cuaca menjadi hangat.", en: "It becomes warm in spring." },
  },
  {
    slug: "yori-houga",
    pattern: "A より B のほうが Kata sifat",
    title: { id: "Membandingkan dua hal", en: "Comparing two things with より ... のほうが" },
    explanation: {
      id: "Pola A より B のほうが menyatakan bahwa B lebih (kata sifat) dibandingkan A.",
      en: "A より B のほうが means B is more [adjective] than A.",
    },
    exampleSegments: [s("夏", "natsu", "なつ"), s("より", "yori"), s("秋", "aki", "あき"), s("のほうが", "no hou ga"), s("涼しい", "suzushii", "すずしい"), s("です。", "desu.")],
    exampleTranslation: { id: "Musim gugur lebih sejuk daripada musim panas.", en: "Autumn is cooler than summer." },
  },
  {
    slug: "kara-reason",
    pattern: "Alasan から、Hasil",
    title: { id: "Menyatakan sebab/alasan (karena)", en: "Giving reasons with から" },
    explanation: {
      id: "Tambahkan から di akhir klausa sebab untuk menjelaskan alasan klausa berikutnya.",
      en: "Attach から to the end of a clause to explain the reason for the following statement.",
    },
    exampleSegments: [s("雨", "ame", "あめ"), s("ですから、", "desu kara,"), s("傘", "kasa", "かさ"), s("を", "o"), s("持ちます。", "mochimasu.", "もちます")],
    exampleTranslation: { id: "Karena hujan, saya membawa payung.", en: "Because it is raining, I am taking an umbrella." },
  },
  {
    slug: "ga-furu",
    pattern: "雨 / 雪 が 降ります",
    title: { id: "Ungkapan cuaca turun hujan/salju", en: "Weather expressions with 降ります" },
    explanation: {
      id: "Subjek fenomena alam seperti 雨 (hujan) dan 雪 (salju) ditandai dengan partikel が diikuti 降ります.",
      en: "Natural phenomena like 雨 (rain) and 雪 (snow) take が with the verb 降ります.",
    },
    exampleSegments: [s("今日", "kyou", "きょう"), s("は", "wa"), s("雪", "yuki", "ゆき"), s("が", "ga"), s("降っています。", "futte imasu.", "ふっています")],
    exampleTranslation: { id: "Hari ini salju sedang turun.", en: "It is snowing today." },
  },

  // Unit 8: Transportasi & Kota (6)
  {
    slug: "de-transport",
    pattern: "Kendaraan で 行きます / 来ます",
    title: { id: "Alat transportasi dengan partikel で", en: "Means of transport with で" },
    explanation: {
      id: "Gunakan で setelah nama kendaraan. Khusus berjalan kaki digunakan 歩いて tanpa で.",
      en: "Use で after the vehicle. For walking, use 歩いて without で.",
    },
    exampleSegments: [s("電車", "densha", "でんしゃ"), s("で", "de"), s("駅", "eki", "えき"), s("へ", "e"), s("行きます。", "ikimasu.", "いきます")],
    exampleTranslation: { id: "Saya pergi ke stasiun naik kereta.", en: "I go to the station by train." },
  },
  {
    slug: "ni-noru-wo-oriru",
    pattern: "Kendaraan に 乗る / を 降りる",
    title: { id: "Naik dan turun kendaraan", en: "Boarding (に 乗る) and exiting (を 降りる)" },
    explanation: {
      id: "乗ります berpasangan dengan partikel に (tujuan naik), sedangkan 降ります berpasangan dengan を (meninggalkan).",
      en: "乗る pairs with に (get on), while 降りる pairs with を (get off).",
    },
    exampleSegments: [s("バス", "basu"), s("に", "ni"), s("乗って、", "notte,", "のって"), s("公園", "kouen", "こうえん"), s("で", "de"), s("降ります。", "orimasu.", "おります")],
    exampleTranslation: { id: "Naik bus, lalu turun di taman.", en: "Get on the bus and get off at the park." },
  },
  {
    slug: "he-direction",
    pattern: "Tempat へ 行きます",
    title: { id: "Partikel へ untuk arah tujuan", en: "Direction particle へ" },
    explanation: {
      id: "Partikel へ (dibaca 'e') menekankan arah pergerakan menuju suatu tempat.",
      en: "The particle へ (pronounced 'e') emphasizes the direction toward a destination.",
    },
    exampleSegments: [s("京都", "kyouto", "きょうと"), s("へ", "e"), s("旅行", "ryokou", "りょこう"), s("に", "ni"), s("行きます。", "ikimasu.", "いきます")],
    exampleTranslation: { id: "Saya pergi berwisata ke Kyoto.", en: "I am going to Kyoto for a trip." },
  },
  {
    slug: "ni-purpose",
    pattern: "V-stem / Noun に 行きます",
    title: { id: "Menyatakan tujuan pergi", en: "Purpose of going with に" },
    explanation: {
      id: "Bentuk stem kata kerja (tanpa ます) atau kata benda kegiatan diikuti に 行きます berarti 'pergi untuk ...'.",
      en: "Attach に 行きます to a verb stem or activity noun to mean 'go in order to ...'.",
    },
    exampleSegments: [s("デパート", "depaato"), s("へ", "e"), s("買い物", "kaimono", "かいもの"), s("に", "ni"), s("行きます。", "ikimasu.", "いきます")],
    exampleTranslation: { id: "Saya pergi ke mal untuk berbelanja.", en: "I am going to the department store to shop." },
  },
  {
    slug: "te-form-sequence",
    pattern: "V1-て、V2-て、V3",
    title: { id: "Merangkai urutan tindakan dengan bentuk 〜て", en: "Connecting sequential actions with te-form" },
    explanation: {
      id: "Bentuk 〜て dipakai untuk menyambungkan dua atau lebih aksi berurutan; kala kalimat ditentukan oleh kata kerja terakhir.",
      en: "Use the te-form to link sequential actions; the final verb sets the tense.",
    },
    exampleSegments: [s("駅", "eki", "えき"), s("で", "de"), s("切符", "kippu", "きっぷ"), s("を", "o"), s("買って、", "katte,", "かって"), s("乗ります。", "norimasu.", "のります")],
    exampleTranslation: { id: "Membeli tiket di stasiun, lalu naik kereta.", en: "I buy a ticket at the station and board." },
  },
  {
    slug: "dono-kurai",
    pattern: "どのくらい かかりますか",
    title: { id: "Menanyakan lama perjalanan atau biaya", en: "Asking how long/much it takes" },
    explanation: {
      id: "Gunakan どのくらい かかりますか untuk menanyakan estimasi waktu tempuh maupun biaya yang diperlukan.",
      en: "Use どのくらい かかりますか to ask how much time or money something takes.",
    },
    exampleSegments: [s("駅", "eki", "えき"), s("まで", "made"), s("どのくらい", "dono kurai"), s("かかりますか。", "kakarimasu ka.")],
    exampleTranslation: { id: "Berapa lama waktu yang dibutuhkan sampai stasiun?", en: "How long does it take to get to the station?" },
  },

  // Unit 9: Belanja, Harga & Restoran (6)
  {
    slug: "wo-kudasai",
    pattern: "Kata benda を ください",
    title: { id: "Meminta atau memesan sesuatu secara sopan", en: "Requesting or ordering items with をください" },
    explanation: {
      id: "Pola paling praktis saat berbelanja atau memesan makanan di restoran di Jepang.",
      en: "The essential phrase for shopping or ordering food at a restaurant.",
    },
    exampleSegments: [s("お茶", "ocha", "おちゃ"), s("を", "o"), s("一つ", "hitotsu", "ひとつ"), s("ください。", "kudasai.")],
    exampleTranslation: { id: "Tolong satu teh hijau.", en: "One green tea, please." },
  },
  {
    slug: "ikura-desu-ka",
    pattern: "Kore/Sore は いくらですか",
    title: { id: "Menanyakan harga barang", en: "Asking the price with いくら" },
    explanation: {
      id: "Gunakan いくらですか untuk menanyakan harga, lalu jawab dengan angka diikuti 円 (えん).",
      en: "Use いくらですか to ask the price; answer with a number plus 円 (yen).",
    },
    exampleSegments: [s("この", "kono"), s("パン", "pan"), s("は", "wa"), s("いくら", "ikura"), s("ですか。", "desu ka.")],
    exampleTranslation: { id: "Roti ini harganya berapa?", en: "How much is this bread?" },
  },
  {
    slug: "tai-form",
    pattern: "V-stem + たいです",
    title: { id: "Menyatakan keinginan pribadi (ingin)", en: "Expressing desire with 〜たい" },
    explanation: {
      id: "Ganti 〜ます menjadi 〜たいです untuk menyatakan keinginan pembicara melakukan sesuatu.",
      en: "Replace 〜ます with 〜たいです to express what you want to do.",
    },
    exampleSegments: [s("ラーメン", "raamen"), s("が", "ga"), s("食べたい", "tabetai", "たべたい"), s("です。", "desu.")],
    exampleTranslation: { id: "Saya ingin makan ramen.", en: "I want to eat ramen." },
  },
  {
    slug: "hoshii",
    pattern: "Kata benda が 欲しいです",
    title: { id: "Menyatakan keinginan terhadap suatu benda", en: "Wanting an object with が欲しい" },
    explanation: {
      id: "欲しい (ほしい) dipakai untuk benda (bukan kata kerja) dan berpasangan dengan partikel が.",
      en: "欲しい (hoshii) expresses wanting a noun and takes the particle が.",
    },
    exampleSegments: [s("新しい", "atarashii", "あたらしい"), s("財布", "saifu", "さいふ"), s("が", "ga"), s("欲しい", "hoshii", "ほしい"), s("です。", "desu.")],
    exampleTranslation: { id: "Saya ingin dompet baru.", en: "I want a new wallet." },
  },
  {
    slug: "masen-ka",
    pattern: "V-ませんか",
    title: { id: "Mengajak secara sopan (bagaimana kalau ...?)", en: "Polite invitations with 〜ませんか" },
    explanation: {
      id: "〜ませんか lebih halus daripada 〜ましょう karena memberi ruang bagi lawan bicara untuk menolak.",
      en: "〜ませんか is a softer invitation than 〜ましょう because it leaves room to decline.",
    },
    exampleSegments: [s("一緒に", "issho ni", "いっしょに"), s("昼ご飯", "hirugohan", "ひるごはん"), s("を", "o"), s("食べませんか。", "tabemasen ka.", "たべませんか")],
    exampleTranslation: { id: "Bagaimana kalau makan siang bersama?", en: "Won't you eat lunch together?" },
  },
  {
    slug: "demo-iidesuka",
    pattern: "Noun でも いいですか",
    title: { id: "Menanyakan apakah opsi alternatif boleh", en: "Asking if an option is okay with でもいいですか" },
    explanation: {
      id: "Berguna saat ingin bertanya apakah boleh membayar dengan kartu atau uang tunai.",
      en: "Useful for asking if paying by card or cash is acceptable.",
    },
    exampleSegments: [s("カード", "kaado"), s("でも", "demo"), s("いい", "ii"), s("ですか。", "desu ka.")],
    exampleTranslation: { id: "Apakah boleh pakai kartu?", en: "Is paying by card okay?" },
  },

  // Unit 10: Aktivitas Harian & Pekerjaan (6)
  {
    slug: "te-imasu-progressive",
    pattern: "V-ています (sedang berlangsung)",
    title: { id: "Menyatakan aksi yang sedang dilakukan", en: "Ongoing actions with 〜ています" },
    explanation: {
      id: "Gabungkan bentuk 〜て kata kerja dengan います untuk menyatakan aktivitas yang sedang terjadi sekarang.",
      en: "Combine the verb te-form with います to express an action in progress right now.",
    },
    exampleSegments: [s("今", "ima", "いま"), s("、", ","), s("新聞", "shinbun", "しんぶん"), s("を", "o"), s("読んでいます。", "yonde imasu.", "よんでいます")],
    exampleTranslation: { id: "Sekarang saya sedang membaca koran.", en: "I am reading the newspaper right now." },
  },
  {
    slug: "te-mo-ii",
    pattern: "V-ても いいです",
    title: { id: "Meminta dan memberi izin (boleh)", en: "Asking and granting permission with 〜てもいい" },
    explanation: {
      id: "Gunakan 〜てもいいですか untuk meminta izin melakukan sesuatu dengan sopan.",
      en: "Use 〜てもいいですか to politely ask permission to do something.",
    },
    exampleSegments: [s("ここ", "koko"), s("に", "ni"), s("座っても", "suwatte mo", "すわっても"), s("いいですか。", "ii desu ka.")],
    exampleTranslation: { id: "Bolehkah saya duduk di sini?", en: "May I sit here?" },
  },
  {
    slug: "te-wa-ikemasen",
    pattern: "V-ては いけません",
    title: { id: "Menyatakan larangan (tidak boleh)", en: "Prohibition with 〜てはいけません" },
    explanation: {
      id: "Pola ini digunakan untuk aturan atau larangan resmi maupun sopan.",
      en: "Used to express rules or polite prohibitions.",
    },
    exampleSegments: [s("ここ", "koko"), s("で", "de"), s("写真", "shashin", "しゃしん"), s("を", "o"), s("撮っては", "totte wa", "とっては"), s("いけません。", "ikemasen.")],
    exampleTranslation: { id: "Tidak boleh mengambil foto di sini.", en: "You must not take photos here." },
  },
  {
    slug: "mae-ni",
    pattern: "V-kamus / Noun の 前に",
    title: { id: "Menyatakan 'sebelum melakukan'", en: "Before doing something with 前に" },
    explanation: {
      id: "Gunakan kata kerja bentuk kamus (tidak berubah lampau) diikuti 前に untuk menyatakan aksi sebelumnya.",
      en: "Use the dictionary-form verb followed by 前に to express doing something beforehand.",
    },
    exampleSegments: [s("寝る", "neru", "ねる"), s("前に、", "mae ni,", "まえに"), s("歯", "ha", "は"), s("を", "o"), s("磨きます。", "migakimasu.", "みがきます")],
    exampleTranslation: { id: "Sebelum tidur, saya menggosok gigi.", en: "Before sleeping, I brush my teeth." },
  },
  {
    slug: "ato-de",
    pattern: "V-た / Noun の 後で",
    title: { id: "Menyatakan 'setelah melakukan'", en: "After doing something with 後で" },
    explanation: {
      id: "Pasangkan bentuk 〜た kata kerja dengan 後で untuk menyatakan urutan waktu sesudahnya.",
      en: "Pair the ta-form verb with 後で to express what happens afterward.",
    },
    exampleSegments: [s("仕事", "shigoto", "しごと"), s("の", "no"), s("後で", "ato de", "あとで"), s("映画", "eiga", "えいが"), s("を", "o"), s("見ます。", "mimasu.", "みます")],
    exampleTranslation: { id: "Setelah bekerja, saya menonton film.", en: "After work, I will watch a movie." },
  },
  {
    slug: "amari-zenzen-neg",
    pattern: "あまり / 全然 + Negatif",
    title: { id: "Kata keterangan frekuensi negatif", en: "Negative frequency adverbs" },
    explanation: {
      id: "あまり ('tidak begitu') dan 全然 ('sama sekali tidak') wajib diikuti predikat bentuk negatif.",
      en: "あまり ('not very') and 全然 ('not at all') must be paired with a negative verb or adjective.",
    },
    exampleSegments: [s("テレビ", "terebi"), s("を", "o"), s("あまり", "amari"), s("見ません。", "mimasen.", "みません")],
    exampleTranslation: { id: "Saya tidak begitu sering menonton TV.", en: "I don't watch TV very often." },
  },

  // Unit 11: Belajar & Komunikasi (6)
  {
    slug: "to-omoimasu",
    pattern: "Kalimat biasa + と 思います",
    title: { id: "Menyatakan pendapat (saya pikir ...)", en: "Giving opinions with 〜と思います" },
    explanation: {
      id: "Ubah klausa sebelum と menjadi bentuk biasa (plain form) untuk menyampaikan pendapat pribadi.",
      en: "Put the preceding clause in plain form before と 思います to share your opinion.",
    },
    exampleSegments: [s("漢字", "kanji", "かんじ"), s("は", "wa"), s("面白い", "omoshiroi", "おもしろい"), s("と", "to"), s("思います。", "omoimasu.", "おもいます")],
    exampleTranslation: { id: "Menurut saya, kanji itu menarik.", en: "I think kanji is interesting." },
  },
  {
    slug: "to-iimasu",
    pattern: "Kalimat / Kata + と 言います",
    title: { id: "Mengutip ucapan atau sebutan", en: "Quoting speech with 〜と言います" },
    explanation: {
      id: "Partikel と menandai kutipan langsung maupun tidak langsung sebelum kata kerja 言います.",
      en: "The particle と marks a direct or indirect quote before 言います.",
    },
    exampleSegments: [s("日本語", "nihongo", "にほんご"), s("で", "de"), s("「おはよう」", "ohayou"), s("と", "to"), s("言います。", "iimasu.", "いいます")],
    exampleTranslation: { id: "Dalam bahasa Jepang disebut 'ohayou'.", en: "In Japanese it is called 'ohayou'." },
  },
  {
    slug: "de-language",
    pattern: "Bahasa で",
    title: { id: "Menyatakan bahasa atau alat yang dipakai", en: "Specifying language or tool with で" },
    explanation: {
      id: "Partikel で menunjukkan sarana/alat komunikasi termasuk bahasa yang digunakan.",
      en: "Use で to indicate the medium or language used to communicate.",
    },
    exampleSegments: [s("ひらがな", "hiragana"), s("で", "de"), s("名前", "namae", "なまえ"), s("を", "o"), s("書きます。", "kakimasu.", "かきます")],
    exampleTranslation: { id: "Saya menulis nama dengan hiragana.", en: "I write my name in hiragana." },
  },
  {
    slug: "nai-de-kudasai",
    pattern: "V-ないで ください",
    title: { id: "Meminta dengan sopan agar tidak melakukan sesuatu", en: "Polite negative requests with 〜ないでください" },
    explanation: {
      id: "Gunakan bentuk negatif biasa (〜ない) diikuti でください untuk permohonan sopan.",
      en: "Use the plain negative (〜ない) followed by でください for polite 'please don't' requests.",
    },
    exampleSegments: [s("宿題", "shukudai", "しゅくだい"), s("を", "o"), s("忘れないで", "wasurenaide", "わすれないで"), s("ください。", "kudasai.")],
    exampleTranslation: { id: "Tolong jangan lupakan PR-nya.", en: "Please do not forget your homework." },
  },
  {
    slug: "no-koto-ga-wakaru",
    pattern: "Noun が 分かります / 知っています",
    title: { id: "Membedakan 分かります dan 知っています", en: "Distinguishing 分かります and 知っています" },
    explanation: {
      id: "分かります berarti memahami konsep/bahasa, sedangkan 知っています berarti mengetahui informasi/fakta atau mengenal seseorang.",
      en: "分かります means to understand a concept/language; 知っています means to know a fact or person.",
    },
    exampleSegments: [s("この", "kono"), s("言葉", "kotoba", "ことば"), s("の", "no"), s("意味", "imi", "いみ"), s("が", "ga"), s("分かります。", "wakarimasu.", "わかります")],
    exampleTranslation: { id: "Saya mengerti arti kata ini.", en: "I understand the meaning of this word." },
  },
  {
    slug: "n-desu",
    pattern: "Bentuk biasa + んです",
    title: { id: "Menjelaskan latar belakang atau alasan", en: "Explanatory tone with 〜んです" },
    explanation: {
      id: "Tambahkan んです untuk memberi penjelasan atau menanyakan klarifikasi dalam percakapan sehari-hari.",
      en: "Add んです to give an explanation or ask for clarification in natural conversation.",
    },
    exampleSegments: [s("明日", "ashita", "あした"), s("試験", "shiken", "しけん"), s("が", "ga"), s("ある", "aru"), s("んです。", "n desu.")],
    exampleTranslation: { id: "Soalnya besok ada ujian.", en: "The thing is, there is an exam tomorrow." },
  },

  // Unit 12: Sifat, Deskripsi & Ulasan N5 (6)
  {
    slug: "te-kute-adj",
    pattern: "い-adj くて / な-adj で",
    title: { id: "Menggabungkan dua kata sifat dalam satu kalimat", en: "Joining adjectives with くて and で" },
    explanation: {
      id: "Untuk menyambung kata sifat, ubah い menjadi くて pada kata sifat-い, dan tambahkan で pada kata sifat-な.",
      en: "Change い to くて on i-adjectives, and add で to na-adjectives to connect them.",
    },
    exampleSegments: [s("安くて", "yasukute", "やすくて"), s("おいしい", "oishii"), s("です。", "desu.")],
    exampleTranslation: { id: "Murah dan enak.", en: "It is cheap and delicious." },
  },
  {
    slug: "plain-form-verbs",
    pattern: "Bentuk biasa kata kerja (kamus / 〜た / 〜ない)",
    title: { id: "Pengenalan bentuk biasa (kasual)", en: "Introduction to plain verb forms" },
    explanation: {
      id: "Bentuk biasa dipakai dalam percakapan akrab serta sebelum pola seperti 〜と思います dan 〜ことがあります.",
      en: "Plain forms are used in casual speech and before grammar like 〜と思います and 〜ことがあります.",
    },
    exampleSegments: [s("明日", "ashita", "あした"), s("、", ","), s("学校", "gakkou", "がっこう"), s("へ", "e"), s("行く。", "iku.", "いく")],
    exampleTranslation: { id: "Besok pergi ke sekolah. (kasual)", en: "Going to school tomorrow. (casual)" },
  },
  {
    slug: "ta-koto-ga-aru",
    pattern: "V-た ことが あります",
    title: { id: "Menyatakan pengalaman hidup (pernah)", en: "Expressing past experience with 〜たことがある" },
    explanation: {
      id: "Gunakan bentuk lampau biasa (〜た) diikuti ことがあります untuk menyatakan 'pernah melakukan'.",
      en: "Use the plain past verb (〜た) plus ことがあります to say 'have done before'.",
    },
    exampleSegments: [s("日本", "nihon", "にほん"), s("に", "ni"), s("行った", "itta", "いった"), s("ことが", "koto ga"), s("あります。", "arimasu.")],
    exampleTranslation: { id: "Saya pernah pergi ke Jepang.", en: "I have been to Japan before." },
  },
  {
    slug: "tari-tari-suru",
    pattern: "V-たり V-たり します",
    title: { id: "Menyebut beberapa contoh kegiatan", en: "Listing representative activities with 〜たり〜たり" },
    explanation: {
      id: "Tambahkan り pada bentuk 〜た dua kata kerja lalu tutup dengan します ('melakukan hal seperti A dan B').",
      en: "Add り to the ta-form of verbs and finish with します ('do things like A and B').",
    },
    exampleSegments: [s("本", "hon", "ほん"), s("を", "o"), s("読んだり、", "yondari,", "よんだり"), s("音楽", "ongaku", "おんがく"), s("を", "o"), s("聞いたり", "kiitari", "きいたり"), s("します。", "shimasu.")],
    exampleTranslation: { id: "Saya melakukan hal seperti membaca buku dan mendengarkan musik.", en: "I do things like reading books and listening to music." },
  },
  {
    slug: "sugiru-too",
    pattern: "V-stem / Adj-stem + すぎます",
    title: { id: "Menyatakan sesuatu yang berlebihan (terlalu)", en: "Expressing excess with 〜すぎます" },
    explanation: {
      id: "Tempelkan すぎます ke bentuk dasar kata sifat (tanpa い/な) untuk berarti 'terlalu ...'.",
      en: "Attach すぎます to an adjective stem (drop い/な) to mean 'too ...'.",
    },
    exampleSegments: [s("この", "kono"), s("かばん", "kaban"), s("は", "wa"), s("重すぎます。", "omosugimasu.", "おもすぎます")],
    exampleTranslation: { id: "Tas ini terlalu berat.", en: "This bag is too heavy." },
  },
  {
    slug: "demo-shikashi-conjunction",
    pattern: "〜。でも / しかし 〜",
    title: { id: "Kata hubung pertentangan dan urutan cerita", en: "Conjunctions for contrast and flow" },
    explanation: {
      id: "Gunakan そして untuk menambahkan, でも/しかし untuk pertentangan, dan だから untuk menyimpulkan.",
      en: "Use そして to add, でも/しかし to contrast, and だから to draw a conclusion.",
    },
    exampleSegments: [s("難しい", "muzukashii", "むずかしい"), s("です。", "desu."), s("でも、", "demo,"), s("楽しい", "tanoshii", "たのしい"), s("です。", "desu.")],
    exampleTranslation: { id: "Sulit. Tetapi, menyenangkan.", en: "It is difficult. However, it is fun." },
  },
];

export const GRAMMAR_N5_BATCH2: readonly GrammarEntry[] = BATCH2_GRAMMAR_RAW.map((item) => ({
  id: `grammar-n5-${item.slug}`,
  pattern: item.pattern,
  title: item.title,
  explanation: item.explanation,
  ...(item.notes ? { notes: item.notes } : {}),
  examples: [
    {
      segments: [...item.exampleSegments],
      translation: item.exampleTranslation,
    },
  ],
  jlptLevel: "N5" as const,
  tier: "free" as const,
  sourceType: "original" as const,
}));
