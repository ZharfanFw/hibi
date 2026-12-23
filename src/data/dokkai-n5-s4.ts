import type { DokkaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Original Stage 4A (n5-s4-u01..u03) mini reading passages (dokkai):
 * classroom checklist memo, town directions sign, and chat message on current status.
 */
export const DOKKAI_N5_S4: readonly DokkaiEntry[] = [
  {
    id: "dokkai-n5-s4-u01-room-memo",
    title: {
      id: "Memo Urutan Menutup Ruang Belajar",
      en: "Study Room Closing Checklist Memo",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ", "Raka"), s("さん", "san"), s("へ", "e"),
      s("、今日", "Kyou", "きょう"), s("の", "no"), s("授業", "jugyou", "じゅぎょう"), s("の", "no"), s("あと、", "ato,"),
      s("窓", "mado", "まど"), s("を", "o"), s("閉めて", "shimete", "しめて"), s("、電気", "denki", "でんき"), s("を", "o"), s("消して", "keshite", "けして"), s("ください。", "kudasai."),
      s("それから", "Sorekara"), s("、宿題", "shukudai", "しゅくだい"), s("を", "o"), s("机", "tsukue", "つくえ"), s("の", "no"), s("上", "ue", "うえ"), s("に", "ni"), s("出して", "dashite", "だして"), s("、ドア", "doa"), s("を", "o"), s("閉めて", "shimete", "しめて"), s("帰って", "kaette", "かえって"), s("ください。", "kudasai."),
    ],
    translation: {
      id: "Untuk Raka, setelah kelas hari ini, tolong tutup jendela dan matikan lampu. Setelah itu, kumpulkan PR di atas meja, lalu tutup pintu dan pulanglah.",
      en: "To Raka, after today's class, please close the window and turn off the light. After that, put the homework on the desk, close the door, and go home.",
    },
    questions: [
      {
        id: "dokkai-n5-s4-u01-q1",
        type: "reading",
        prompt: {
          id: "Apa yang diminta Kenji sebelum Raka pulang?",
          en: "What does Kenji ask Raka to do before going home?",
        },
        options: [
          { id: "a", label: { id: "Menyalakan lampu dan membuka jendela", en: "Turn on the light and open the window" } },
          { id: "b", label: { id: "Menutup jendela, mematikan lampu, menaruh PR, lalu menutup pintu", en: "Close the window, turn off the light, put out homework, and close the door" } },
          { id: "c", label: { id: "Meminjam buku di perpustakaan", en: "Borrow books at the library" } },
          { id: "d", label: { id: "Memanggil taksi di depan kelas", en: "Call a taxi in front of the classroom" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Memo berurutan: 窓を閉めて (tutup jendela), 電気を消して (matikan lampu), 宿題を出して (kumpulkan PR), ドアを閉めて帰ってください (tutup pintu lalu pulang).",
          en: "The memo lists closing the window, turning off the light, leaving the homework, and closing the door.",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s4-u02-town-guide",
    title: {
      id: "Papan Petunjuk Menuju Perpustakaan Kota",
      en: "Signboard Directions to the City Library",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("駅", "Eki", "えき"), s("の", "no"), s("東", "higashi", "ひがし"), s("の", "no"), s("出口", "deguchi", "でぐち"), s("から", "kara"), s("出て", "dete", "でて"), s("ください。", "kudasai."),
      s("この", "Kono"), s("通り", "toori", "とおり"), s("を", "o"), s("まっすぐ", "massugu"), s("行って", "itte", "いって"), s("、二つ目", "futatsume", "ふたつめ"), s("の", "no"), s("信号", "shingou", "しんごう"), s("を", "o"), s("右", "migi", "みぎ"), s("へ", "e"), s("曲がって", "magatte", "まがって"), s("ください。", "kudasai."),
      s("病院", "Byouin", "びょういん"), s("の", "no"), s("隣", "tonari", "となり"), s("に", "ni"), s("図書館", "toshokan", "としょかん"), s("が", "ga"), s("あります。", "arimasu."),
      s("前", "Mae", "まえ"), s("に", "ni"), s("小さい", "chiisai", "ちいさい"), s("交番", "kouban", "こうばん"), s("も", "mo"), s("あります。", "arimasu."),
    ],
    translation: {
      id: "Silakan keluar dari pintu timur stasiun. Jalan lurus di jalan besar ini, lalu belok kanan di lampu lalu lintas kedua. Perpustakaan ada di sebelah rumah sakit. Di depannya juga ada pos polisi kecil.",
      en: "Exit from the east exit of the station. Go straight down this street and turn right at the second traffic light. The library is next to the hospital. There is also a small police box in front.",
    },
    questions: [
      {
        id: "dokkai-n5-s4-u02-q1",
        type: "reading",
        prompt: {
          id: "Di mana letak perpustakaan kota?",
          en: "Where is the city library located?",
        },
        options: [
          { id: "a", label: { id: "Di sebelah rumah sakit", en: "Next to the hospital" } },
          { id: "b", label: { id: "Di seberang jembatan barat", en: "Across the west bridge" } },
          { id: "c", label: { id: "Di dalam minimarket", en: "Inside the convenience store" } },
          { id: "d", label: { id: "Di depan hotel", en: "In front of the hotel" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Kalimat 「病院の隣に図書館があります」 menjelaskan bahwa perpustakaan berada di sebelah rumah sakit.",
          en: "The sign says 「病院の隣に図書館があります」 (next to the hospital).",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s4-u03-status-chat",
    title: {
      id: "Pesan Singkat Tentang Keadaan & Penampilan",
      en: "Short Chat About Current Activities & Appearance",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ラカ", "Raka"), s("：", ":"), s("今", "Ima", "いま"), s("、デパート", "depaato"), s("の", "no"), s("入口", "iriguchi", "いりぐち"), s("で", "de"), s("待って", "matte", "まって"), s("います。", "imasu."),
      s("シティ", "Siti"), s("：", ":"), s("すみません", "Sumimasen"), s("、少し", "sukoshi", "すこし"), s("遅れます。", "okuremasu.", "おくれます"), s("私", "Watashi", "わたし"), s("は", "wa"), s("白い", "shiroi", "しろい"), s("シャツ", "shatsu"), s("を", "o"), s("着て", "kite", "きて"), s("、帽子", "boushi", "ぼうし"), s("を", "o"), s("かぶって", "kabutte"), s("います。", "imasu."),
      s("ラカ", "Raka"), s("：", ":"), s("分かりました。", "Wakarimashita.", "わかりました"), s("新しい", "Atarashii", "あたらしい"), s("カフェ", "kafe"), s("の", "no"), s("場所", "basho", "ばしょ"), s("を", "o"), s("知って", "shitte", "しって"), s("いますか。", "imasu ka."),
      s("シティ", "Siti"), s("：", ":"), s("いいえ", "Iie"), s("、知りません。", "shirimasen.", "しりません"), s("後", "Ato", "あと"), s("で", "de"), s("地図", "chizu", "ちず"), s("を", "o"), s("見ましょう。", "mimashou.", "みましょう"),
    ],
    translation: {
      id: "Raka: Sekarang saya sedang menunggu di pintu masuk toserba. Siti: Maaf, saya agak terlambat. Saya memakai kemeja putih dan mengenakan topi. Raka: Mengerti. Apakah kamu tahu lokasi kafe baru? Siti: Tidak, saya tidak tahu. Nanti kita lihat peta.",
      en: "Raka: I am waiting at the department store entrance now. Siti: Sorry, I am a little late. I am wearing a white shirt and a hat. Raka: Got it. Do you know where the new café is? Siti: No, I don't know. Let's check the map later.",
    },
    questions: [
      {
        id: "dokkai-n5-s4-u03-q1",
        type: "reading",
        prompt: {
          id: "Ciri pakaian apa yang sedang dikenakan Siti?",
          en: "What is Siti wearing?",
        },
        options: [
          { id: "a", label: { id: "Jaket hitam dan kacamata", en: "A black jacket and glasses" } },
          { id: "b", label: { id: "Kemeja putih dan topi", en: "A white shirt and a hat" } },
          { id: "c", label: { id: "Rok panjang biru", en: "A long blue skirt" } },
          { id: "d", label: { id: "Sepatu putih saja", en: "Only white shoes" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kalimat 「白いシャツを着て、帽子をかぶっています」 menyatakan Siti memakai kemeja putih dan topi.",
          en: "Siti writes that she is wearing a white shirt and a hat.",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s4-u04-rules-sign",
    title: {
      id: "Papan Aturan Ruang Pameran & Chat Izin",
      en: "Exhibition Hall Rules Sign & Permission Chat",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ここ", "Koko"), s("は", "wa"), s("工場", "koujou", "こうじょう"), s("の", "no"), s("中", "naka", "なか"), s("です。", "desu."),
      s("危険", "Kiken", "きけん"), s("ですから、", "desu kara,"), s("線", "sen", "せん"), s("の", "no"), s("中", "naka", "なか"), s("に", "ni"), s("入って", "haitte", "はいって"), s("はいけません。", "wa ikemasen."),
      s("また", "Mata"), s("、写真", "shashin", "しゃしん"), s("を", "o"), s("撮って", "totte", "とって"), s("はいけません。", "wa ikemasen."),
      s("電話", "Denwa", "でんわ"), s("は", "wa"), s("ここ", "koko"), s("で", "de"), s("使わないで", "tsukawanaide", "つかわないで"), s("ください。", "kudasai."),
      s("外", "Soto", "そと"), s("の", "no"), s("食堂", "shokudou", "しょくどう"), s("の", "no"), s("前", "mae", "まえ"), s("で", "de"), s("使って", "tsukatte", "つかって"), s("もいいです。", "mo ii desu."),
    ],
    translation: {
      id: "Di sini adalah bagian dalam pabrik. Karena berbahaya, dilarang masuk melewati garis. Selain itu, dilarang mengambil foto. Tolong jangan menggunakan telepon di sini. Anda boleh menggunakannya di depan kantin di luar.",
      en: "This is inside the factory. Because it is dangerous, you must not step inside the line. Also, you must not take photos. Please do not use your phone here. You may use it outside in front of the cafeteria.",
    },
    questions: [
      {
        id: "dokkai-n5-s4-u04-q1",
        type: "reading",
        prompt: {
          id: "Di mana pengunjung boleh menggunakan telepon?",
          en: "Where are visitors allowed to use their phones?",
        },
        options: [
          { id: "a", label: { id: "Di dalam garis pabrik", en: "Inside the factory line" } },
          { id: "b", label: { id: "Di depan kantin di luar", en: "Outside in front of the cafeteria" } },
          { id: "c", label: { id: "Di dekat mesin", en: "Near the machines" } },
          { id: "d", label: { id: "Tidak boleh di mana pun", en: "Nowhere at all" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Rambu menyatakan 「外の食堂の前で使ってもいいです」 (boleh digunakan di depan kantin di luar).",
          en: "The sign states 「外の食堂の前で使ってもいいです」 (outside in front of the cafeteria).",
        },
      },
    ],
  },
  {
    id: "dokkai-n5-s4-u05-family-update",
    title: {
      id: "Kabar Singkat Keluarga & Kesehatan dari Raka",
      en: "Short Family & Health Update from Raka",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    segments: [
      s("ケンジ", "Kenji"), s("さん", "san"), s("へ", "e"),
      s("、昨日", "Kinou", "きのう"), s("から", "kara"), s("妹", "imouto", "いもうと"), s("が", "ga"), s("風邪", "kaze", "かぜ"), s("を", "o"), s("引いて", "hiite", "ひいて"), s("います。", "imasu."),
      s("熱", "Netsu", "ねつ"), s("が", "ga"), s("あって", "atte"), s("、頭", "atama", "あたま"), s("が", "ga"), s("痛い", "itai", "いたい"), s("と", "to"), s("言いました。", "iimashita.", "いいました"),
      s("今朝", "Kesa", "けさ"), s("、母", "haha", "はは"), s("と", "to"), s("病院", "byouin", "びょういん"), s("へ", "e"), s("行って", "itte", "いって"), s("、医者", "isha", "いしゃ"), s("に", "ni"), s("薬", "kusuri", "くすり"), s("を", "o"), s("もらいました。", "moraimashita."),
      s("ケンジ", "Kenji"), s("さん", "san"), s("の", "no"), s("お母さん", "okaasan", "おかあさん"), s("は", "wa"), s("お元気", "ogenki", "おげんき"), s("ですか。", "desu ka."),
    ],
    translation: {
      id: "Untuk Kenji, sejak kemarin adik perempuan saya terkena flu. Dia bilang demam dan kepalanya sakit. Tadi pagi dia pergi ke rumah sakit bersama ibu saya dan menerima obat dari dokter. Apakah ibu Kenji sehat?",
      en: "To Kenji, my younger sister has had a cold since yesterday. She said she has a fever and a headache. This morning she went to the hospital with my mother and got medicine from the doctor. Is your mother doing well?",
    },
    questions: [
      {
        id: "dokkai-n5-s4-u05-q1",
        type: "reading",
        prompt: {
          id: "Mengapa Raka memakai 「母」 untuk ibunya sendiri tetapi 「お母さん」 untuk ibu Kenji?",
          en: "Why does Raka use 「母」 for his own mother but 「お母さん」 for Kenji's mother?",
        },
        options: [
          { id: "a", label: { id: "Karena 「母」 hanya dipakai di akhir kalimat", en: "Because 「母」 is only used at the end of sentences" } },
          { id: "b", label: { id: "Aturan uchi/soto: menyebut keluarga sendiri memakai 母, keluarga orang lain memakai お母さん", en: "Uchi/soto rule: plain 母 for one's own mother, polite お母さん for someone else's" } },
          { id: "c", label: { id: "Karena ibu Raka lebih muda", en: "Because Raka's mother is younger" } },
          { id: "d", label: { id: "Tidak ada perbedaan arti maupun kesopanan", en: "There is no difference" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Dalam bahasa Jepang (uchi/soto), gunakan 父・母・兄・姉 untuk keluarga sendiri saat berbicara kepada orang luar, dan お父さん・お母さん・お兄さん・お姉さん untuk keluarga lawan bicara.",
          en: "In Japanese uchi/soto politeness, use plain forms for your own family to outsiders and polite forms for someone else's family.",
        },
      },
    ],
  },
];
