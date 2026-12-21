import type { DokkaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

export const DOKKAI_N5_BATCH2: readonly DokkaiEntry[] = [
  {
    id: "dokkai-n5-u04-jadwal-mingguan",
    title: { id: "Jadwal Mingguan Mina", en: "Mina's Weekly Schedule" },
    segments: [
      s("私", "watashi", "わたし"), s("は", "wa"), s("毎日", "mainichi", "まいにち"), s("六時半", "rokujihan", "ろくじはん"), s("に", "ni"), s("起きます。", "okimasu.", "おきます"),
      s("九時", "kuji", "くじ"), s("から", "kara"), s("三時", "sanji", "さんじ"), s("まで", "made"), s("大学", "daigaku", "だいがく"), s("で", "de"), s("勉強します。", "benkyou shimasu.", "べんきょうします"),
      s("土曜日", "doyoubi", "どようび"), s("は", "wa"), s("休み", "yasumi", "やすみ"), s("です。", "desu."),
      s("来月", "raigetsu", "らいげつ"), s("の", "no"), s("十日", "tooka", "とおか"), s("は", "wa"), s("友達", "tomodachi", "ともだち"), s("の", "no"), s("誕生日", "tanjoubi", "たんじょうび"), s("です。", "desu."),
    ],
    translation: {
      id: "Setiap hari saya bangun pukul setengah tujuh. Dari pukul sembilan sampai pukul tiga saya belajar di universitas. Hari Sabtu libur. Tanggal sepuluh bulan depan adalah ulang tahun teman saya.",
      en: "Every day I wake up at six thirty. From nine to three I study at university. Saturday is a day off. The tenth of next month is my friend's birthday.",
    },
    questions: [
      {
        id: "dokkai-n5-u04-jadwal-mingguan-q1",
        type: "reading",
        prompt: { id: "Berapa jam Mina belajar di universitas setiap hari?", en: "How many hours does Mina study at university?" },
        options: [
          { id: "a", label: { id: "4 jam", en: "4 hours" } },
          { id: "b", label: { id: "6 jam", en: "6 hours" } },
          { id: "c", label: { id: "8 jam", en: "8 hours" } },
          { id: "d", label: { id: "3 jam", en: "3 hours" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Dari pukul 9 sampai pukul 3 sore adalah 6 jam.",
          en: "From 9:00 to 3:00 is 6 hours.",
        },
      },
      {
        id: "dokkai-n5-u04-jadwal-mingguan-q2",
        type: "reading",
        prompt: { id: "Kapan ulang tahun teman Mina?", en: "When is Mina's friend's birthday?" },
        options: [
          { id: "a", label: { id: "Tanggal 10 bulan ini", en: "The 10th of this month" } },
          { id: "b", label: { id: "Tanggal 10 bulan depan", en: "The 10th of next month" } },
          { id: "c", label: { id: "Hari Sabtu minggu ini", en: "Saturday this week" } },
          { id: "d", label: { id: "Tanggal 20 bulan lalu", en: "The 20th of last month" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "来月の十日 (raigetsu no tooka) berarti tanggal 10 bulan depan.",
          en: "来月の十日 (raigetsu no tooka) means the 10th of next month.",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u05-kamar-saya",
    title: { id: "Kamar Saya di Apartemen", en: "My Apartment Room" },
    segments: [
      s("私", "watashi", "わたし"), s("の", "no"), s("部屋", "heya", "へや"), s("は", "wa"), s("アパート", "apaato"), s("の", "no"), s("二階", "nikai", "にかい"), s("に", "ni"), s("あります。", "arimasu."),
      s("窓", "mado", "まど"), s("の", "no"), s("近く", "chikaku", "ちかく"), s("に", "ni"), s("机", "tsukue", "つくえ"), s("と", "to"), s("椅子", "isu", "いす"), s("が", "ga"), s("あります。", "arimasu."),
      s("机", "tsukue", "つくえ"), s("の", "no"), s("上", "ue", "うえ"), s("に", "ni"), s("本", "hon", "ほん"), s("が", "ga"), s("たくさん", "takusan"), s("あります。", "arimasu."),
      s("コンビニ", "konbini"), s("は", "wa"), s("駅", "eki", "えき"), s("の", "no"), s("隣", "tonari", "となり"), s("に", "ni"), s("あります。", "arimasu."),
    ],
    translation: {
      id: "Kamar saya ada di lantai dua apartemen. Di dekat jendela ada meja belajar dan kursi. Di atas meja ada banyak buku. Minimarket ada di sebelah stasiun.",
      en: "My room is on the second floor of the apartment. Near the window there is a desk and a chair. On top of the desk there are many books. The convenience store is next to the station.",
    },
    questions: [
      {
        id: "dokkai-n5-u05-kamar-saya-q1",
        type: "reading",
        prompt: { id: "Di mana letak meja belajar?", en: "Where is the desk located?" },
        options: [
          { id: "a", label: { id: "Di dekat pintu", en: "Near the door" } },
          { id: "b", label: { id: "Di dekat jendela", en: "Near the window" } },
          { id: "c", label: { id: "Di sebelah toilet", en: "Next to the restroom" } },
          { id: "d", label: { id: "Di luar kamar", en: "Outside the room" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kalimat menyebutkan 「窓の近くに机と椅子があります。」 (dekat jendela).",
          en: "The passage states the desk and chair are near the window (窓の近く).",
        },
      },
      {
        id: "dokkai-n5-u05-kamar-saya-q2",
        type: "reading",
        prompt: { id: "Minimarket berada di mana?", en: "Where is the convenience store?" },
        options: [
          { id: "a", label: { id: "Di depan taman", en: "In front of the park" } },
          { id: "b", label: { id: "Di sebelah stasiun", en: "Next to the station" } },
          { id: "c", label: { id: "Di lantai dua", en: "On the second floor" } },
          { id: "d", label: { id: "Di belakang sekolah", en: "Behind the school" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "駅の隣 (eki no tonari) berarti di sebelah stasiun.",
          en: "駅の隣 (eki no tonari) means next to the station.",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u06-keluarga-saya",
    title: { id: "Keluarga Saya", en: "My Family" },
    segments: [
      s("私", "watashi", "わたし"), s("の", "no"), s("家族", "kazoku", "かぞく"), s("は", "wa"), s("四人", "yonin", "よにん"), s("です。", "desu."),
      s("父", "chichi", "ちち"), s("と", "to"), s("母", "haha", "はは"), s("と", "to"), s("兄", "ani", "あに"), s("と", "to"), s("私", "watashi", "わたし"), s("です。", "desu."),
      s("父", "chichi", "ちち"), s("は", "wa"), s("医者", "isha", "いしゃ"), s("です。", "desu."),
      s("母", "haha", "はは"), s("は", "wa"), s("とても", "totemo"), s("親切", "shinsetsu", "しんせつ"), s("です。", "desu."),
      s("兄", "ani", "あに"), s("は", "wa"), s("背", "se", "せ"), s("が", "ga"), s("高い", "takai", "たかい"), s("です。", "desu."),
    ],
    translation: {
      id: "Keluarga saya terdiri dari empat orang: ayah, ibu, kakak laki-laki, dan saya. Ayah saya dokter. Ibu saya sangat ramah. Kakak laki-laki saya tinggi.",
      en: "My family has four people: my father, mother, older brother, and me. My father is a doctor. My mother is very kind. My older brother is tall.",
    },
    questions: [
      {
        id: "dokkai-n5-u06-keluarga-saya-q1",
        type: "reading",
        prompt: { id: "Ada berapa orang dalam keluarga penulis?", en: "How many people are in the writer's family?" },
        options: [
          { id: "a", label: { id: "3 orang", en: "3 people" } },
          { id: "b", label: { id: "4 orang", en: "4 people" } },
          { id: "c", label: { id: "5 orang", en: "5 people" } },
          { id: "d", label: { id: "2 orang", en: "2 people" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "四人 (yonin) berarti empat orang.",
          en: "四人 (yonin) means four people.",
        },
      },
      {
        id: "dokkai-n5-u06-keluarga-saya-q2",
        type: "reading",
        prompt: { id: "Apa pekerjaan ayah penulis?", en: "What is the writer's father's occupation?" },
        options: [
          { id: "a", label: { id: "Guru", en: "Teacher" } },
          { id: "b", label: { id: "Karyawan perusahaan", en: "Office worker" } },
          { id: "c", label: { id: "Dokter", en: "Doctor" } },
          { id: "d", label: { id: "Pelajar", en: "Student" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "父は医者です berarti ayah saya adalah dokter.",
          en: "父は医者です means my father is a doctor.",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u07-empat-musim",
    title: { id: "Musim Favorit di Jepang", en: "Favorite Seasons in Japan" },
    segments: [
      s("日本", "nihon", "にほん"), s("に", "ni"), s("は", "wa"), s("四つ", "yottsu", "よっつ"), s("の", "no"), s("季節", "kisetsu", "きせつ"), s("が", "ga"), s("あります。", "arimasu."),
      s("春", "haru", "はる"), s("は", "wa"), s("暖かく", "atatakaku", "あたたかく"), s("て", "te"), s("桜", "sakura", "さくら"), s("が", "ga"), s("きれい", "kirei"), s("です。", "desu."),
      s("昨日", "kinou", "きのう"), s("は", "wa"), s("雨", "ame", "あめ"), s("でした", "deshita"), s("が、", "ga,"),
      s("今日", "kyou", "きょう"), s("は", "wa"), s("晴れ", "hare", "はれ"), s("です。", "desu."),
      s("私", "watashi", "わたし"), s("は", "wa"), s("夏", "natsu", "なつ"), s("より", "yori"), s("秋", "aki", "あき"), s("のほうが", "no hou ga"), s("好き", "suki", "すき"), s("です。", "desu."),
    ],
    translation: {
      id: "Di Jepang ada empat musim. Musim semi hangat dan bunga sakura indah. Kemarin turun hujan, tetapi hari ini cerah. Saya lebih suka musim gugur daripada musim panas.",
      en: "Japan has four seasons. Spring is warm and the cherry blossoms are pretty. Yesterday it rained, but today it is sunny. I like autumn more than summer.",
    },
    questions: [
      {
        id: "dokkai-n5-u07-empat-musim-q1",
        type: "reading",
        prompt: { id: "Bagaimana cuaca kemarin?", en: "What was the weather like yesterday?" },
        options: [
          { id: "a", label: { id: "Cerah", en: "Sunny" } },
          { id: "b", label: { id: "Hujan", en: "Rainy" } },
          { id: "c", label: { id: "Salju", en: "Snowy" } },
          { id: "d", label: { id: "Berawan", en: "Cloudy" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kalimat 「昨日は雨でした」 berarti kemarin hujan.",
          en: "昨日は雨でした means it rained yesterday.",
        },
      },
      {
        id: "dokkai-n5-u07-empat-musim-q2",
        type: "reading",
        prompt: { id: "Musim mana yang lebih disukai penulis?", en: "Which season does the writer prefer?" },
        options: [
          { id: "a", label: { id: "Musim panas", en: "Summer" } },
          { id: "b", label: { id: "Musim gugur", en: "Autumn" } },
          { id: "c", label: { id: "Musim dingin", en: "Winter" } },
          { id: "d", label: { id: "Musim semi", en: "Spring" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "「夏より秋のほうが好きです」 artinya lebih suka musim gugur daripada musim panas.",
          en: "夏より秋のほうが好きです means 'I like autumn better than summer.'",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u08-perjalanan-ke-kyoto",
    title: { id: "Pergi ke Kyoto", en: "Trip to Kyoto" },
    segments: [
      s("日曜日", "nichiyoubi", "にちようび"), s("に", "ni"), s("友達", "tomodachi", "ともだち"), s("と", "to"), s("京都", "kyouto", "きょうと"), s("へ", "e"), s("行きました。", "ikimashita.", "いきました"),
      s("駅", "eki", "えき"), s("で", "de"), s("切符", "kippu", "きっぷ"), s("を", "o"), s("買って、", "katte,", "かって"), s("電車", "densha", "でんしゃ"), s("に", "ni"), s("乗りました。", "norimashita.", "のりました"),
      s("一時間", "ichijikan", "いちじかん"), s("ぐらい", "gurai"), s("かかりました。", "kakarimashita."),
      s("京都", "kyouto", "きょうと"), s("の", "no"), s("町", "machi", "まち"), s("は", "wa"), s("静か", "shizuka", "しずか"), s("で", "de"), s("きれい", "kirei"), s("でした。", "deshita."),
    ],
    translation: {
      id: "Pada hari Minggu saya pergi ke Kyoto bersama teman. Di stasiun kami membeli tiket lalu naik kereta. Perjalanan memakan waktu sekitar satu jam. Kota Kyoto tenang dan indah.",
      en: "On Sunday I went to Kyoto with my friend. At the station we bought tickets and got on the train. It took about one hour. Kyoto was quiet and beautiful.",
    },
    questions: [
      {
        id: "dokkai-n5-u08-perjalanan-ke-kyoto-q1",
        type: "reading",
        prompt: { id: "Naik apa penulis pergi ke Kyoto?", en: "How did the writer travel to Kyoto?" },
        options: [
          { id: "a", label: { id: "Bus", en: "Bus" } },
          { id: "b", label: { id: "Kereta", en: "Train" } },
          { id: "c", label: { id: "Sepeda", en: "Bicycle" } },
          { id: "d", label: { id: "Pesawat", en: "Airplane" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "電車に乗りました berarti naik kereta listrik.",
          en: "電車に乗りました means boarded the train.",
        },
      },
      {
        id: "dokkai-n5-u08-perjalanan-ke-kyoto-q2",
        type: "reading",
        prompt: { id: "Berapa lama waktu tempuh ke Kyoto?", en: "How long did the trip take?" },
        options: [
          { id: "a", label: { id: "30 menit", en: "30 minutes" } },
          { id: "b", label: { id: "Sekitar 1 jam", en: "About 1 hour" } },
          { id: "c", label: { id: "2 jam", en: "2 hours" } },
          { id: "d", label: { id: "3 jam", en: "3 hours" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "一時間ぐらいかかりました berarti memakan waktu sekitar satu jam.",
          en: "一時間ぐらいかかりました means it took about an hour.",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u09-di-restoran",
    title: { id: "Makan Siang di Restoran", en: "Lunch at a Restaurant" },
    segments: [
      s("今日", "kyou", "きょう"), s("の", "no"), s("昼ご飯", "hirugohan", "ひるごはん"), s("は", "wa"), s("レストラン", "resutoran"), s("で", "de"), s("食べました。", "tabemashita.", "たべました"),
      s("私", "watashi", "わたし"), s("は", "wa"), s("ラーメン", "raamen"), s("と", "to"), s("お茶", "ocha", "おちゃ"), s("を", "o"), s("注文しました。", "chuumon shimashita.", "ちゅうもんしました"),
      s("全部", "zenbu", "ぜんぶ"), s("で", "de"), s("九百円", "kyuuhyakuen", "きゅうひゃくえん"), s("でした。", "deshita."),
      s("カード", "kaado"), s("でも", "demo"), s("いい", "ii"), s("ですか", "desu ka"), s("と", "to"), s("聞きました。", "kikimashita.", "ききました"),
    ],
    translation: {
      id: "Makan siang hari ini saya makan di restoran. Saya memesan ramen dan teh hijau. Semuanya sembilan ratus yen. Saya bertanya apakah boleh membayar dengan kartu.",
      en: "Today I ate lunch at a restaurant. I ordered ramen and green tea. The total was 900 yen. I asked if paying by card was okay.",
    },
    questions: [
      {
        id: "dokkai-n5-u09-di-restoran-q1",
        type: "reading",
        prompt: { id: "Berapa total harga pesanan penulis?", en: "What was the total cost of the order?" },
        options: [
          { id: "a", label: { id: "700 yen", en: "700 yen" } },
          { id: "b", label: { id: "800 yen", en: "800 yen" } },
          { id: "c", label: { id: "900 yen", en: "900 yen" } },
          { id: "d", label: { id: "1000 yen", en: "1000 yen" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "九百円 (kyuuhyakuen) berarti 900 yen.",
          en: "九百円 (kyuuhyakuen) means 900 yen.",
        },
      },
      {
        id: "dokkai-n5-u09-di-restoran-q2",
        type: "reading",
        prompt: { id: "Apa yang dipesan bersama ramen?", en: "What was ordered along with ramen?" },
        options: [
          { id: "a", label: { id: "Kopi", en: "Coffee" } },
          { id: "b", label: { id: "Teh hijau", en: "Green tea" } },
          { id: "c", label: { id: "Jus", en: "Juice" } },
          { id: "d", label: { id: "Susu", en: "Milk" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "お茶 (ocha) berarti teh hijau.",
          en: "お茶 (ocha) means green tea.",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u10-rutinitas-malam",
    title: { id: "Rutinitas Malam Kenji", en: "Kenji's Evening Routine" },
    segments: [
      s("仕事", "shigoto", "しごと"), s("の", "no"), s("後で", "ato de", "あとで"), s("スーパー", "suupaa"), s("へ", "e"), s("行きます。", "ikimasu.", "いきます"),
      s("家", "ie", "いえ"), s("へ", "e"), s("帰って、", "kaette,", "かえって"), s("料理", "ryouri", "りょうり"), s("を", "o"), s("作ります。", "tsukurimasu.", "つくります"),
      s("テレビ", "terebi"), s("は", "wa"), s("あまり", "amari"), s("見ません。", "mimasen.", "みません"),
      s("寝る", "neru", "ねる"), s("前に", "mae ni", "まえに"), s("シャワー", "shawaa"), s("を", "o"), s("浴びます。", "abimasu.", "あびます"),
    ],
    translation: {
      id: "Setelah bekerja saya pergi ke supermarket. Pulang ke rumah, lalu memasak makanan. Saya tidak begitu sering menonton TV. Sebelum tidur saya mandi shower.",
      en: "After work I go to the supermarket. I return home and cook dinner. I rarely watch TV. Before going to bed, I take a shower.",
    },
    questions: [
      {
        id: "dokkai-n5-u10-rutinitas-malam-q1",
        type: "reading",
        prompt: { id: "Kapan Kenji pergi ke supermarket?", en: "When does Kenji go to the supermarket?" },
        options: [
          { id: "a", label: { id: "Sebelum bekerja", en: "Before work" } },
          { id: "b", label: { id: "Setelah bekerja", en: "After work" } },
          { id: "c", label: { id: "Saat makan siang", en: "During lunch" } },
          { id: "d", label: { id: "Sebelum tidur", en: "Before sleeping" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "仕事の後で berarti setelah bekerja.",
          en: "仕事の後で means after work.",
        },
      },
      {
        id: "dokkai-n5-u10-rutinitas-malam-q2",
        type: "reading",
        prompt: { id: "Apa yang dilakukan Kenji sebelum tidur?", en: "What does Kenji do before bed?" },
        options: [
          { id: "a", label: { id: "Menonton TV", en: "Watches TV" } },
          { id: "b", label: { id: "Mandi shower", en: "Takes a shower" } },
          { id: "c", label: { id: "Membaca koran", en: "Reads the newspaper" } },
          { id: "d", label: { id: "Bersepeda", en: "Rides a bike" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "寝る前にシャワーを浴びます berarti mandi shower sebelum tidur.",
          en: "寝る前にシャワーを浴びます means 'takes a shower before sleeping.'",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u11-belajar-kanji",
    title: { id: "Belajar Kanji Bersama Teman", en: "Studying Kanji with a Friend" },
    segments: [
      s("毎日", "mainichi", "まいにち"), s("、", ","), s("図書館", "toshokan", "としょかん"), s("で", "de"), s("漢字", "kanji", "かんじ"), s("を", "o"), s("練習しています。", "renshuu shite imasu.", "れんしゅうしています"),
      s("漢字", "kanji", "かんじ"), s("は", "wa"), s("少し", "sukoshi", "すこし"), s("難しい", "muzukashii", "むずかしい"), s("と", "to"), s("思います。", "omoimasu.", "おもいます"),
      s("でも、", "demo,"), s("友達", "tomodachi", "ともだち"), s("と", "to"), s("勉強する", "benkyou suru", "べんきょうする"), s("から", "kara"), s("楽しい", "tanoshii", "たのしい"), s("です。", "desu."),
    ],
    translation: {
      id: "Setiap hari saya berlatih kanji di perpustakaan. Menurut saya kanji sedikit sulit. Tetapi, karena belajar bersama teman, terasa menyenangkan.",
      en: "Every day I practice kanji at the library. I think kanji is a little difficult. However, because I study with a friend, it is fun.",
    },
    questions: [
      {
        id: "dokkai-n5-u11-belajar-kanji-q1",
        type: "reading",
        prompt: { id: "Di mana penulis berlatih kanji?", en: "Where does the writer practice kanji?" },
        options: [
          { id: "a", label: { id: "Di rumah", en: "At home" } },
          { id: "b", label: { id: "Di perpustakaan", en: "At the library" } },
          { id: "c", label: { id: "Di kafe", en: "At a cafe" } },
          { id: "d", label: { id: "Di taman", en: "In the park" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "図書館 (toshokan) berarti perpustakaan.",
          en: "図書館 (toshokan) means library.",
        },
      },
      {
        id: "dokkai-n5-u11-belajar-kanji-q2",
        type: "reading",
        prompt: { id: "Mengapa belajar kanji terasa menyenangkan bagi penulis?", en: "Why is studying kanji fun for the writer?" },
        options: [
          { id: "a", label: { id: "Karena sangat mudah", en: "Because it is very easy" } },
          { id: "b", label: { id: "Karena belajar bersama teman", en: "Because of studying with a friend" } },
          { id: "c", label: { id: "Karena tidak ada ujian", en: "Because there is no exam" } },
          { id: "d", label: { id: "Karena dekat rumah", en: "Because it is close to home" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "友達と勉強するから楽しいです berarti menyenangkan karena belajar bersama teman.",
          en: "友達と勉強するから楽しいです means it is fun because they study with a friend.",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
  {
    id: "dokkai-n5-u12-pengalaman-pertama",
    title: { id: "Pengalaman Pertama di Jepang", en: "First Experience in Japan" },
    segments: [
      s("去年", "kyonen", "きょねん"), s("、", ","), s("初めて", "hajimete", "はじめて"), s("日本", "nihon", "にほん"), s("に", "ni"), s("行った", "itta", "いった"), s("ことが", "koto ga"), s("あります。", "arimasu."),
      s("食べ物", "tabemono", "たべもの"), s("は", "wa"), s("安くて", "yasukute", "やすくて"), s("おいしかった", "oishikatta"), s("です。", "desu."),
      s("休みの", "yasumi no", "やすみの"), s("日", "hi", "ひ"), s("は", "wa"), s("写真を", "shashin o", "しゃしんを"), s("撮ったり、", "tottari,", "とったり"), s("買い物", "kaimono", "かいもの"), s("を", "o"), s("したり", "shitari"), s("しました。", "shimashita."),
    ],
    translation: {
      id: "Tahun lalu saya pertama kali pergi ke Jepang. Makanannya murah dan enak. Pada hari libur saya melakukan hal seperti berfoto dan berbelanja.",
      en: "Last year I went to Japan for the first time. The food was cheap and delicious. On days off I did things like taking photos and shopping.",
    },
    questions: [
      {
        id: "dokkai-n5-u12-pengalaman-pertama-q1",
        type: "reading",
        prompt: { id: "Bagaimana kesan penulis tentang makanan di Jepang?", en: "What did the writer think of the food in Japan?" },
        options: [
          { id: "a", label: { id: "Mahal dan pedas", en: "Expensive and spicy" } },
          { id: "b", label: { id: "Murah dan enak", en: "Cheap and delicious" } },
          { id: "c", label: { id: "Manis dan berat", en: "Sweet and heavy" } },
          { id: "d", label: { id: "Dingin dan sedikit", en: "Cold and scarce" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "安くておいしかったです berarti murah dan enak.",
          en: "安くておいしかったです means it was cheap and delicious.",
        },
      },
      {
        id: "dokkai-n5-u12-pengalaman-pertama-q2",
        type: "reading",
        prompt: { id: "Kapan penulis pergi ke Jepang?", en: "When did the writer go to Japan?" },
        options: [
          { id: "a", label: { id: "Tahun ini", en: "This year" } },
          { id: "b", label: { id: "Tahun depan", en: "Next year" } },
          { id: "c", label: { id: "Tahun lalu", en: "Last year" } },
          { id: "d", label: { id: "Bulan depan", en: "Next month" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "去年 (kyonen) berarti tahun lalu.",
          en: "去年 (kyonen) means last year.",
        },
      },
    ],
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
  },
];
