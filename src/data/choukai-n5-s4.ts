import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Original Stage 4A (n5-s4-u01..u03) listening entries (choukai),
 * backed by multi-voice MP3 assets generated via scripts/generate-stage4a-audio.py.
 */
export const CHOUKAI_N5_S4: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n5-s4-u01-te-requests",
    title: {
      id: "Permintaan Sopan di Ruang Belajar",
      en: "Polite Requests in the Study Room",
    },
    context: {
      id: "Kenji meminta Raka membantu menyiapkan ruang belajar dengan rangkaian bentuk 〜て.",
      en: "Kenji asks Raka to help set up the study room using sequential 〜て requests.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s4-u01-te-requests.mp3",
      transcript: {
        id: "Kenji: Raka, tolong buka jendela dan nyalakan lampu. Raka: Baik, mengerti. Lalu, bolehkah saya serahkan kertas ini? Kenji: Ya, silakan taruh di atas meja.",
        en: "Kenji: Raka, please open the window and turn on the light. Raka: Got it. Also, may I hand you this paper? Kenji: Yes, please put it on the desk.",
      },
    },
    ttsScript: {
      text: "ラカさん、まどを あけて、でんきを つけて ください。はい、わかりました。それから、この かみを わたして いいですか。ええ、つくえの うえに おいて ください。",
      rate: 0.9,
    },
    segments: [
      s("ケンジ", "Kenji"), s("：", ":"), s("ラカさん、", "Raka-san,"), s("窓", "mado", "まど"), s("を", "o"), s("開けて", "akete", "あけて"), s("、電気", "denki", "でんき"), s("を", "o"), s("つけて", "tsukete"), s("ください。", "kudasai."),
      s("ラカ", "Raka"), s("：", ":"), s("はい、", "Hai,"), s("分かりました。", "wakarimashita.", "わかりました"), s("それから、", "Sorekara,"), s("この", "kono"), s("紙", "kami", "かみ"), s("を", "o"), s("渡して", "watashite", "わたして"), s("いいですか。", "ii desu ka."),
      s("ケンジ", "Kenji"), s("：", ":"), s("ええ、", "Ee,"), s("机", "tsukue", "つくえ"), s("の", "no"), s("上", "ue", "うえ"), s("に", "ni"), s("置いて", "oite", "おいて"), s("ください。", "kudasai."),
    ],
    questions: [
      {
        id: "choukai-n5-s4-u01-q1",
        type: "listening",
        prompt: {
          id: "Di mana Raka diminta meletakkan kertasnya?",
          en: "Where is Raka asked to put the paper?",
        },
        options: [
          { id: "a", label: { id: "Di atas meja (机の上)", en: "On the desk" } },
          { id: "b", label: { id: "Di dekat jendela (窓の近く)", en: "Near the window" } },
          { id: "c", label: { id: "Di dalam tas (かばんの中)", en: "Inside the bag" } },
          { id: "d", label: { id: "Di bawah kursi (いすの下)", en: "Under the chair" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Kenji berkata 「机の上に置いてください」 (tolong taruh di atas meja).",
          en: "Kenji says 「机の上に置いてください」 (put it on the desk).",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s4-u02-town-directions",
    title: {
      id: "Menanyakan Arah ke Perpustakaan",
      en: "Asking Directions to the Library",
    },
    context: {
      id: "Raka menanyakan jalan ke perpustakaan kepada Miki di dekat jalan utama.",
      en: "Raka asks Miki for directions to the library near the main road.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s4-u02-town-directions.mp3",
      transcript: {
        id: "Raka: Permisi, perpustakaan di mana ya? Miki: Jalan lurus di jalan ini, lalu belok kanan di lampu lalu lintas kedua. Raka: Apakah menyeberangi jembatan? Miki: Tidak, di sebelah rumah sakit sebelum jembatan.",
        en: "Raka: Excuse me, where is the library? Miki: Go straight down this road and turn right at the second traffic light. Raka: Do I cross the bridge? Miki: No, it is next to the hospital before the bridge.",
      },
    },
    ttsScript: {
      text: "すみません、としょかんは どこですか。この みちを まっすぐ いって、ふたつめの しんごうを みぎへ まがって ください。はしを わたりますか。いいえ、はしの まえの びょういんの となりです。",
      rate: 0.9,
    },
    segments: [
      s("ラカ", "Raka"), s("：", ":"), s("すみません、", "Sumimasen,"), s("図書館", "toshokan", "としょかん"), s("は", "wa"), s("どこですか。", "doko desu ka."),
      s("ミキ", "Miki"), s("：", ":"), s("この", "Kono"), s("道", "michi", "みち"), s("を", "o"), s("まっすぐ", "massugu"), s("行って、", "itte,", "いって"), s("二つ目", "futatsume", "ふたつめ"), s("の", "no"), s("信号", "shingou", "しんごう"), s("を", "o"), s("右", "migi", "みぎ"), s("へ", "e"), s("曲がって", "magatte", "まがって"), s("ください。", "kudasai."),
      s("ラカ", "Raka"), s("：", ":"), s("橋", "Hashi", "はし"), s("を", "o"), s("渡りますか。", "watarimasu ka.", "わたりますか"),
      s("ミキ", "Miki"), s("：", ":"), s("いいえ、", "Iie,"), s("橋", "hashi", "はし"), s("の", "no"), s("前", "mae", "まえ"), s("の", "no"), s("病院", "byouin", "びょういん"), s("の", "no"), s("隣", "tonari", "となり"), s("です。", "desu."),
    ],
    questions: [
      {
        id: "choukai-n5-s4-u02-q1",
        type: "listening",
        prompt: {
          id: "Apakah Raka perlu menyeberangi jembatan untuk sampai ke perpustakaan?",
          en: "Does Raka need to cross the bridge to reach the library?",
        },
        options: [
          { id: "a", label: { id: "Ya, tepat setelah menyeberang jembatan", en: "Yes, right after crossing the bridge" } },
          { id: "b", label: { id: "Tidak, lokasinya sebelum jembatan di sebelah rumah sakit", en: "No, it is before the bridge next to the hospital" } },
          { id: "c", label: { id: "Ya, di lampu lalu lintas ketiga", en: "Yes, at the third traffic light" } },
          { id: "d", label: { id: "Tidak disebutkan", en: "Not mentioned" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Miki menjawab 「いいえ、橋の前の病院の隣です」 (tidak, di sebelah rumah sakit sebelum jembatan).",
          en: "Miki answers 「いいえ、橋の前の病院の隣です」.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s4-u03-ongoing-states",
    title: {
      id: "Sedang Apa & Apakah Tahu Alamatnya?",
      en: "What Are You Doing & Do You Know the Address?",
    },
    context: {
      id: "Siti menelepon Raka untuk menanyakan kegiatan saat ini serta alamat kantor baru.",
      en: "Siti calls Raka to ask what he is doing right now and whether he knows the new office address.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s4-u03-ongoing-states.mp3",
      transcript: {
        id: "Siti: Raka, sekarang sedang melakukan apa? Raka: Sedang membaca buku bahasa Jepang di perpustakaan. Kalau Siti? Siti: Saya sedang bicara dengan Kenji. Ngomong-ngomong, tahu alamat perusahaan yang baru? Raka: Maaf, tidak tahu. Silakan tanya Kenji.",
        en: "Siti: Raka, what are you doing now? Raka: I am reading a Japanese book at the library. How about you? Siti: I am talking with Kenji. By the way, do you know the new company address? Raka: Sorry, I don't know. Please ask Kenji.",
      },
    },
    ttsScript: {
      text: "ラカさん、いま なにを して いますか。としょかんで にほんごの ほんを よんで います。シティさんは？わたしは けんじさんと 話して います。ところで、新しい かいしゃの じゅうしょを 知って いますか。すみません、知りません。けんじさんに 聞いて ください。",
      rate: 0.9,
    },
    segments: [
      s("シティ", "Siti"), s("：", ":"), s("ラカさん、", "Raka-san,"), s("今", "ima", "いま"), s("何", "nani", "なに"), s("を", "o"), s("して", "shite"), s("いますか。", "imasu ka."),
      s("ラカ", "Raka"), s("：", ":"), s("図書館", "Toshokan", "としょかん"), s("で", "de"), s("日本語", "nihongo", "にほんご"), s("の", "no"), s("本", "hon", "ほん"), s("を", "o"), s("読んで", "yonde", "よんで"), s("います。", "imasu."), s("シティさんは？", "Siti-san wa?"),
      s("シティ", "Siti"), s("：", ":"), s("わたしは", "Watashi wa"), s("ケンジさんと", "Kenji-san to"), s("話して", "hanashite", "はなして"), s("います。", "imasu."), s("新しい", "Atarashii", "あたらしい"), s("会社", "kaisha", "かいしゃ"), s("の", "no"), s("住所", "juusho", "じゅうしょ"), s("を", "o"), s("知って", "shitte", "しって"), s("いますか。", "imasu ka."),
      s("ラカ", "Raka"), s("：", ":"), s("すみません、", "Sumimasen,"), s("知りません。", "shirimasen.", "しりません"), s("ケンジさんに", "Kenji-san ni"), s("聞いて", "kiite", "きいて"), s("ください。", "kudasai."),
    ],
    questions: [
      {
        id: "choukai-n5-s4-u03-q1",
        type: "listening",
        prompt: {
          id: "Apa yang sedang dilakukan Raka saat dihubungi Siti?",
          en: "What is Raka doing when Siti calls?",
        },
        options: [
          { id: "a", label: { id: "Berbicara dengan Kenji", en: "Talking with Kenji" } },
          { id: "b", label: { id: "Membaca buku bahasa Jepang di perpustakaan", en: "Reading a Japanese book at the library" } },
          { id: "c", label: { id: "Menulis alamat kantor baru", en: "Writing the new office address" } },
          { id: "d", label: { id: "Berjalan menuju stasiun", en: "Walking to the station" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Raka menjawab 「図書館で日本語の本を読んでいます」 (sedang membaca buku bahasa Jepang di perpustakaan).",
          en: "Raka says he is reading a Japanese book at the library.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s4-u04-permission-rules",
    title: {
      id: "Bertanya Izin & Aturan di Perpustakaan",
      en: "Asking Permission & Rules at the Library",
    },
    context: {
      id: "Raka bertanya apakah boleh meminjam kamus dan memotret halaman buku kepada Miki.",
      en: "Raka asks Miki whether he may borrow a dictionary and photograph book pages.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s4-u04-permission-rules.mp3",
      transcript: {
        id: "Raka: Permisi, bolehkah saya meminjam kamus ini? Miki: Ya, silakan. Tetapi tolong jangan lupa mengembalikannya. Raka: Mengerti. Bolehkah saya memotret di sini? Miki: Maaf, di perpustakaan dilarang mengambil foto.",
        en: "Raka: Excuse me, may I borrow this dictionary? Miki: Yes, go ahead. But please do not forget to return it. Raka: Got it. May I take a photo here? Miki: Sorry, you must not take photos in the library.",
      },
    },
    ttsScript: {
      text: "すみません、この じしょを かりても いいですか。はい、いいですよ。でも、かえすのを わすれないで ください。わかりました。ここで しゃしんを とっても いいですか。すみません、としょかんで しゃしんを とっては いけません。",
      rate: 0.9,
    },
    segments: [
      s("ラカ", "Raka"), s("：", ":"), s("すみません、", "Sumimasen,"), s("この", "kono"), s("辞書", "jisho", "じしょ"), s("を", "o"), s("借りて", "karite", "かりて"), s("もいいですか。", "mo ii desu ka."),
      s("ミキ", "Miki"), s("：", ":"), s("はい、", "Hai,"), s("いいですよ。", "ii desu yo."), s("でも、", "Demo,"), s("返す", "kaesu", "かえす"), s("のを", "no o"), s("忘れないで", "wasurenaide", "わすれないで"), s("ください。", "kudasai."),
      s("ラカ", "Raka"), s("：", ":"), s("分かりました。", "Wakarimashita.", "わかりました"), s("ここで", "Koko de"), s("写真", "shashin", "しゃしん"), s("を", "o"), s("撮って", "totte", "とって"), s("もいいですか。", "mo ii desu ka."),
      s("ミキ", "Miki"), s("：", ":"), s("すみません、", "Sumimasen,"), s("図書館", "toshokan", "としょかん"), s("で", "de"), s("写真", "shashin", "しゃしん"), s("を", "o"), s("撮って", "totte", "とって"), s("はいけません。", "wa ikemasen."),
    ],
    questions: [
      {
        id: "choukai-n5-s4-u04-q1",
        type: "listening",
        prompt: {
          id: "Apa yang dilarang dilakukan Raka menurut Miki?",
          en: "What does Miki say Raka must not do?",
        },
        options: [
          { id: "a", label: { id: "Meminjam kamus", en: "Borrow the dictionary" } },
          { id: "b", label: { id: "Mengambil foto di perpustakaan", en: "Take photos in the library" } },
          { id: "c", label: { id: "Membaca buku di meja", en: "Read books at the desk" } },
          { id: "d", label: { id: "Berbicara pelan", en: "Speak quietly" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Miki berkata 「図書館で写真を撮ってはいけません」 (dilarang mengambil foto di perpustakaan).",
          en: "Miki says 「図書館で写真を撮ってはいけません」 (must not take photos).",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s4-u05-family-health-giving",
    title: {
      id: "Menjenguk Teman yang Sakit & Hadiah dari Ibu",
      en: "Checking on a Sick Friend & Gift from Mother",
    },
    context: {
      id: "Siti menanyakan kondisi Raka yang tidak enak badan dan menyebut obat pemberian ibunya.",
      en: "Siti checks on Raka who feels unwell and mentions medicine given by his mother.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s4-u05-family-health-giving.mp3",
      transcript: {
        id: "Siti: Raka, kamu baik-baik saja? Wajahmu terlihat lelah. Raka: Sejak kemarin kepala saya sakit dan agak demam. Siti: Wah, kamu sudah pergi ke rumah sakit? Raka: Sudah. Dokter memberi saya obat, dan ibu saya memberi saya bunga untuk menyemangati.",
        en: "Siti: Raka, are you okay? You look tired. Raka: Since yesterday my head hurts and I have a slight fever. Siti: Oh no, did you go to the hospital? Raka: Yes. The doctor gave me medicine, and my mother gave me flowers.",
      },
    },
    ttsScript: {
      text: "ラカさん、だいじょうぶですか。かおが つかれて いますよ。きのうから あたまが いたくて、すこし ねつが あります。そうですか。びょういんへ いきましたか。はい。いしゃに くすりを もらいました。そして、ははが はなを くれました。",
      rate: 0.9,
    },
    segments: [
      s("シティ", "Siti"), s("：", ":"), s("ラカさん、", "Raka-san,"), s("大丈夫", "daijoubu", "だいじょうぶ"), s("ですか。", "desu ka."), s("顔", "Kao", "かお"), s("が", "ga"), s("疲れて", "tsukarete", "つかれて"), s("いますよ。", "imasu yo."),
      s("ラカ", "Raka"), s("：", ":"), s("昨日", "Kinou", "きのう"), s("から", "kara"), s("頭", "atama", "あたま"), s("が", "ga"), s("痛くて、", "itakute,", "いたくて"), s("少し", "sukoshi", "すこし"), s("熱", "netsu", "ねつ"), s("が", "ga"), s("あります。", "arimasu."),
      s("シティ", "Siti"), s("：", ":"), s("そうですか。", "Sou desu ka."), s("病院", "Byouin", "びょういん"), s("へ", "e"), s("行きましたか。", "ikimashita ka.", "いきましたか"),
      s("ラカ", "Raka"), s("：", ":"), s("はい。", "Hai."), s("医者", "Isha", "いしゃ"), s("に", "ni"), s("薬", "kusuri", "くすり"), s("を", "o"), s("もらいました。", "moraimashita."), s("そして、", "Soshite,"), s("母", "haha", "はは"), s("が", "ga"), s("花", "hana", "はな"), s("を", "o"), s("くれました。", "kuremashita."),
    ],
    questions: [
      {
        id: "choukai-n5-s4-u05-q1",
        type: "listening",
        prompt: {
          id: "Dari siapa Raka menerima obat?",
          en: "Who did Raka receive medicine from?",
        },
        options: [
          { id: "a", label: { id: "Dari dokter (医者)", en: "From the doctor" } },
          { id: "b", label: { id: "Dari ibu Siti", en: "From Siti's mother" } },
          { id: "c", label: { id: "Dari adik laki-lakinya", en: "From his younger brother" } },
          { id: "d", label: { id: "Dari pemilik toko bunga", en: "From the florist" } },
        ],
        answerOptionId: "a",
        explanation: {
          id: "Raka berkata 「医者に薬をもらいました」 (menerima obat dari dokter). Ibunya memberinya bunga (母が花をくれました).",
          en: "Raka says he received medicine from the doctor, while his mother gave him flowers.",
        },
      },
    ],
  },
  {
    id: "choukai-n5-s4-r01-review-check",
    title: {
      id: "Latihan Review Stage 4: Arah, Aturan & Keluarga",
      en: "Stage 4 Review Listening: Directions, Rules & Family",
    },
    context: {
      id: "Rangkuman percakapan singkat mengenai arah, izin, dan pemberian dari keluarga.",
      en: "A short wrap-up conversation combining directions, permission, and family giving.",
    },
    jlptLevel: "N5",
    tier: "free",
    sourceType: "original",
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s4-r01-review-check.mp3",
      transcript: {
        id: "Kenji: Raka, tolong belok kanan di lampu lalu lintas itu, lalu masuk ke pintu depan rumah sakit. Raka: Mengerti. Apakah di dalam boleh menggunakan telepon? Kenji: Tolong jangan dipakai di dalam. Setelah keluar, silakan hubungi kakak laki-lakimu.",
        en: "Kenji: Raka, please turn right at that traffic light and enter the front door of the hospital. Raka: Got it. May I use the phone inside? Kenji: Please don't use it inside. After exiting, please call your older brother.",
      },
    },
    ttsScript: {
      text: "ラカさん、あの しんごうを みぎへ まがって、びょういんの いりぐちから はいって ください。わかりました。なかで でんわを つかっても いいですか。なかでは つかわないで ください。でてから、おにいさんに でんわを して ください。",
      rate: 0.9,
    },
    segments: [
      s("ケンジ", "Kenji"), s("：", ":"), s("ラカさん、", "Raka-san,"), s("あの", "ano"), s("信号", "shingou", "しんごう"), s("を", "o"), s("右", "migi", "みぎ"), s("へ", "e"), s("曲がって、", "magatte,", "まがって"), s("病院", "byouin", "びょういん"), s("の", "no"), s("入口", "iriguchi", "いりぐち"), s("から", "kara"), s("入って", "haitte", "はいって"), s("ください。", "kudasai."),
      s("ラカ", "Raka"), s("：", ":"), s("分かりました。", "Wakarimashita.", "わかりました"), s("中", "Naka", "なか"), s("で", "de"), s("電話", "denwa", "でんわ"), s("を", "o"), s("使って", "tsukatte", "つかって"), s("もいいですか。", "mo ii desu ka."),
      s("ケンジ", "Kenji"), s("：", ":"), s("中", "Naka", "なか"), s("では", "de wa"), s("使わないで", "tsukawanaide", "つかわないで"), s("ください。", "kudasai."), s("出て", "Dete", "でて"), s("から、", "kara,"), s("お兄さん", "oniisan", "おにいさん"), s("に", "ni"), s("電話", "denwa", "でんわ"), s("を", "o"), s("して", "shite"), s("ください。", "kudasai."),
    ],
    questions: [
      {
        id: "choukai-n5-s4-r01-q1",
        type: "listening",
        prompt: {
          id: "Kapan Raka sebaiknya menelepon kakaknya?",
          en: "When should Raka call his older brother?",
        },
        options: [
          { id: "a", label: { id: "Di dalam ruang tunggu rumah sakit", en: "Inside the hospital waiting room" } },
          { id: "b", label: { id: "Setelah keluar dari rumah sakit", en: "After exiting the hospital" } },
          { id: "c", label: { id: "Sambil menyeberang jalan", en: "While crossing the street" } },
          { id: "d", label: { id: "Sebelum belok kanan", en: "Before turning right" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Kenji berkata 「中では使わないでください。出てから、お兄さんに電話をしてください」 (jangan pakai di dalam; telepon setelah keluar).",
          en: "Kenji asks Raka not to use the phone inside and to call after exiting.",
        },
      },
    ],
  },
];
