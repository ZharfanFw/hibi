import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Stage 6 (n5-s6) exam-trap multi-voice choukai items backed by MP3 files
 * generated via scripts/generate-stage6-audio.py.
 */
export const CHOUKAI_N5_S6: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n5-s6-u01-time-change-trap",
    title: {
      id: "Jebakan Perubahan Jam Pertemuan",
      en: "Meeting Time Change Trap",
    },
    context: {
      id: "Haruka dan Raka beberapa kali mengubah jam bertemu untuk menonton film. Catat waktu TERAKHIR yang mereka sepakati!",
      en: "Haruka and Raka change the movie meetup time more than once. Catch the FINAL agreed time!",
    },
    jlptLevel: "N5",
    segments: [
      s("ハルカ：ラカ、あしたの えいが、ごご にじ だったよね？", "Haruka: Raka, ashita no eiga, gogo niji datta yo ne?"),
      s("ラカ：うん。でも、でんしゃが おそく なるから、にじはん に しよう。", "Raka: Un. Demo, densha ga osoku naru kara, nijihan ni shiyou."),
      s("ハルカ：わかった。じゃあ、にじ にじゅっぷん ごろ、えきの まえで あおう。チケットは もう かった？", "Haruka: Wakatta. Jaa, niji nijuppun goro, eki no mae de aou. Chiketto wa mou katta?"),
      s("ラカ：まだ。あした、いっしょに かおう。ごめん、にじはん じゃなくて、さんじ は どう？", "Raka: Mada. Ashita, issho ni kaou. Gomen, nijihan ja nakute, sanji wa dou?"),
      s("ハルカ：さんじ でも だいじょうぶ。じゃあ、さんじ じゅっぷん まえに えきで まってるね。", "Haruka: Sanji demo daijoubu. Jaa, sanji juppun mae ni eki de matteru ne."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s6-u01-time-change-trap.mp3" },
    ttsScript: {
      text: "ハルカ：ラカ、あしたの えいが、ごご にじ だったよね？ ラカ：うん。でも、でんしゃが おそく なるから、にじはん に しよう。 ハルカ：わかった。じゃあ、にじ にじゅっぷん ごろ、えきの まえで あおう。チケットは もう かった？ ラカ：まだ。あした、いっしょに かおう。ごめん、にじはん じゃなくて、さんじ は どう？ ハルカ：さんじ でも だいじょうぶ。じゃあ、さんじ じゅっぷん まえに えきで まってるね。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s6-u01-q1",
        type: "listening",
        prompt: {
          id: "Pukul berapa Haruka akan menunggu Raka di stasiun besok?",
          en: "What time will Haruka wait for Raka at the station tomorrow?",
        },
        options: [
          { id: "a", label: { id: "14.00", en: "2:00 PM" } },
          { id: "b", label: { id: "14.20", en: "2:20 PM" } },
          { id: "c", label: { id: "14.50 (10 menit sebelum 15.00)", en: "2:50 PM (10 min before 3:00)" } },
          { id: "d", label: { id: "15.10", en: "3:10 PM" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Waktu awal 14.00 dan 14.30 dibatalkan (にじはんじゃなくて). Kesepakatan akhir: film pukul 15.00, dan Haruka menunggu 「さんじ じゅっぷん まえ」 (10 menit sebelum pukul 3 = 14.50). Pengecoh (d) salah membaca まえ (sebelum) sebagai すぎ (lewat).",
          en: "2:00 and 2:30 are both canceled. Final agreement: 3:00 PM movie, meeting at 3:00 minus 10 minutes = 2:50 PM. Option (d) confuses まえ (before) with past.",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s6-u01-time-change-trap.mp3" },
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s6-u02-price-cancel-trap",
    title: {
      id: "Jebakan Harga & Pembatalan Pesanan",
      en: "Price & Canceled Order Trap",
    },
    context: {
      id: "Miki memesan di kafe lalu mengubah jumlah pesanannya. Dengarkan harga TOTAL akhir!",
      en: "Miki places an order and changes the quantity. Listen for the FINAL total price!",
    },
    jlptLevel: "N5",
    segments: [
      s("ミキ：すみません、コーヒーを ふたつ と、サンドイッチを ひとつ ください。", "Miki: Sumimasen, koohii o futatsu to, sandoicchi o hitotsu kudasai."),
      s("ケンジ：はい。コーヒーが さんびゃくえん、サンドイッチが よんひゃくえん です。ぜんぶで せんえん です。", "Kenji: Hai. Koohii ga sanbyakuyen, sandoicchi ga yonhyakuyen desu. Zenbu de sen-en desu."),
      s("ミキ：あ、やっぱり コーヒーは ひとつ だけに します。", "Miki: A, yappari koohii wa hitotsu dake ni shimasu."),
      s("ケンジ：かしこまりました。コーヒー ひとつ と サンドイッチ ひとつ で、ななひゃくえん に なります。", "Kenji: Kashikomarimashita. Koohii hitotsu to sandoicchi hitotsu de, nanahyakuen ni narimasu."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s6-u02-price-cancel-trap.mp3" },
    ttsScript: {
      text: "ミキ：すみません、コーヒーを ふたつ と、サンドイッチを ひとつ ください。 ケンジ：はい。コーヒーが さんびゃくえん、サンドイッチが よんひゃくえん です。ぜんぶで せんえん です。 ミキ：あ、やっぱり コーヒーは ひとつ だけに します。 ケンジ：かしこまりました。コーヒー ひとつ と サンドイッチ ひとつ で、ななひゃくえん に なります。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s6-u02-q1",
        type: "listening",
        prompt: {
          id: "Berapa total akhir yang harus dibayar Miki?",
          en: "What is the final total Miki must pay?",
        },
        options: [
          { id: "a", label: { id: "300 yen", en: "300 yen" } },
          { id: "b", label: { id: "400 yen", en: "400 yen" } },
          { id: "c", label: { id: "700 yen", en: "700 yen" } },
          { id: "d", label: { id: "1.000 yen", en: "1,000 yen" } },
        ],
        answerOptionId: "c",
        explanation: {
          id: "Harga awal 1.000 yen berubah karena Miki berkata 「やっぱり コーヒーは ひとつ だけに します」 (mengurangi kopi jadi satu). Jadi total akhir adalah 「ななひゃくえん」 (700 yen).",
          en: "The initial 1,000 yen changes when Miki says 「やっぱり コーヒーは ひとつ だけに します」. Final total is 700 yen (ななひゃくえん).",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s6-u02-price-cancel-trap.mp3" },
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s6-r01-capstone-notice",
    title: {
      id: "Pengumuman Perubahan Jam & Ruang Ujian",
      en: "Exam Time & Room Change Notice",
    },
    context: {
      id: "Dengarkan pengumuman Siti tentang jadwal dan ruang ujian bahasa Jepang besok.",
      en: "Listen to Siti's announcement about tomorrow's Japanese test time and room.",
    },
    jlptLevel: "N5",
    segments: [
      s("シティ：みなさん、しつれいします。あしたの にほんごの テストの おしらせ です。", "Siti: Minasan, shitsurei shimasu. Ashita no Nihongo no tesuto no oshirase desu."),
      s("ラカ：じかんは いつもどおり、ごぜん くじ から ですか。", "Raka: Jikan wa itsumo doori, gozen kuji kara desu ka."),
      s("シティ：いいえ、くじ から ではなく、くじはん から に なりました。きょうしつも さんまるいち から にまるご に かわります。", "Siti: Iie, kuji kara de wa naku, kujihan kara ni narimashita. Kyoushitsu mo san-maru-ichi kara ni-maru-go ni kawarimasu."),
      s("ラカ：わかりました。えんぴつ と けしごむ を わすれずに もってきます。", "Raka: Wakarimashita. Enpitsu to keshigomu o wasurezu ni motte kimasu."),
    ],
    audio: { url: "/audio/choukai-n5/choukai-n5-s6-r01-capstone-notice.mp3" },
    ttsScript: {
      text: "シティ：みなさん、しつれいします。あしたの にほんごの テストの おしらせ です。 ラカ：じかんは いつもどおり、ごぜん くじ から ですか。 シティ：いいえ、くじ から ではなく、くじはん から に なりました。きょうしつも さんまるいち から にまるご に かわります。 ラカ：わかりました。えんぴつ と けしごむ を わすれずに もってきます。",
      rate: 0.95,
    },
    questions: [
      {
        id: "choukai-n5-s6-r01-q1",
        type: "listening",
        prompt: {
          id: "Pukul berapa dan di ruang mana ujian bahasa Jepang besok dimulai?",
          en: "What time and in which room does tomorrow's Japanese test begin?",
        },
        options: [
          { id: "a", label: { id: "09.00 di ruang 301", en: "9:00 AM in room 301" } },
          { id: "b", label: { id: "09.30 di ruang 301", en: "9:30 AM in room 301" } },
          { id: "c", label: { id: "09.00 di ruang 205", en: "9:00 AM in room 205" } },
          { id: "d", label: { id: "09.30 di ruang 205", en: "9:30 AM in room 205" } },
        ],
        answerOptionId: "d",
        explanation: {
          id: "Siti membantah jam lama (くじからではなく) lalu menetapkan くじはん (09.30) dan memindahkan ruang dari 301 ke にまるご (205).",
          en: "Siti corrects the time from 9:00 to 9:30 (くじはん) and changes the room from 301 to 205 (にまるご).",
        },
        audio: { url: "/audio/choukai-n5/choukai-n5-s6-r01-capstone-notice.mp3" },
      },
    ],
    tier: "free",
    sourceType: "original",
  },
];
