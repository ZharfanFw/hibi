import type { LearningUnit, TokenSegment } from "@/lib/content/schema";

const seg = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Stage 6 (n5-s6) — Siap Ujian JLPT N5
 * Focuses purely on exam skills (dokkai scanning, choukai traps, starOrder,
 * particle/conjugation traps, time management) without adding new vocabulary.
 * Capstone links directly into `exam-jlpt-n5-mini` → `exam-jlpt-n5-full`.
 */
export const N5_UNITS_S6: readonly LearningUnit[] = [
  {
    id: "n5-s6-u01-reading-listening-skills",
    slug: "reading-listening-skills",
    stageId: "n5-s6",
    unitKind: "study",
    order: 32,
    level: "N5",
    tier: "free",
    sourceType: "original",
    estimatedMinutes: 25,
    title: {
      id: "Strategi Dokkai & Choukai JLPT N5",
      en: "JLPT N5 Reading & Listening Strategies",
    },
    summary: {
      id: "Latih pemindaian cepat pengumuman, memo, dan jadwal (`dokkai`) serta deteksi jebakan perubahan jam, harga, angka, dan pembatalan (`choukai`) tanpa menambah tumpukan kosakata baru.",
      en: "Practice scanning notices, memos, and schedules (`dokkai`) and catching time, price, number, and cancellation traps (`choukai`) without piling on new vocabulary.",
    },
    canDo: {
      id: "Saya dapat memindai fakta kunci pada pengumuman/memo N5 serta menangkap perubahan akhir pada audio `choukai` tanpa terjebak informasi awal yang dibatalkan.",
      en: "I can scan key facts in N5 notices/memos and catch final changes in `choukai` audio without falling for canceled early details.",
    },
    storyOpener: {
      id: "Satu minggu menjelang simulasi JLPT N5, Kenji mengajak Raka, Siti, dan Haruka berlatih membaca papan pengumuman kampus serta mendengarkan jebakan klasik pada soal `choukai`.",
      en: "One week before the JLPT N5 mock exam, Kenji coaches Raka, Siti, and Haruka on scanning campus notices and catching classic `choukai` traps.",
    },
    prerequisiteUnitIds: ["n5-s5-r01-plain-bridge-check"],
    kanjiIds: [],
    coreVocabIds: [],
    bonusVocabIds: [],
    vocabIds: [],
    grammarIds: [
      "grammar-n5-kara-made",
      "grammar-n5-mae-ni",
      "grammar-n5-ato-de",
      "grammar-n5-te-kara",
      "grammar-n5-kedo-contrast",
      "grammar-n5-nai-de-kudasai",
    ],
    dialogues: [
      {
        id: "dlg-n5-s6-u01-polite",
        register: "polite",
        title: { id: "Konsultasi Strategi Choukai (Kenji — Sopan)", en: "Listening Strategy Check-In (Kenji — Polite)" },
        context: { id: "Kenji menanyakan kemajuan latihan mendengar Raka menjelang ujian.", en: "Kenji checks on Raka's listening prep before the exam." },
        audio: { url: "/audio/dialogues-n5/n5-s6-u01-polite.mp3" },
        turns: [
          {
            speaker: "Kenji",
            segments: [seg("ラカさん、", "Raka-san,"), seg("ちょうかいの", "choukai no"), seg("れんしゅうは", "renshuu wa"), seg("どうですか。", "dou desu ka.")],
            translation: { id: "Raka, bagaimana latihan choukai-mu?", en: "Raka, how is your listening practice going?" },
          },
          {
            speaker: "Raka",
            segments: [seg("すこし", "Sukoshi"), seg("むずかしいですが、", "muzukashii desu ga,"), seg("じかんや", "jikan ya"), seg("すうじの", "suuji no"), seg("かわるところを", "kawaru tokoro o"), seg("きくように", "kiku you ni"), seg("しています。", "shite imasu.")],
            translation: { id: "Agak sulit sih, tetapi saya berusaha fokus mendengarkan bagian waktu dan angka yang berubah.", en: "It's a bit tricky, but I try to listen carefully for where times and numbers change." },
          },
        ],
      },
      {
        id: "dlg-n5-s6-u01-casual",
        register: "casual",
        title: { id: "Obrolan Persiapan Choukai (Haruka — Kasual)", en: "Listening Prep Chat (Haruka — Casual)" },
        context: { id: "Haruka menanyakan hal yang sama dalam ragam santai.", en: "Haruka asks the same question casually." },
        audio: { url: "/audio/dialogues-n5/n5-s6-u01-casual.mp3" },
        turns: [
          {
            speaker: "Haruka",
            segments: [seg("ラカ、", "Raka,"), seg("ちょうかいの", "choukai no"), seg("れんしゅう、", "renshuu,"), seg("どう？", "dou?")],
            translation: { id: "Raka, latihan choukai-mu gimana?", en: "Raka, how's listening practice going?" },
          },
          {
            speaker: "Raka",
            segments: [seg("ちょっと", "Chotto"), seg("むずかしいけど、", "muzukashii kedo,"), seg("さいごの", "saigo no"), seg("へんこうを", "henkou o"), seg("しっかり", "shikkari"), seg("きくように", "kiku you ni"), seg("してるよ。", "shiteru yo.")],
            translation: { id: "Lumayan sulit, tapi aku berusaha menangkap perubahan terakhirnya dengan jeli.", en: "A bit tough, but I'm making sure to catch the final change." },
          },
        ],
      },
    ],
    dokkaiIds: ["dokkai-n5-s6-u01-station-notice", "dokkai-n5-exam-notice-class"],
    choukaiIds: ["choukai-n5-s6-u01-time-change-trap"],
    cultureNote: {
      id: "Dalam `choukai` JLPT N5, jawaban hampir selalu berada SETELAH kata pembelok seperti でも, じゃなくて, ではなく, やっぱり, atau かわります. Catat angka pertama hanya sebagai perbandingan—jangan langsung dilingkari!",
      en: "In JLPT N5 `choukai`, the true answer almost always comes AFTER pivot words like でも, じゃなくて, ではなく, やっぱり, or かわります. Never lock in the first number you hear!",
    },
    miniCheck: [
      {
        id: "n5-s6-u01-mc-q1",
        type: "reading",
        prompt: {
          id: "Papan pengumuman menulis: 「あしたの かいぎは 10じ ではなく、10じはん から です。」 Jam berapa rapat dimulai?",
          en: "A notice reads: 「あしたの かいぎは 10じ ではなく、10じはん から です。」 When does the meeting start?",
        },
        options: [
          { id: "a", label: { id: "10.00", en: "10:00" } },
          { id: "b", label: { id: "10.30", en: "10:30" } },
          { id: "c", label: { id: "09.30", en: "9:30" } },
          { id: "d", label: { id: "11.00", en: "11:00" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Pola 「AではなくB」 berarti 'bukan A, melainkan B'. Jadi 10.00 (a) adalah jebakan awal, sedangkan jawabannya 10.30 (b).",
          en: "「AではなくB」 means 'not A, rather B'. 10:00 is the canceled time; 10:30 is correct.",
        },
      },
      {
        id: "n5-s6-u01-mc-q2",
        type: "reading",
        prompt: {
          id: "Memo menulis: 「3じ までに この しりょうを さとうさんに わたして ください。」 Apa arti 3じ までに?",
          en: "A memo says: 「3じ までに この しりょうを さとうさんに わたして ください。」 What does 3じ までに mean?",
        },
        options: [
          { id: "a", label: { id: "Tepat pukul 15.00 saja", en: "Only at 3:00 sharp" } },
          { id: "b", label: { id: "Setelah pukul 15.00", en: "After 3:00" } },
          { id: "c", label: { id: "Paling lambat pukul 15.00 (sebelum batas waktu)", en: "By 3:00 at the latest (deadline)" } },
          { id: "d", label: { id: "Selama 3 jam terus-menerus", en: "Continuously for 3 hours" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "までに menandai batas akhir (deadline). Jangan tertukar dengan まで (durasi sampai titik waktu tanpa arti 'paling lambat').",
          en: "までに marks a deadline ('by'), unlike まで which marks duration ('until').",
        },
      },
      {
        id: "n5-s6-u01-mc-q3",
        type: "reading",
        prompt: {
          id: "Di jadwal tertulis: 「月・水・金：9:00〜17:00 ｜ 火・木：10:00〜15:00 ｜ 土・日：休み」. Kapan perpustakaan buka pukul 09.15?",
          en: "Schedule: 「Mon/Wed/Fri: 9:00–17:00 | Tue/Thu: 10:00–15:00 | Sat/Sun: Closed」. When is it open at 9:15?",
        },
        options: [
          { id: "a", label: { id: "Selasa dan Kamis", en: "Tuesday and Thursday" } },
          { id: "b", label: { id: "Sabtu dan Minggu", en: "Saturday and Sunday" } },
          { id: "c", label: { id: "Senin, Rabu, dan Jumat", en: "Monday, Wednesday, and Friday" } },
          { id: "d", label: { id: "Setiap hari", en: "Every day" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "月・水・金 (Senin, Rabu, Jumat) buka mulai pukul 09.00. Selasa/Kamis (火・木) baru buka pukul 10.00 sehingga 09.15 masih tutup.",
          en: "Only Mon/Wed/Fri (月・水・金) open at 9:00; Tue/Thu open at 10:00.",
        },
      },
      {
        id: "n5-s6-u01-mc-q4",
        type: "listening",
        prompt: {
          id: "Dengarkan audio perubahan janji Haruka & Raka. Pukul berapa Haruka menunggu di stasiun?",
          en: "Listen to Haruka & Raka changing plans. What time does Haruka wait at the station?",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s6-u01-time-change-trap.mp3" },
        options: [
          { id: "a", label: { id: "14.00", en: "2:00 PM" } },
          { id: "b", label: { id: "14.20", en: "2:20 PM" } },
          { id: "c", label: { id: "14.50", en: "2:50 PM" } },
          { id: "d", label: { id: "15.10", en: "3:10 PM" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Jam awal 14.00 dan 14.30 dibatalkan. Kesepakatan akhir: film 15.00 dan bertemu 「さんじ じゅっぷん まえ」 (14.50).",
          en: "2:00 and 2:30 are canceled; they agree to meet 10 minutes before 3:00 (2:50 PM).",
        },
      },
      {
        id: "n5-s6-u01-mc-q5",
        type: "reading",
        prompt: {
          id: "Pengumuman: 「きょうの バスは みなみぐち から ではなく、きたぐち から でます。」 Apa yang harus dicari terlebih dahulu?",
          en: "Notice: 「きょうの バスは みなみぐち から ではなく、きたぐち から でます。」 Which exit should you head to?",
        },
        options: [
          { id: "a", label: { id: "Pintu Selatan (みなみぐち)", en: "South Exit" } },
          { id: "b", label: { id: "Pintu Utara (きたぐち)", en: "North Exit" } },
          { id: "c", label: { id: "Pintu Timur (ひがしぐち)", en: "East Exit" } },
          { id: "d", label: { id: "Pintu Barat (にしぐち)", en: "West Exit" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "みなみぐち (Selatan) diikuti ではなく yang membatalkan pilihan itu; tujuan yang benar adalah きたぐち (Utara).",
          en: "ではなく cancels South Exit (みなみぐち), leaving North Exit (きたぐち).",
        },
      },
      {
        id: "n5-s6-u01-mc-q6",
        type: "situation",
        prompt: {
          id: "Di soal `choukai`, pembicara berkata 「500えん です… あ、すみません、600えん でした。」 Angka mana yang paling aman dipilih?",
          en: "In `choukai`, a speaker says 「500えん です… あ、すみません、600えん でした。」 Which price is correct?",
        },
        options: [
          { id: "a", label: { id: "500 yen", en: "500 yen" } },
          { id: "b", label: { id: "600 yen", en: "600 yen" } },
          { id: "c", label: { id: "1.100 yen", en: "1,100 yen" } },
          { id: "d", label: { id: "100 yen", en: "100 yen" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "あ、すみません menandakan koreksi langsung. Angka 600 yen menggantikan 500 yen; jangan menjumlahkan keduanya menjadi 1.100 yen.",
          en: "あ、すみません signals a correction; 600 yen replaces 500 yen.",
        },
      },
      {
        id: "n5-s6-u01-mc-q7",
        type: "reading",
        prompt: {
          id: "Saat membaca teks pengumuman panjang di JLPT N5, urutan strategi yang paling hemat waktu adalah...",
          en: "When reading a long JLPT N5 notice under time pressure, what is the best strategy?",
        },
        options: [
          { id: "a", label: { id: "Terjemahkan setiap kata satu per satu ke bahasa Indonesia dari awal sampai akhir", en: "Translate every word literally from start to finish" } },
          { id: "b", label: { id: "Baca pertanyaannya dulu, lalu pindai tanggal, jam, tempat, dan kata pembelok (ではなく/ただし)", en: "Read the question first, then scan dates, times, places, and pivot words" } },
          { id: "c", label: { id: "Lewati semua soal yang memuat angka karena biasanya tidak penting", en: "Skip all questions with numbers" } },
          { id: "d", label: { id: "Selalu pilih opsi yang memuat angka paling pertama disebut di teks", en: "Always pick the first number mentioned" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Membaca pertanyaan lebih dulu membantu mata langsung mencari fakta target dan kata perubahan (ではなく, かわります) sehingga waktu tidak habis.",
          en: "Reading the question first lets you scan directly for target facts and pivot words without wasting minutes.",
        },
      },
      {
        id: "n5-s6-u01-mc-q8",
        type: "grammar",
        prompt: {
          id: "Susun kalimat pengumuman berikut sesuai tanda ★: 「きょうは ___ ___ ★ ___ です。」",
          en: "Arrange for the ★ slot: 「きょうは ___ ___ ★ ___ です。」",
        },
        options: [
          { id: "a", label: { id: "205きょうしつ", en: "205きょうしつ" } },
          { id: "b", label: { id: "ではなく", en: "ではなく" } },
          { id: "c", label: { id: "101きょうしつ", en: "101きょうしつ" } },
          { id: "d", label: { id: "に かわりました", en: "に かわりました" } },
        ],
        starOrder: {
          prefix: "きょうは",
          starSlotIndex: 2,
          correctOrderOptionIds: ["c", "b", "a", "d"],
          suffix: "。",
        },
        answerOptionId: "a",
        explanation: {
          id: "Urutan utuh: 「きょうは 101きょうしつ ではなく 205きょうしつ に かわりました。」 Slot ke-3 (★) adalah 205きょうしつ (a).",
          en: "Full order: 「きょうは 101きょうしつ ではなく 205きょうしつ に かわりました。」 The ★ slot is (a).",
        },
      },
    ],
  },
  {
    id: "n5-s6-u02-grammar-star-strategy",
    slug: "grammar-star-strategy",
    stageId: "n5-s6",
    unitKind: "study",
    order: 33,
    level: "N5",
    tier: "free",
    sourceType: "original",
    estimatedMinutes: 25,
    title: {
      id: "Strategi StarOrder, Jebakan Partikel & Waktu",
      en: "StarOrder, Particle Traps & Time Pacing",
    },
    summary: {
      id: "Kuasai teknik mengunci pasangan partikel-predikat pada soal ★ (`starOrder`), bedakan jebakan partikel/konjugasi N5 tersering, dan siapkan ritme waktu sebelum mencoba `exam-jlpt-n5-mini`.",
      en: "Master locking particle-predicate pairs in ★ (`starOrder`) puzzles, distinguish top N5 particle/conjugation traps, and build pacing before `exam-jlpt-n5-mini`.",
    },
    canDo: {
      id: "Saya dapat memecahkan soal susun kalimat ★ dengan metode pasangan partikel dan menghindari jebakan konjugasi N5 di bawah batas waktu simulasi.",
      en: "I can solve ★ sentence-ordering puzzles using particle pairing and avoid common N5 conjugation traps under exam pacing.",
    },
    storyOpener: {
      id: "Raka sering kehabisan waktu di bagian susun kalimat bintang (★). Kenji menunjukkan trik tiga langkah: cek ujung belakang kalimat dulu, pasangkan partikel dengan kata kerja, lalu isi ★ terakhir.",
      en: "Raka used to lose time on star-order (★) items. Kenji shares a three-step trick: check the sentence ending first, pair particles with verbs, then read the ★ slot.",
    },
    prerequisiteUnitIds: ["n5-s6-u01-reading-listening-skills"],
    kanjiIds: [],
    coreVocabIds: [],
    bonusVocabIds: [],
    vocabIds: [],
    grammarIds: [
      "grammar-n5-wa-desu",
      "grammar-n5-de-place",
      "grammar-n5-ni-iku",
      "grammar-n5-wo-verb",
      "grammar-n5-plain-form-verbs",
      "grammar-n5-te-kara",
      "grammar-n5-mae-ni",
      "grammar-n5-nakereba-narimasen",
      "grammar-n5-nakute-mo-ii",
    ],
    dialogues: [
      {
        id: "dlg-n5-s6-u02-polite",
        register: "polite",
        title: { id: "Trik Soal Bintang ★ (Kenji — Sopan)", en: "Star-Order Trick (Kenji — Polite)" },
        context: { id: "Raka bertanya bagaimana cara tercepat mengerjakan soal susun kalimat ★.", en: "Raka asks Kenji for the fastest way to tackle ★ questions." },
        audio: { url: "/audio/dialogues-n5/n5-s6-u02-polite.mp3" },
        turns: [
          {
            speaker: "Raka",
            segments: [seg("ケンジさん、", "Kenji-san,"), seg("ほし", "hoshi"), seg("もんだいは", "mondai wa"), seg("どうやって", "dou yatte"), seg("といたら", "toitara"), seg("いいですか。", "ii desu ka.")],
            translation: { id: "Kenji, bagaimana cara mengerjakan soal bintang (★)?", en: "Kenji, how should I solve the star questions?" },
          },
          {
            speaker: "Kenji",
            segments: [seg("まず", "Mazu"), seg("どうしと", "doushi to"), seg("じょしの", "joshi no"), seg("くみあわせを", "kumiawase o"), seg("みつけて、", "mitsukete,"), seg("うしろから", "ushiro kara"), seg("ならべてみてください。", "narabete mite kudasai.")],
            translation: { id: "Pertama temukan pasangan kata kerja dan partikelnya, lalu coba susun dari belakang.", en: "First find verb-particle pairs, then try ordering from the end." },
          },
        ],
      },
      {
        id: "dlg-n5-s6-u02-casual",
        register: "casual",
        title: { id: "Trik Soal Bintang ★ (Haruka — Kasual)", en: "Star-Order Trick (Haruka — Casual)" },
        context: { id: "Tips yang sama dari Haruka dengan gaya santai.", en: "Same tip shared casually by Haruka." },
        audio: { url: "/audio/dialogues-n5/n5-s6-u02-casual.mp3" },
        turns: [
          {
            speaker: "Raka",
            segments: [seg("ハルカ、", "Haruka,"), seg("ならべかえの", "narabekae no"), seg("もんだい、", "mondai,"), seg("コツ", "kotsu"), seg("ある？", "aru?")],
            translation: { id: "Haruka, ada trik buat soal menyusun kalimat nggak?", en: "Haruka, any trick for sentence ordering?" },
          },
          {
            speaker: "Haruka",
            segments: [seg("まず", "Mazu"), seg("じょしと", "joshi to"), seg("どうしの", "doushi no"), seg("ペアを", "pea o"), seg("きめると、", "kimeru to,"), seg("すぐ", "sugu"), seg("わかるよ。", "wakaru yo.")],
            translation: { id: "Tentukan dulu pasangan partikel dan kata kerjanya, pasti langsung ketahuan.", en: "Lock in the particle-verb pairs first and it clicks right away." },
          },
        ],
      },
    ],
    dokkaiIds: ["dokkai-n5-s6-u02-exam-checklist-memo", "dokkai-n5-exam-memo-workplace"],
    choukaiIds: ["choukai-n5-s6-u02-price-cancel-trap"],
    cultureNote: {
      id: "Target ritme ujian JLPT N5: Bahasa (Moji-Goi) ±20 menit → Tata Bahasa & Bacaan (Bunpou-Dokkai) ±40 menit (prioritaskan 1–2 menit per `starOrder`, jangan macet di satu nomor!) → Mendengar (`choukai`) ±30 menit. Mulai latihan dengan `exam-jlpt-n5-mini` dulu sebelum `exam-jlpt-n5-full`.",
      en: "JLPT N5 pacing guide: Vocab ~20 min → Grammar & Reading ~40 min (cap `starOrder` at 1–2 min so you never stall!) → Listening ~30 min. Start with `exam-jlpt-n5-mini` before `exam-jlpt-n5-full`.",
    },
    miniCheck: [
      {
        id: "n5-s6-u02-mc-q1",
        type: "grammar",
        prompt: {
          id: "Susun kalimat sesuai tanda ★: 「としょかん ___ ___ ★ ___。」",
          en: "Arrange for the ★ slot: 「としょかん ___ ___ ★ ___。」",
        },
        options: [
          { id: "a", label: { id: "で", en: "で" } },
          { id: "b", label: { id: "ほんを", en: "ほんを" } },
          { id: "c", label: { id: "よんで", en: "よんで" } },
          { id: "d", label: { id: "います", en: "います" } },
        ],
        starOrder: {
          prefix: "としょかん",
          starSlotIndex: 2,
          correctOrderOptionIds: ["a", "b", "c", "d"],
          suffix: "。",
        },
        answerOptionId: "c",
        explanation: {
          id: "Urutan utuh: 「としょかん で ほんを よんで います。」 Tempat aktivitas memakai で, objek memakai を, dan predikat diakhiri 〜ています. Slot ★ = よんで (c).",
          en: "Full order: 「としょかん で ほんを よんで います。」 Activity place takes で, object takes を, predicate ends with 〜ています. ★ = (c).",
        },
      },
      {
        id: "n5-s6-u02-mc-q2",
        type: "grammar",
        prompt: {
          id: "Susun kalimat sesuai tanda ★: 「ねる ___ ___ ★ ___。」",
          en: "Arrange for the ★ slot: 「ねる ___ ___ ★ ___。」",
        },
        options: [
          { id: "a", label: { id: "まえに", en: "まえに" } },
          { id: "b", label: { id: "はを", en: "はを" } },
          { id: "c", label: { id: "みがいて", en: "みがいて" } },
          { id: "d", label: { id: "ください", en: "ください" } },
        ],
        starOrder: {
          prefix: "ねる",
          starSlotIndex: 1,
          correctOrderOptionIds: ["a", "b", "c", "d"],
          suffix: "。",
        },
        answerOptionId: "b",
        explanation: {
          id: "Bentuk kamus ねる langsung berpasangan dengan まえに. Setelah itu はを みがいて ください. Slot ke-2 (★) adalah はを (b).",
          en: "Dictionary form ねる pairs directly with まえに, followed by はを みがいて ください. The ★ slot is (b).",
        },
      },
      {
        id: "n5-s6-u02-mc-q3",
        type: "grammar",
        prompt: {
          id: "Pilih kalimat yang BENAR untuk menyatakan tempat aktivitas berlangsung:",
          en: "Choose the CORRECT sentence marking where an activity takes place:",
        },
        options: [
          { id: "a", label: { id: "えきに コーヒーを のみます。", en: "えきに コーヒーを のみます。" } },
          { id: "b", label: { id: "えきで コーヒーを のみます。", en: "えきで コーヒーを のみます。" } },
          { id: "c", label: { id: "えきを コーヒーを のみます。", en: "えきを コーヒーを のみます。" } },
          { id: "d", label: { id: "えきへ コーヒーを のみます。", en: "えきへ コーヒーを のみます。" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Aktivitas (minum kopi) berlangsung DI lokasi, sehingga wajib memakai で. に dipakai untuk keberadaan (あります/います) atau tujuan pindah.",
          en: "Active actions take で for location; に is for existence or destination.",
        },
      },
      {
        id: "n5-s6-u02-mc-q4",
        type: "grammar",
        prompt: {
          id: "Pilih bentuk yang tepat untuk: 「Besok libur, jadi TIDAK PERLU bangun pagi.」",
          en: "Choose the right form for: 'Tomorrow is a day off, so you DO NOT HAVE TO wake up early.'",
        },
        options: [
          { id: "a", label: { id: "はやく おきなければなりません。", en: "はやく おきなければなりません。" } },
          { id: "b", label: { id: "はやく おきてはいけません。", en: "はやく おきてはいけません。" } },
          { id: "c", label: { id: "はやく おきなくてもいいです。", en: "はやく おきなくてもいいです。" } },
          { id: "d", label: { id: "はやく おきたことがあります。", en: "はやく おきたことがあります。" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "〜なくてもいい berarti 'tidak perlu/tidak wajib'. Pengecoh (a) berarti 'harus', (b) berarti 'dilarang', dan (d) berarti 'pernah'.",
          en: "〜なくてもいい means 'don't have to'. (a) is 'must', (b) is 'must not', (d) is 'have done before'.",
        },
      },
      {
        id: "n5-s6-u02-mc-q5",
        type: "grammar",
        prompt: {
          id: "Bentuk lampau biasa (普通形) yang tepat untuk 「たべませんでした」 adalah...",
          en: "The plain past-negative form of 「たべませんでした」 is...",
        },
        options: [
          { id: "a", label: { id: "たべないた", en: "たべないた" } },
          { id: "b", label: { id: "たべなかった", en: "たべなかった" } },
          { id: "c", label: { id: "たべない", en: "たべない" } },
          { id: "d", label: { id: "たべた", en: "たべた" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Negatif lampau biasa mengubah 〜ない → 〜なかった (たべない → たべなかった). Bentuk 〜ないた (a) tidak ada dalam bahasa Jepang.",
          en: "Plain past-negative changes 〜ない to 〜なかった. (a) is ungrammatical.",
        },
      },
      {
        id: "n5-s6-u02-mc-q6",
        type: "listening",
        prompt: {
          id: "Dengarkan dialog kafe Miki & Kenji. Berapa total harga AKHIR yang dibayar Miki?",
          en: "Listen to Miki & Kenji at the cafe. What is the FINAL total Miki pays?",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s6-u02-price-cancel-trap.mp3" },
        options: [
          { id: "a", label: { id: "300 yen", en: "300 yen" } },
          { id: "b", label: { id: "400 yen", en: "400 yen" } },
          { id: "c", label: { id: "700 yen", en: "700 yen" } },
          { id: "d", label: { id: "1.000 yen", en: "1,000 yen" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Harga awal 1.000 yen (2 kopi + 1 sandwich) dibatalkan satu kopi menjadi 700 yen (ななひゃくえん).",
          en: "The original 1,000 yen drops to 700 yen after Miki changes to just one coffee.",
        },
      },
      {
        id: "n5-s6-u02-mc-q7",
        type: "grammar",
        prompt: {
          id: "Susun kalimat pendapat sesuai tanda ★: 「わたしは ___ ___ ★ ___。」",
          en: "Arrange for the ★ slot: 「わたしは ___ ___ ★ ___。」",
        },
        options: [
          { id: "a", label: { id: "にほんごが", en: "にほんごが" } },
          { id: "b", label: { id: "おもしろい", en: "おもしろい" } },
          { id: "c", label: { id: "と", en: "と" } },
          { id: "d", label: { id: "おもいます", en: "おもいます" } },
        ],
        starOrder: {
          prefix: "わたしは",
          starSlotIndex: 2,
          correctOrderOptionIds: ["a", "b", "c", "d"],
          suffix: "。",
        },
        answerOptionId: "c",
        explanation: {
          id: "Urutan utuh: 「わたしは にほんごが おもしろい と おもいます。」 Kata sifat -i langsung bertemu と tanpa だ. Slot ke-3 (★) = と (c).",
          en: "Full order: 「わたしは にほんごが おもしろい と おもいます。」 An i-adjective attaches directly to と without だ. ★ = (c).",
        },
      },
      {
        id: "n5-s6-u02-mc-q8",
        type: "situation",
        prompt: {
          id: "Saat mengerjakan bagian Tata Bahasa & Bacaan, kamu macet 3 menit pada satu soal ★. Langkah terbaik adalah...",
          en: "During Grammar & Reading, you get stuck for 3 minutes on one ★ question. What is the best move?",
        },
        options: [
          { id: "a", label: { id: "Terus bertahan sampai yakin 100% walaupun sisa soal tidak terbaca", en: "Keep staring until 100% sure even if you skip the rest" } },
          { id: "b", label: { id: "Tandai pilihan terbaik sementara, lanjutkan ke soal bacaan/tata bahasa berikutnya, lalu kembali jika ada sisa waktu", en: "Pick your best guess, move on to protect time, and revisit later" } },
          { id: "c", label: { id: "Kosongkan lembar jawaban dan langsung keluar ruangan", en: "Leave it blank and quit early" } },
          { id: "d", label: { id: "Mulai mengerjakan soal mendengarkan lebih dulu", en: "Jump ahead to the listening section" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Di JLPT tidak ada pengurangan nilai untuk jawaban salah, jadi lebih baik menandai tebakan terbaik dan menjaga waktu untuk soal lain yang lebih pasti.",
          en: "JLPT has no penalty for wrong answers—always mark a best guess and keep moving to maximize score.",
        },
      },
    ],
  },
  {
    id: "n5-s6-r01-n5-capstone",
    slug: "n5-capstone",
    stageId: "n5-s6",
    unitKind: "review",
    order: 34,
    level: "N5",
    tier: "free",
    sourceType: "original",
    estimatedMinutes: 30,
    title: {
      id: "Capstone Review Unit: Peta Besar JLPT N5 & Checklist Ujian",
      en: "Capstone Review: Complete JLPT N5 Map & Exam Checklist",
    },
    summary: {
      id: "Rangkuman menyeluruh Stage 0–6, daftar jebakan utama JLPT N5, dan checklist kesiapan yang mengarahkan langsung ke `/exams/exam-jlpt-n5-mini` → `/exams/exam-jlpt-n5-full`.",
      en: "Full Stage 0–6 summary, top JLPT N5 traps, and readiness checklist linking straight into `/exams/exam-jlpt-n5-mini` → `/exams/exam-jlpt-n5-full`.",
    },
    canDo: {
      id: "Saya telah menyelesaikan seluruh peta belajar JLPT N5 (Stage 0–6) dan siap memulai simulasi `exam-jlpt-n5-mini` lalu `exam-jlpt-n5-full`.",
      en: "I have completed the full JLPT N5 roadmap (Stages 0–6) and am ready to take `exam-jlpt-n5-mini` followed by `exam-jlpt-n5-full`.",
    },
    storyOpener: {
      id: "Malam sebelum ujian simulasi penuh, Raka, Siti, Haruka, Kenji, dan Miki berkumpul untuk mencentang peta besar N5 terakhir mereka. Besok waktunya membuktikan semuanya di `exam-jlpt-n5-mini` dan `exam-jlpt-n5-full`!",
      en: "The night before the full mock exam, Raka, Siti, Haruka, Kenji, and Miki gather to check off their complete N5 roadmap. Tomorrow it's time for `exam-jlpt-n5-mini` and `exam-jlpt-n5-full`!",
    },
    prerequisiteUnitIds: ["n5-s6-u02-grammar-star-strategy"],
    kanjiIds: [],
    coreVocabIds: [],
    bonusVocabIds: [],
    vocabIds: [],
    grammarIds: [
      "grammar-n5-wa-desu",
      "grammar-n5-no",
      "grammar-n5-ga-arimasu-imasu",
      "grammar-n5-de-place",
      "grammar-n5-ni-iku",
      "grammar-n5-wo-verb",
      "grammar-n5-i-adj",
      "grammar-n5-na-adj",
      "grammar-n5-te-kara",
      "grammar-n5-mae-ni",
      "grammar-n5-ato-de",
      "grammar-n5-plain-form-verbs",
      "grammar-n5-to-omoimasu",
      "grammar-n5-nakereba-narimasen",
      "grammar-n5-nakute-mo-ii",
      "grammar-n5-hou-ga-ii",
      "grammar-n5-tsumori",
    ],
    dokkaiIds: ["dokkai-n5-s6-r01-exam-day-memo", "dokkai-n5-exam-route-info"],
    choukaiIds: ["choukai-n5-s6-r01-capstone-notice"],
    cultureNote: {
      id: "Langkah berikutnya setelah Capstone: (1) Kerjakan `/exams/exam-jlpt-n5-mini` dalam mode Latihan untuk memanaskan ritme & audio. (2) Tinjau kesalahan di Bank Soal Salah. (3) Tantang diri di `/exams/exam-jlpt-n5-full` dengan mode Ujian ketat (romaji & furigana non-resmi OFF).",
      en: "Next steps after the Capstone: (1) Take `/exams/exam-jlpt-n5-mini` in Practice mode to warm up timing and audio. (2) Review misses in your Wrong Answer Bank. (3) Attempt `/exams/exam-jlpt-n5-full` in strict Exam mode.",
    },
    reviewSummary: {
      patternMap: [
        {
          id: "Stage 0–1 (Aksara & Identitas) — Mora/vokal panjang/っ, hiragana & katakana, 〜は〜です, 〜の〜, angka/harga/jam/tanggal.",
          en: "Stages 0–1 (Script & Identity) — Mora/long vowels/っ, hiragana & katakana, 〜は〜です, 〜の〜, numbers/prices/time/dates.",
        },
        {
          id: "Stage 2–3 (Ruang, Sifat & Perbandingan) — あります/います, partikel に/で/へ/を, kata sifat い/な + lampau, 〜より〜のほうが, 〜たい/〜ましょう.",
          en: "Stages 2–3 (Space, Adjectives & Comparison) — あります/います, に/で/へ/を, い/な adjectives & past tense, 〜より〜のほうが, 〜たい/〜ましょう.",
        },
        {
          id: "Stage 4 (Sambungan 〜て & Keluarga) — Konjugasi 〜て (Grup 1/2/3), 〜ています, 〜てもいい / 〜てはいけない / 〜ないでください, あげる/もらう/くれる.",
          en: "Stage 4 (Te-Form & Family) — 〜て conjugation, 〜ています, permission/prohibition/negative requests, あげる/もらう/くれる.",
        },
        {
          id: "Stage 5 (Bentuk Biasa & Bridge N5→N4) — 普通形, 前に/てから/後で/ながら, 〜と思う/〜んです/〜たり〜たり/〜たことがある, なければならない/なくてもいい/ほうがいい/つもり.",
          en: "Stage 5 (Plain Form & Bridges) — Plain form, time connectors, opinions/experience, obligation/advice/intent bridges.",
        },
        {
          id: "Stage 6 Checklist → Ujian — ☐ Tuntas Stage 0–6 ☐ Skor mini-check ≥70% ☐ Coba exam-jlpt-n5-mini (/exams/exam-jlpt-n5-mini) ☐ Tinjau Bank Soal Salah ☐ Simulasi penuh exam-jlpt-n5-full (/exams/exam-jlpt-n5-full).",
          en: "Stage 6 Exam Checklist — ☐ Finish Stages 0–6 ☐ Score ≥70% on mini-checks ☐ Take exam-jlpt-n5-mini (/exams/exam-jlpt-n5-mini) ☐ Clear Wrong Answer Bank ☐ Take exam-jlpt-n5-full (/exams/exam-jlpt-n5-full).",
        },
      ],
      confusedPairs: [
        {
          title: { id: "Partikel Inti: に vs で vs へ vs を", en: "Core Particles: に vs で vs へ vs を" },
          items: [
            { id: "○ へやに います (lokasi ada) ｜ としょかんで べんきょうします (tempat aksi)", en: "○ に existence | で action place" },
            { id: "○ えきへ/に いきます (arah/tujuan) ｜ ほんを よみます (objek langsung)", en: "○ へ/に destination | を direct object" },
          ],
          tip: {
            id: "Cek kata kerjanya dulu: ada/diam → に; aksi aktif → で; objek → を.",
            en: "Check the verb first: static existence → に; action → で; object → を.",
          },
        },
        {
          title: { id: "Urutan Waktu: 前に vs てから vs 後で", en: "Time Order: 前に vs てから vs 後で" },
          items: [
            { id: "○ たべる まえに (sebelum) ｜ たべてから (setelah selesai) ｜ たべた あとで (sesudah)", en: "○ V-dict 前に | V-te から | V-ta 後で" },
            { id: "× たべた まえに / たべる あとで", en: "× V-ta 前に / V-dict 後で" },
          ],
          tip: {
            id: "Kunci bentuk kata kerja sebelum penghubung: kamus→まえに, 〜て→から, 〜た→あとで.",
            en: "Match verb tense before each connector.",
          },
        },
        {
          title: { id: "Aturan & Kewajiban: なければならない vs なくてもいい vs てはいけない", en: "Rules: Must vs Don't Have To vs Must Not" },
          items: [
            { id: "○ いかなくてもいい (tidak wajib) ｜ いってはいけない (dilarang keras)", en: "○ no obligation | forbidden" },
            { id: "○ いかなければならない (wajib/harus)", en: "○ obligation / must" },
          ],
          tip: {
            id: "Bedakan tegas antara 'tidak wajib' (なくてもいい) dan 'dilarang' (てはいけない).",
            en: "Never confuse 'not required' with 'prohibited'.",
          },
        },
        {
          title: { id: "Kata Sifat: い-adj vs な-adj (Lampau & Negatif)", en: "Adjectives: い-adj vs な-adj" },
          items: [
            { id: "○ おいしかった / おいしくない (tanpa でした・じゃありません pada bentuk biasa)", en: "○ i-adj conjugates directly" },
            { id: "○ しずかでした / しずかじゃないです (な-adj ikut pola kata benda)", en: "○ na-adj acts like nouns" },
          ],
          tip: {
            id: "Jangan pernah tempel だ setelah い-adj (× おいしいだ).",
            en: "Never attach だ after an i-adjective.",
          },
        },
        {
          title: { id: "Jebakan Choukai & Dokkai: Awal vs Perubahan Akhir", en: "Listening & Reading Trap: Initial vs Final Detail" },
          items: [
            { id: "○ Fokus setelah でも / じゃなくて / ではなく / やっぱり / かわります", en: "○ Answer comes after pivot words" },
            { id: "× Langsung memilih angka/jam/ruang pertama yang terdengar", en: "× Locking in the first detail mentioned" },
          ],
          tip: {
            id: "Catat singkat semua angka yang disebut, lalu coret angka yang dibatalkan.",
            en: "Jot down numbers briefly and cross out canceled ones.",
          },
        },
      ],
    },
    miniCheck: [
      {
        id: "n5-s6-r01-mc-q1",
        type: "grammar",
        prompt: { id: "「わたしは まいにち でんしゃ（　）かいしゃへ いきます。」", en: "「わたしは まいにち でんしゃ（　）かいしゃへ いきます。」" },
        options: [
          { id: "a", label: { id: "に", en: "に" } },
          { id: "b", label: { id: "で", en: "で" } },
          { id: "c", label: { id: "を", en: "を" } },
          { id: "d", label: { id: "が", en: "が" } },
        ],
        answerOptionId: "b",
        explanation: { id: "Alat transportasi memakai partikel で (でんしゃで). を dipakai untuk objek langsung atau titik turun (でんしゃを おりる).", en: "Means of transport takes で." },
      },
      {
        id: "n5-s6-r01-mc-q2",
        type: "grammar",
        prompt: { id: "「あそこに いぬが（　）。」", en: "「あそこに いぬが（　）。」" },
        options: [
          { id: "a", label: { id: "あります", en: "あります" } },
          { id: "b", label: { id: "います", en: "います" } },
          { id: "c", label: { id: "します", en: "します" } },
          { id: "d", label: { id: "なります", en: "なります" } },
        ],
        answerOptionId: "b",
        explanation: { id: "いぬ (anjing) adalah makhluk hidup sehingga wajib memakai います; あります khusus benda mati.", en: "Living beings like dogs take います, not あります." },
      },
      {
        id: "n5-s6-r01-mc-q3",
        type: "grammar",
        prompt: { id: "「きのうは てんきが よく（　）、とても さむかったです。」", en: "「きのうは てんきが よく（　）、とても さむかったです。」" },
        options: [
          { id: "a", label: { id: "なかったです", en: "なかったです" } },
          { id: "b", label: { id: "ありませんでした", en: "ありませんでした" } },
          { id: "c", label: { id: "じゃなかったです", en: "じゃなかったです" } },
          { id: "d", label: { id: "ないでした", en: "ないでした" } },
        ],
        answerOptionId: "a",
        explanation: { id: "いい berubah menjadi stem よく〜 untuk negatif/lampau: よくなかったです. Bentuk (c) dan (d) tidak baku.", en: "いい becomes よくなかったです in the past negative." },
      },
      {
        id: "n5-s6-r01-mc-q4",
        type: "grammar",
        prompt: { id: "「てを あらって（　）、ごはんを たべて ください。」", en: "「てを あらって（　）、ごはんを たべて ください。」" },
        options: [
          { id: "a", label: { id: "まえに", en: "まえに" } },
          { id: "b", label: { id: "あとで", en: "あとで" } },
          { id: "c", label: { id: "から", en: "から" } },
          { id: "d", label: { id: "ながら", en: "ながら" } },
        ],
        answerOptionId: "c",
        explanation: { id: "Bentuk 〜て diikuti から (〜てから = setelah melakukan). まえに butuh bentuk kamus; あとで butuh 〜た.", en: "〜て pairs with から to mean 'after doing'." },
      },
      {
        id: "n5-s6-r01-mc-q5",
        type: "grammar",
        prompt: { id: "「ここは びょういん ですから、でんわを しては（　）。」", en: "「ここは びょういん ですから、でんわを しては（　）。」" },
        options: [
          { id: "a", label: { id: "いいです", en: "いいです" } },
          { id: "b", label: { id: "いけません", en: "いけません" } },
          { id: "c", label: { id: "あります", en: "あります" } },
          { id: "d", label: { id: "なります", en: "なります" } },
        ],
        answerOptionId: "b",
        explanation: { id: "Di rumah sakit menelepon dilarang → 〜てはいけません. いいです dipakai bersama 〜ても (izin).", en: "Prohibition uses 〜てはいけません; permission uses 〜てもいいです." },
      },
      {
        id: "n5-s6-r01-mc-q6",
        type: "grammar",
        prompt: { id: "「ハルカさんは わたしに にほんの おかしを（　）。」", en: "「ハルカさんは わたしに にほんの おかしを（　）。」" },
        options: [
          { id: "a", label: { id: "あげました", en: "あげました" } },
          { id: "b", label: { id: "くれました", en: "くれました" } },
          { id: "c", label: { id: "もらいました", en: "もらいました" } },
          { id: "d", label: { id: "いきました", en: "いきました" } },
        ],
        answerOptionId: "b",
        explanation: { id: "Orang lain (Haruka) menjadi subjek yang memberi kepada saya (わたしに) → くれました. もらいました menjadikan わたし sebagai subjek.", en: "When someone else gives TO me, use くれました." },
      },
      {
        id: "n5-s6-r01-mc-q7",
        type: "grammar",
        prompt: { id: "Susun kalimat pengalaman sesuai tanda ★: 「わたしは ___ ___ ★ ___。」", en: "Arrange for the ★ slot: 「わたしは ___ ___ ★ ___。」" },
        options: [
          { id: "a", label: { id: "きょうとに", en: "きょうとに" } },
          { id: "b", label: { id: "いった", en: "いった" } },
          { id: "c", label: { id: "ことが", en: "ことが" } },
          { id: "d", label: { id: "あります", en: "あります" } },
        ],
        starOrder: {
          prefix: "わたしは",
          starSlotIndex: 2,
          correctOrderOptionIds: ["a", "b", "c", "d"],
          suffix: "。",
        },
        answerOptionId: "c",
        explanation: { id: "Urutan utuh: 「わたしは きょうとに いった ことが あります。」 Pola pengalaman wajib V-た + ことがあります. Slot ★ = ことが (c).", en: "Experience pattern is V-た + ことがあります. ★ = (c)." },
      },
      {
        id: "n5-s6-r01-mc-q8",
        type: "listening",
        prompt: {
          id: "Dengarkan pengumuman Siti. Pukul berapa dan di ruang mana ujian dimulai?",
          en: "Listen to Siti's announcement. When and where does the exam start?",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s6-r01-capstone-notice.mp3" },
        options: [
          { id: "a", label: { id: "09.00 di ruang 301", en: "9:00 AM in room 301" } },
          { id: "b", label: { id: "09.30 di ruang 301", en: "9:30 AM in room 301" } },
          { id: "c", label: { id: "09.00 di ruang 205", en: "9:00 AM in room 205" } },
          { id: "d", label: { id: "09.30 di ruang 205", en: "9:30 AM in room 205" } },
        ],
        answerOptionId: "d",
        explanation: { id: "Siti mengubah 09.00 menjadi 09.30 (くじはん) dan memindahkan ruang dari 301 ke 205 (にまるご).", en: "Time shifts to 9:30 (くじはん) and room shifts to 205 (にまるご)." },
      },
      {
        id: "n5-s6-r01-mc-q9",
        type: "reading",
        prompt: {
          id: "Dari catatan akhir Haruka, kapan kereta yang ia naiki berangkat?",
          en: "According to Haruka's final note, when does her train depart?",
        },
        options: [
          { id: "a", label: { id: "07.00", en: "7:00 AM" } },
          { id: "b", label: { id: "07.30", en: "7:30 AM" } },
          { id: "c", label: { id: "08.00", en: "8:00 AM" } },
          { id: "d", label: { id: "08.30", en: "8:30 AM" } },
        ],
        answerOptionId: "b",
        explanation: { id: "Haruka menulis 「わたしは 7時30分 の 電車に 乗る」 (pukul 07.30).", en: "Haruka writes 「7時30分の電車に乗る」 (7:30)." },
      },
      {
        id: "n5-s6-r01-mc-q10",
        type: "grammar",
        prompt: { id: "Pilih pasangan kata yang benar untuk membuat rencana dengan 〜つもり:", en: "Choose the correct verb form before 〜つもりです:" },
        options: [
          { id: "a", label: { id: "らいねん にほんへ いく つもりです。", en: "らいねん にほんへ いく つもりです。" } },
          { id: "b", label: { id: "らいねん にほんへ いって つもりです。", en: "らいねん にほんへ いって つもりです。" } },
          { id: "c", label: { id: "らいねん にほんへ いきます つもりです。", en: "らいねん にほんへ いきます つもりです。" } },
          { id: "d", label: { id: "らいねん にほんへ いき つもりです。", en: "らいねん にほんへ いき つもりです。" } },
        ],
        answerOptionId: "a",
        explanation: { id: "〜つもりです selalu mengikuti bentuk biasa (kamus atau 〜ない), bukan 〜ます/〜て/stem.", en: "〜つもりです requires plain form (dictionary or 〜ない)." },
      },
      {
        id: "n5-s6-r01-mc-q11",
        type: "grammar",
        prompt: { id: "Pilih kalimat saran yang paling tepat:", en: "Choose the most accurate advice sentence:" },
        options: [
          { id: "a", label: { id: "はやく ねた ほうが いいです。", en: "はやく ねた ほうが いいです。" } },
          { id: "b", label: { id: "はやく ねて ほうが いいです。", en: "はやく ねて ほうが いいです。" } },
          { id: "c", label: { id: "はやく ねます ほうが いいです。", en: "はやく ねます ほうが いいです。" } },
          { id: "d", label: { id: "はやく ねる ほうが いいです（saran umum selalu 〜た！）", en: "はやく ねる ほうが いいです" } },
        ],
        answerOptionId: "a",
        explanation: { id: "Saran positif memakai bentuk 〜た + ほうがいいです (ねたほうがいいです); saran negatif memakai 〜ない + ほうがいいです.", en: "Positive advice uses V-た + ほうがいいです." },
      },
      {
        id: "n5-s6-r01-mc-q12",
        type: "situation",
        prompt: {
          id: "Setelah menyelesaikan Capstone Stage 6, urutan simulasi ujian yang disarankan Hibi adalah...",
          en: "After finishing the Stage 6 Capstone, what is Hibi's recommended mock exam path?",
        },
        options: [
          { id: "a", label: { id: "Ulangi Stage 0 dari awal tanpa pernah membuka simulasi ujian", en: "Repeat Stage 0 forever without taking mock exams" } },
          { id: "b", label: { id: "Kerjakan exam-jlpt-n5-mini dulu, tinjau Bank Soal Salah, lalu lanjut ke exam-jlpt-n5-full", en: "Take exam-jlpt-n5-mini first, review Wrong Answer Bank, then take exam-jlpt-n5-full" } },
          { id: "c", label: { id: "Langsung kerjakan ujian N3 sebelum mencoba N5", en: "Jump straight to N3 before trying N5" } },
          { id: "d", label: { id: "Hapus semua riwayat latihan sebelum memulai simulasi", en: "Erase all study history first" } },
        ],
        answerOptionId: "b",
        explanation: { id: "Mulai dari `exam-jlpt-n5-mini` untuk pemanasan ritme & audio, bereskan kelemahan di Bank Soal Salah, lalu lanjut ke `exam-jlpt-n5-full` mode Ujian ketat.", en: "Start with `exam-jlpt-n5-mini`, clear misses in the Wrong Answer Bank, then complete `exam-jlpt-n5-full`." },
      },
    ],
  },
];
