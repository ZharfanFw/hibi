import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

type GrammarEnrichment = Pick<
  GrammarEntry,
  "formation" | "commonMistakes" | "confusedWithIds" | "relatedIds" | "examples"
>;

const s = (surface: string, romaji?: string, reading?: string): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
});

/**
 * Pedagogical enrichment for Stage 2 (n5-s2) grammar patterns:
 * formation formulas, original Story Cast examples, Indonesian-learner
 * common mistakes (× wrong vs ○ right), and confused-pair cross-links.
 */
export const GRAMMAR_N5_S2_ENRICHMENT: Readonly<Record<string, GrammarEnrichment>> = {
  "grammar-n5-koko-soko-asoko": {
    formation: {
      id: "ここ (dekat saya) / そこ (dekat lawan bicara) / あそこ (jauh dari keduanya) / どこ (di mana) + は N です",
      en: "koko (here) / soko (there, near listener) / asoko (over there) / doko (where) + wa N desu",
    },
    commonMistakes: [
      {
        wrong: "これは駅です。(saat maksudnya menunjuk tempat 'Di sini stasiun')",
        right: "ここは駅です。",
        explanation: {
          id: "Gunakan これ/それ/あれ untuk benda, dan ここ/そこ/あそこ untuk tempat.",
          en: "Use これ/それ/あれ for objects and ここ/そこ/あそこ for places.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-wa-doko-desu-ka"],
    relatedIds: ["grammar-n5-position-no"],
    examples: [
      {
        segments: [s("ここ", "koko"), s("は", "wa"), s("ラカ", "Raka"), s("の", "no"), s("部屋", "heya", "へや"), s("です。", "desu.")],
        translation: { id: "Di sini adalah kamar Raka.", en: "This is Raka's room." },
      },
      {
        segments: [s("トイレ", "toire"), s("は", "wa"), s("あそこ", "asoko"), s("です。", "desu.")],
        translation: { id: "Toilet ada di sana.", en: "The restroom is over there." },
      },
      {
        segments: [s("受付", "uketsuke", "うけつけ"), s("は", "wa"), s("こちら", "kochira"), s("です。", "desu.")],
        translation: { id: "Bagian resepsionis ada di sebelah sini.", en: "The reception desk is this way." },
      },
    ],
  },
  "grammar-n5-wa-doko-desu-ka": {
    formation: {
      id: "Tempat / Benda / Orang + は どこ (sopan: どちら) ですか。",
      en: "Place / Thing / Person + wa doko (polite: dochira) desu ka.",
    },
    commonMistakes: [
      {
        wrong: "どこは駅ですか。",
        right: "駅はどこですか。",
        explanation: {
          id: "Letakkan tempat yang dicari di depan sebagai topik (〜は), lalu どこですか di belakang.",
          en: "Place the target location first as the topic (〜は), followed by どこですか.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-koko-soko-asoko"],
    relatedIds: ["grammar-n5-ga-arimasu-imasu"],
    examples: [
      {
        segments: [s("すみません、", "Sumimasen,"), s("駅", "eki", "えき"), s("は", "wa"), s("どこ", "doko"), s("ですか。", "desu ka.")],
        translation: { id: "Permisi, di mana stasiunnya?", en: "Excuse me, where is the station?" },
      },
      {
        segments: [s("エレベーター", "erebeetaa"), s("は", "wa"), s("どちら", "dochira"), s("ですか。", "desu ka.")],
        translation: { id: "Di sebelah mana liftnya?", en: "Where is the elevator? (polite)" },
      },
    ],
  },
  "grammar-n5-ga-arimasu-imasu": {
    formation: {
      id: "Tempat に Benda が あります (benda mati/tumbuhan) | Tempat に Makhluk が います (orang/hewan)",
      en: "Place ni Inanimate が arimasu | Place ni Animate が imasu",
    },
    commonMistakes: [
      {
        wrong: "公園で猫があります。",
        right: "公園に猫がいます。",
        explanation: {
          id: "Dua jebakan klasik sekaligus: (1) keberadaan memakai partikel に bukan で; (2) kucing adalah makhluk hidup sehingga wajib memakai います bukan あります.",
          en: "Two classic traps at once: (1) static existence takes に, not で; (2) a cat is animate, so use います, not あります.",
        },
      },
      {
        wrong: "机の上は本がいます。",
        right: "机の上に本があります。",
        explanation: {
          id: "Buku adalah benda mati sehingga memakai あります, dan lokasi keberadaan ditandai に.",
          en: "Books are inanimate (あります), and the location of existence is marked with に.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-de-place"],
    relatedIds: ["grammar-n5-position-no", "grammar-n5-wa-doko-desu-ka"],
    examples: [
      {
        segments: [s("机", "tsukue", "つくえ"), s("の", "no"), s("上", "ue", "うえ"), s("に", "ni"), s("鍵", "kagi", "かぎ"), s("が", "ga"), s("あります。", "arimasu.")],
        translation: { id: "Di atas meja ada kunci.", en: "There is a key on the desk." },
      },
      {
        segments: [s("庭", "niwa", "にわ"), s("に", "ni"), s("猫", "neko", "ねこ"), s("が", "ga"), s("います。", "imasu.")],
        translation: { id: "Di halaman ada kucing.", en: "There is a cat in the garden." },
      },
      {
        segments: [s("台所", "daidokoro", "だいどころ"), s("に", "ni"), s("シティ", "Siti"), s("さん", "san"), s("が", "ga"), s("います。", "imasu.")],
        translation: { id: "Di dapur ada Siti.", en: "Siti is in the kitchen." },
      },
    ],
  },
  "grammar-n5-position-no": {
    formation: {
      id: "Patokan (N) + の + Posisi (上/下/中/外/前/後ろ/右/左/隣) + に + 〜があります/います",
      en: "Landmark (N) + no + Position (ue/shita/naka/soto/mae/ushiro/migi/hidari/tonari) + ni + ga arimasu/imasu",
    },
    commonMistakes: [
      {
        wrong: "上の机に本があります。",
        right: "机の上に本があります。",
        explanation: {
          id: "Urutannya kebalikan bahasa Indonesia: sebut benda patokannya dulu (机), baru の dan kata posisinya (上).",
          en: "Word order is reversed from Indonesian: state the landmark noun first (机), then の and the position (上).",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-no"],
    relatedIds: ["grammar-n5-ga-arimasu-imasu"],
    examples: [
      {
        segments: [s("駅", "eki", "えき"), s("の", "no"), s("前", "mae", "まえ"), s("に", "ni"), s("バス停", "basutei", "バスてい"), s("が", "ga"), s("あります。", "arimasu.")],
        translation: { id: "Di depan stasiun ada halte bus.", en: "There is a bus stop in front of the station." },
      },
      {
        segments: [s("銀行", "ginkou", "ぎんこう"), s("と", "to"), s("郵便局", "yuubinkyoku", "ゆうびんきょく"), s("の", "no"), s("間", "aida", "あいだ"), s("に", "ni"), s("喫茶店", "kissaten", "きっさてん"), s("が", "ga"), s("あります。", "arimasu.")],
        translation: { id: "Di antara bank dan kantor pos ada kedai kopi.", en: "There is a coffee shop between the bank and post office." },
      },
    ],
  },
  "grammar-n5-wo-verb": {
    formation: {
      id: "Objek (N) + を + Kata Kerja Transitif (〜ます / 〜ません / 〜ました / 〜ませんでした)",
      en: "Object (N) + o + Transitive Verb (masu / masen / mashita / masen deshita)",
    },
    commonMistakes: [
      {
        wrong: "朝ご飯が食べます。",
        right: "朝ご飯を食べます。",
        explanation: {
          id: "Objek langsung yang dikenai tindakan aktif (makan, minum, baca, cuci) memakai を, bukan が atau は.",
          en: "Direct objects of active transitive verbs take を, not が.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ga-arimasu-imasu", "grammar-n5-de-place"],
    relatedIds: ["grammar-n5-masu-past"],
    examples: [
      {
        segments: [s("毎朝", "maiasa", "まいあさ"), s("七時", "shichiji", "しちじ"), s("に", "ni"), s("朝", "asa", "あさ"), s("ご飯", "gohan", "ごはん"), s("を", "o"), s("食", "ta", "た"), s("べます。", "bemasu.")],
        translation: { id: "Setiap pagi pukul tujuh saya sarapan.", en: "Every morning at seven I eat breakfast." },
      },
      {
        segments: [s("土曜日", "doyoubi", "どようび"), s("に", "ni"), s("部屋", "heya", "へや"), s("を", "o"), s("掃除", "souji", "そうじ"), s("します。", "shimasu.")],
        translation: { id: "Pada hari Sabtu saya membersihkan kamar.", en: "On Saturday I clean my room." },
      },
    ],
  },
  "grammar-n5-masu-past": {
    formation: {
      id: "Kini/Kebiasaan: 〜ます / 〜ません | Lampau: 〜ました / 〜ませんでした",
      en: "Present/Habit: masu / masen | Past: mashita / masen deshita",
    },
    commonMistakes: [
      {
        wrong: "昨日勉強しません。",
        right: "昨日勉強しませんでした。",
        explanation: {
          id: "Untuk menyangkal kejadian yang sudah lewat (昨日/先週), jangan berhenti di ません — tambahkan でした.",
          en: "For past negative actions (yesterday, last week), add でした after ません.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-wo-verb"],
    relatedIds: ["grammar-n5-amari-zenzen-neg"],
    examples: [
      {
        segments: [s("昨日", "kinou", "きのう"), s("は", "wa"), s("八時", "hachiji", "はちじ"), s("に", "ni"), s("アルバイト", "arubaito"), s("が", "ga"), s("終", "o", "お"), s("わりました。", "warimashita.")],
        translation: { id: "Kemarin kerja paruh waktu selesai pukul delapan.", en: "Yesterday the part-time job ended at eight." },
      },
      {
        segments: [s("雨", "ame", "あめ"), s("でしたから、", "deshita kara,"), s("洗濯", "sentaku", "せんたく"), s("しませんでした。", "shimasen deshita.")],
        translation: { id: "Karena hujan, saya tidak mencuci baju.", en: "Because it rained, I didn't do laundry." },
      },
    ],
  },
  "grammar-n5-ni-time": {
    formation: {
      id: "Waktu Spesifik (jam, hari, tanggal, bulan) + に + Kata Kerja",
      en: "Specific Time (hour, day, date, month) + ni + Verb",
    },
    commonMistakes: [
      {
        wrong: "毎日に / 今日に / 昨日に / 昨日に勉強します。",
        right: "毎日 / 今日 / 昨日勉強します。",
        explanation: {
          id: "Jangan memakai に setelah kata waktu relatif seperti 今日 (hari ini), 明日 (besok), 昨日 (kemarin), 毎日 (setiap hari), いつも (selalu).",
          en: "Do NOT attach に to relative time words such as today, tomorrow, yesterday, every day, or always.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-de-place", "grammar-n5-ni-iku"],
    relatedIds: ["grammar-n5-kara-made"],
    examples: [
      {
        segments: [s("授業", "jugyou", "じゅぎょう"), s("は", "wa"), s("九時", "kuji", "くじ"), s("に", "ni"), s("始", "haji", "はじ"), s("まります。", "marimasu.")],
        translation: { id: "Kelas dimulai pada pukul sembilan.", en: "Class begins at nine o'clock." },
      },
      {
        segments: [s("日曜日", "nichiyoubi", "にちようび"), s("に", "ni"), s("公園", "kouen", "こうえん"), s("へ", "e"), s("行", "i", "い"), s("きます。", "kimasu.")],
        translation: { id: "Pada hari Minggu saya pergi ke taman.", en: "On Sunday I go to the park." },
      },
    ],
  },
  "grammar-n5-amari-zenzen-neg": {
    formation: {
      id: "あまり (tidak begitu) / 全然 (sama sekali tidak) + Bentuk Negatif (〜ません / 〜ませんでした)",
      en: "amari (not very) / zenzen (not at all) + Negative Verb (masen / masen deshita)",
    },
    commonMistakes: [
      {
        wrong: "あまりテレビを見ます。",
        right: "あまりテレビを見ません。",
        explanation: {
          id: "Di tingkat N5, あまり dan 全然 wajib dipasangkan dengan kata kerja/sifat bentuk negatif.",
          en: "At N5 level, both あまり and 全然 require a negative predicate.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-masu-past"],
    relatedIds: ["grammar-n5-wo-verb"],
    examples: [
      {
        segments: [s("私", "watashi", "わたし"), s("は", "wa"), s("あまり", "amari"), s("テレビ", "terebi"), s("を", "o"), s("見", "mi", "み"), s("ません。", "masen.")],
        translation: { id: "Saya tidak begitu sering menonton TV.", en: "I don't watch TV very much." },
      },
      {
        segments: [s("昨日", "kinou", "きのう"), s("は", "wa"), s("全然", "zenzen", "ぜんぜん"), s("勉強", "benkyou", "べんきょう"), s("しませんでした。", "shimasen deshita.")],
        translation: { id: "Kemarin saya sama sekali tidak belajar.", en: "Yesterday I didn't study at all." },
      },
    ],
  },
  "grammar-n5-ni-iku": {
    formation: {
      id: "Tempat Tujuan + に / へ + 行きます (pergi) ・ 来ます (datang) ・ 帰ります (pulang)",
      en: "Destination + ni / e + ikimasu (go) / kimasu (come) / kaerimasu (return)",
    },
    commonMistakes: [
      {
        wrong: "駅で行きます。",
        right: "駅に行きます。/ 駅へ行きます。",
        explanation: {
          id: "Untuk tujuan pergerakan gunakan に atau へ (bukan で). Partikel で dipakai untuk alat transportasi (電車で行きます) atau lokasi aktivitas.",
          en: "Use に or へ for the destination of movement, not で. Use で for the mode of transport or location of action.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-he-direction", "grammar-n5-de-place"],
    relatedIds: ["grammar-n5-de-transport"],
    examples: [
      {
        segments: [s("明日", "ashita", "あした"), s("、", ","), s("京都", "kyouto", "きょうと"), s("に", "ni"), s("行", "i", "い"), s("きます。", "kimasu.")],
        translation: { id: "Besok saya pergi ke Kyoto.", en: "Tomorrow I go to Kyoto." },
      },
      {
        segments: [s("七時", "shichiji", "しちじ"), s("に", "ni"), s("うち", "uchi"), s("へ", "e"), s("帰", "kae", "かえ"), s("りました。", "rimashita.")],
        translation: { id: "Saya pulang ke rumah pukul tujuh.", en: "I returned home at seven." },
      },
    ],
  },
  "grammar-n5-he-direction": {
    formation: {
      id: "Tempat + へ (dibaca 'e') + 行きます / 来ます / 帰ります",
      en: "Place + e (written へ) + ikimasu / kimasu / kaerimasu",
    },
    commonMistakes: [
      {
        wrong: "へ dibaca 'he' dalam kalimat.",
        right: "へ dibaca 'e' saat menjadi partikel arah.",
        explanation: {
          id: "Sama seperti partikel は dibaca 'wa', partikel へ selalu dibaca 'e'. Dibanding に, へ lebih menekankan arah perjalanan.",
          en: "As a directional particle, へ is always pronounced 'e', emphasizing the direction toward a destination.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ni-iku", "grammar-n5-de-place"],
    relatedIds: ["grammar-n5-de-transport"],
    examples: [
      {
        segments: [s("空港", "kuukou", "くうこう"), s("へ", "e"), s("バス", "basu"), s("で", "de"), s("行", "i", "い"), s("きます。", "kimasu.")],
        translation: { id: "Saya pergi menuju bandara naik bus.", en: "I head to the airport by bus." },
      },
      {
        segments: [s("来月", "raigetsu", "らいげつ"), s("、", ","), s("京都", "kyouto", "きょうと"), s("へ", "e"), s("旅行", "ryokou", "りょこう"), s("します。", "shimasu.")],
        translation: { id: "Bulan depan saya berwisata ke Kyoto.", en: "Next month I'll travel to Kyoto." },
      },
    ],
  },
  "grammar-n5-de-transport": {
    formation: {
      id: "Kendaraan + で + 行きます / 来ます / 帰ります | Pengecualian: 歩いて (jalan kaki, tanpa で)",
      en: "Vehicle + de + go/come/return | Exception: aruite (on foot, without de)",
    },
    commonMistakes: [
      {
        wrong: "歩いてで行きます。",
        right: "歩いて行きます。",
        explanation: {
          id: "Jangan menaruh で setelah 歩いて (berjalan kaki). Partikel で hanya dipakai untuk alat/kendaraan seperti 電車で, バスで, 自転車で.",
          en: "Never attach で after 歩いて (on foot). Use で only for vehicles.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ni-noru-wo-oriru", "grammar-n5-de-place"],
    relatedIds: ["grammar-n5-ni-iku", "grammar-n5-dono-kurai"],
    examples: [
      {
        segments: [s("電車", "densha", "でんしゃ"), s("で", "de"), s("大学", "daigaku", "だいがく"), s("へ", "e"), s("行", "i", "い"), s("きます。", "kimasu.")],
        translation: { id: "Saya pergi ke universitas naik kereta.", en: "I go to university by train." },
      },
      {
        segments: [s("駅", "eki", "えき"), s("から", "kara"), s("歩", "aru", "ある"), s("いて", "ite"), s("帰", "kae", "かえ"), s("りました。", "rimashita.")],
        translation: { id: "Saya pulang berjalan kaki dari stasiun.", en: "I walked home from the station." },
      },
    ],
  },
  "grammar-n5-ni-noru-wo-oriru": {
    formation: {
      id: "Naik: Kendaraan に 乗ります | Turun: Kendaraan を 降ります | Transit: Tempat で Kendaraan に 乗り換えます",
      en: "Board: Vehicle ni norimasu | Get off: Vehicle o orimasu | Transfer: Station de Vehicle ni norikaemasu",
    },
    commonMistakes: [
      {
        wrong: "電車を乗ります。/ バスに降ります。",
        right: "電車に乗ります。/ バスを降ります。",
        explanation: {
          id: "Hafalkan pasangannya: に untuk masuk/naik (乗る), dan を untuk keluar/turun dari kendaraan (降りる).",
          en: "Remember the pair: に for boarding (乗る) and を for getting off (降りる).",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-de-transport", "grammar-n5-wo-verb"],
    relatedIds: ["grammar-n5-ni-iku"],
    examples: [
      {
        segments: [s("駅", "eki", "えき"), s("で", "de"), s("電車", "densha", "でんしゃ"), s("に", "ni"), s("乗", "no", "の"), s("ります。", "rimasu.")],
        translation: { id: "Saya naik kereta di stasiun.", en: "I get on the train at the station." },
      },
      {
        segments: [s("次", "tsugi", "つぎ"), s("の", "no"), s("バス停", "basutei", "バスてい"), s("で", "de"), s("バス", "basu"), s("を", "o"), s("降", "o", "お"), s("ります。", "rimasu.")],
        translation: { id: "Saya turun bus di halte berikutnya.", en: "I get off the bus at the next stop." },
      },
    ],
  },
  "grammar-n5-dono-kurai": {
    formation: {
      id: "Tempat A から Tempat B まで どのくらい（どのぐらい）かかりますか。",
      en: "Place A kara Place B made dono kurai kakarimasu ka.",
    },
    commonMistakes: [
      {
        wrong: "どのくらいに時間がかかりますか。",
        right: "どのくらいかかりますか。",
        explanation: {
          id: "どのくらい (berapa lama) langsung diikuti kata kerja かかります tanpa partikel に.",
          en: "Do not add に after どのくらい when asking about duration.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-gurai-goro"],
    relatedIds: ["grammar-n5-kara-made", "grammar-n5-de-transport"],
    examples: [
      {
        segments: [s("うち", "uchi"), s("から", "kara"), s("駅", "eki", "えき"), s("まで", "made"), s("どのくらい", "dono kurai"), s("かかりますか。", "kakarimasu ka.")],
        translation: { id: "Dari rumah ke stasiun memakan waktu berapa lama?", en: "How long does it take from home to the station?" },
      },
      {
        segments: [s("歩", "aru", "ある"), s("いて", "ite"), s("十分", "juppun", "じゅっぷん"), s("ぐらい", "gurai"), s("かかります。", "kakarimasu.")],
        translation: { id: "Kalau jalan kaki kira-kira 10 menit.", en: "It takes about ten minutes on foot." },
      },
    ],
  },
  "grammar-n5-de-place": {
    formation: {
      id: "Lokasi Aktivitas + で + Kata Kerja Aktif (makan, minum, belajar, bertemu, bermain, bekerja)",
      en: "Location of Action + de + Active Verb",
    },
    commonMistakes: [
      {
        wrong: "喫茶店に友達と話します。",
        right: "喫茶店で友達と話します。",
        explanation: {
          id: "Berbeda dari keberadaan (〜に〜があります/います), semua tindakan aktif memakai で untuk menandai tempat kejadiannya.",
          en: "Unlike static existence (に), active actions take で to mark where the action happens.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ga-arimasu-imasu", "grammar-n5-ni-iku", "grammar-n5-de-language"],
    relatedIds: ["grammar-n5-to"],
    examples: [
      {
        segments: [s("映画館", "eigakan", "えいがかん"), s("で", "de"), s("映画", "eiga", "えいが"), s("を", "o"), s("見", "mi", "み"), s("ました。", "mashita.")],
        translation: { id: "Saya menonton film di bioskop.", en: "I watched a movie at the cinema." },
      },
      {
        segments: [s("銀行", "ginkou", "ぎんこう"), s("で", "de"), s("お金", "okane", "おかね"), s("を", "o"), s("おろします。", "oroshimasu.")],
        translation: { id: "Saya menarik uang di bank.", en: "I withdraw money at the bank." },
      },
    ],
  },
  "grammar-n5-to": {
    formation: {
      id: "A と B (dan lengkap) | Orang と (bersama orang) + Kata Kerja | 一人で (sendirian, tanpa と)",
      en: "A to B (exhaustive and) | Person to (with person) + Verb | hitori de (alone, no to)",
    },
    commonMistakes: [
      {
        wrong: "一人と行きます。",
        right: "一人で行きます。",
        explanation: {
          id: "Untuk 'sendirian' gunakan 一人で, bukan 一人と.",
          en: "Use 一人で for 'alone', never 一人と.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-ya-nado"],
    relatedIds: ["grammar-n5-de-place"],
    examples: [
      {
        segments: [s("家族", "kazoku", "かぞく"), s("と", "to"), s("一緒", "issho", "いっしょ"), s("に", "ni"), s("ご飯", "gohan", "ごはん"), s("を", "o"), s("食", "ta", "た"), s("べました。", "bemashita.")],
        translation: { id: "Saya makan bersama keluarga.", en: "I ate together with my family." },
      },
      {
        segments: [s("フォーク", "fooku"), s("と", "to"), s("ナイフ", "naifu"), s("を", "o"), s("ください。", "kudasai.")],
        translation: { id: "Tolong garpu dan pisau.", en: "Please give me a fork and a knife." },
      },
    ],
  },
  "grammar-n5-de-language": {
    formation: {
      id: "Alat / Sarana / Bahasa + で + Kata Kerja",
      en: "Tool / Means / Language + de + Verb",
    },
    commonMistakes: [
      {
        wrong: "箸を食べます。",
        right: "箸で食べます。",
        explanation: {
          id: "Sumpit adalah alat makan, bukan makanan yang dimakan! Gunakan で untuk alat/sarana/bahasa.",
          en: "Chopsticks are the tool, not the object eaten; use で for tools, means, and languages.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-de-place", "grammar-n5-wo-verb"],
    relatedIds: ["grammar-n5-de-transport"],
    examples: [
      {
        segments: [s("箸", "hashi", "はし"), s("で", "de"), s("ご飯", "gohan", "ごはん"), s("を", "o"), s("食", "ta", "た"), s("べます。", "bemasu.")],
        translation: { id: "Saya makan nasi menggunakan sumpit.", en: "I eat rice with chopsticks." },
      },
      {
        segments: [s("日本語", "nihongo", "にほんご"), s("で", "de"), s("手紙", "tegami", "てがみ"), s("を", "o"), s("書", "ka", "か"), s("きました。", "kimashita.")],
        translation: { id: "Saya menulis surat dalam bahasa Jepang.", en: "I wrote a letter in Japanese." },
      },
    ],
  },
  "grammar-n5-ya-nado": {
    formation: {
      id: "N1 や N2（など）— menyebutkan beberapa contoh benda secara tidak menyeluruh ('A, B, dan lain-lain')",
      en: "N1 ya N2 (nado) — non-exhaustive listing ('A, B, etc.')",
    },
    commonMistakes: [
      {
        wrong: "ペンと消しゴムなどがあります。",
        right: "ペンや消しゴムなどがあります。",
        explanation: {
          id: "Jika memakai など ('dan lain-lain'), pasangkan dengan や (bukan と) karena daftarnya hanya sebagian contoh.",
          en: "Pair など with や (not と) when listing representative examples rather than every item.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-to"],
    relatedIds: ["grammar-n5-ga-arimasu-imasu"],
    examples: [
      {
        segments: [s("かばん", "kaban"), s("の", "no"), s("中", "naka", "なか"), s("に", "ni"), s("ペン", "pen"), s("や", "ya"), s("消", "ke", "け"), s("しゴム", "shigomu"), s("など", "nado"), s("が", "ga"), s("あります。", "arimasu.")],
        translation: { id: "Di dalam tas ada pulpen, penghapus, dan lain-lain.", en: "Inside the bag there are pens, erasers, and so on." },
      },
      {
        segments: [s("朝", "asa", "あさ"), s("は", "wa"), s("パン", "pan"), s("や", "ya"), s("コーヒー", "koohii"), s("を", "o"), s("飲", "no", "の"), s("み", "mi"), s("ます。", "masu.")],
        translation: { id: "Pagi hari saya sarapan roti, kopi, dan semacamnya.", en: "In the morning I have things like bread and coffee." },
      },
    ],
  },
};
