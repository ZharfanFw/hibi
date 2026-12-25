import type { GrammarEntry, TokenSegment } from "@/lib/content/schema";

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

/**
 * JLPT N4 Stage 1 Unit 4 (n4-s1-u04-plans-volitional) grammar entries.
 * Cross-links N5 Bridge Patterns (`grammar-n5-tsumori`, `grammar-n5-mashou`,
 * `grammar-n5-masen-ka`, `grammar-n5-to-omoimasu`, `grammar-n5-mashou-ka`),
 * u01 (`grammar-n4-potential-form`), and u03 (`grammar-n4-te-oku`,
 * `grammar-n4-you-ni-suru`, `grammar-n4-you-ni-naru`).
 */
export const GRAMMAR_N4_S1_U04: readonly GrammarEntry[] = [
  {
    id: "grammar-n4-volitional-form",
    pattern: "意向形（V-おう / V-よう）",
    title: {
      id: "Bentuk Ajakan & Niat Kasual (意向形: 〜よう / 〜おう)",
      en: "Volitional Form (意向形: 〜よう / 〜おう)",
    },
    explanation: {
      id: "Bentuk ajakan atau kehendak (意向形) adalah padanan kasual dari pola sopan N5 「〜ましょう」. Dipakai saat mengajak teman sebaya ('ayo kita …', 'bagaimana kalau …?'), bicara kepada diri sendiri ('aku mau … deh'), atau sebagai dasar pola lanjutan seperti 「〜ようと思う」. Bandingkan juga perubahan vokal dengan bentuk potensial (可能形) di Unit 1: pada kata kerja golongan 1 (Godan), bunyi -u bergeser ke baris -e untuk potensial (集まる → 集まれる) dan ke baris -o + う untuk volisional (集まる → 集まろう).",
      en: "The volitional form (意向形) is the casual counterpart to N5's polite 〜ましょう. Use it to invite friends ('let's …' / 'shall we …?'), talk to yourself, or feed into patterns like 〜ようと思う. Compare Godan vowel shifts against Unit 1's potential form: -u shifts to -e-ru for potential (集まる → 集まれる) and to -o-u for volitional (集まる → 集まろう).",
    },
    notes: {
      id: "Tiga cara pakai paling umum: (1) ajakan santai 「集まろう！」 = 'ayo kumpul!', (2) menawarkan atau mengusulkan bersama 「決めようか。」 = 'gimana kalau kita tentukan?', dan (3) monolog diri sendiri atau tekad cepat 「よし、申し込もう！」 = 'oke, aku daftar sekarang!'. Saat berbicara sopan kepada dosen atau manajer (seperti Miki), tetap gunakan 「〜ましょう」 atau 「〜ませんか」.",
      en: "Three core uses: (1) casual invitation (集まろう！), (2) collaborative suggestion with か (決めようか。), and (3) talking to yourself (よし、申し込もう！). Keep polite 〜ましょう or 〜ませんか with professors or managers like Miki.",
    },
    formation: {
      id: "Godan (Grup 1): ganti akhiran baris -u menjadi baris -o + う → 急ぐ→急ごう, 申し込む→申し込もう, 集まる→集まろう, 話す→話そう, 買う→買おう, 待つ→待とう. ｜ Ichidan (Grup 2): buang る + よう → 決める→決めよう, 変える→変えよう, 集める→集めよう. ｜ Tak beraturan (Grup 3): する→しよう（相談する→相談しよう）, 来る→来よう（こよう）.",
      en: "Godan (Group 1): shift final -u to -o + う (急ぐ→急ごう, 申し込む→申し込もう, 集まる→集まろう, 買う→買おう). | Ichidan (Group 2): drop る + よう (決める→決めよう, 変える→変えよう). | Irregular (Group 3): する→しよう, 来る→来よう (こよう).",
    },
    commonMistakes: [
      {
        wrong: "図書館の前で集まりよう。",
        right: "図書館の前で集まろう。",
        explanation: {
          id: "集まる adalah kata kerja Godan (bukan Ichidan). Jangan tempel 〜よう pada bentuk 〜ます-stem; ubah る menjadi ろう → 集まろう.",
          en: "集まる is a Godan verb, not Ichidan. Shift the final る to ろう (集まろう), never stem + よう.",
        },
      },
      {
        wrong: "一緒に相談すよう！ / 来よう（dibaca ×きよう）",
        right: "一緒に相談しよう！ / 来よう（こよう）",
        explanation: {
          id: "Bentuk volisional する selalu しよう (bukan ×すよう), dan 来る dibaca こよう (bukan ×きよう).",
          en: "する always becomes しよう (not ×すよう), and 来る is read こよう (not ×きよう).",
        },
      },
      {
        wrong: "（kepada manajer/dosen）ミキさん、明日のシフトを変えようか。",
        right: "ミキさん、明日のシフトを変えましょうか。",
        explanation: {
          id: "Bentuk 意向形 polos hanya dipakai dalam ragam santai kepada teman sebaya atau diri sendiri. Untuk atasan dan dosen, gunakan 〜ましょう / 〜ましょうか.",
          en: "Plain volitional is strictly casual. Use polite 〜ましょう / 〜ましょうか when speaking to managers or professors.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-mashou", "grammar-n5-masen-ka"],
    relatedIds: [
      "grammar-n4-volitional-to-omou",
      "grammar-n4-potential-form",
      "grammar-n5-mashou-ka",
    ],
    examples: [
      {
        segments: [
          s("授業", "Jugyou", "じゅぎょう"),
          s("の", "no"),
          s("あと、", "ato,"),
          s("図書館", "toshokan", "としょかん"),
          s("の", "no"),
          s("前", "mae", "まえ"),
          s("に", "ni"),
          s("集まろう。", "atsumarou.", "あつまろう"),
        ],
        translation: {
          id: "Setelah kuliah, ayo kita berkumpul di depan perpustakaan. (kasual)",
          en: "Let's gather in front of the library after class. (casual)",
        },
      },
      {
        segments: [
          sf("今日", "Kyou", "きょう"),
          s("の", "no"),
          s("うちに", "uchi ni"),
          s("発表", "happyou", "はっぴょう"),
          s("の", "no"),
          s("担当", "tantou", "たんとう"),
          s("を", "o"),
          s("決めようか。", "kimeyou ka.", "きめようか"),
        ],
        translation: {
          id: "Bagaimana kalau hari ini kita tentukan pembagian tugas presentasinya? (kasual)",
          en: "Shall we decide who handles each part of the presentation today? (casual)",
        },
      },
      {
        segments: [
          s("締め切り", "Shimekiri", "しめきり"),
          s("が", "ga"),
          s("近い", "chikai", "ちかい"),
          s("から、", "kara,"),
          s("すぐ", "sugu"),
          s("ケンジに", "Kenji ni"),
          s("相談しよう。", "soudan shiyou.", "そうだんしよう"),
        ],
        translation: {
          id: "Karena tenggatnya sudah dekat, aku mau langsung konsultasi ke Kenji deh. (kasual)",
          en: "Since the deadline is close, let's / I'll talk to Kenji right away. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-volitional-to-omou",
    pattern: "意向形 + と思う / と思っている",
    title: {
      id: "Menyatakan Niat & Rencana Diri (〜ようと思う / 〜ようと思っている)",
      en: "Expressing Intention (〜ようと思う / 〜ようと思っている)",
    },
    explanation: {
      id: "Gabungkan bentuk volisional (意向形) dengan 「と思う」 untuk mengungkapkan niat pembicara secara halus ('saya berpikir/berniat akan …'). Gunakan 「〜ようと思う / 思います」 untuk niat yang baru saja muncul saat berbicara, dan 「〜ようと思っている / 思っています」 untuk rencana yang sudah dipikirkan sejak beberapa waktu lalu.",
      en: "Combine the volitional form with と思う to state your intention softly ('I am thinking of …'). Use 〜ようと思う / 思います for a decision made on the spot, and 〜ようと思っている / 思っています for an intention you have held for a while.",
    },
    notes: {
      id: "Pola 「〜ようと思う」 hampir selalu memakai subjek orang pertama ('saya'). Jika ingin melaporkan niat orang ketiga (seperti Haruka atau Raka), wajib gunakan 「〜ようと思っている」 (bukan ×〜ようと思う). Dibanding Bridge Pattern N5 「〜つもりです」, nada 「〜ようと思っている」 terdengar lebih luwes dan tidak sekeras janji mutlak.",
      en: "〜ようと思う almost always takes a first-person subject ('I'). To report someone else's plan (e.g., Haruka's or Raka's), use 〜ようと思っている. Compared with N5's 〜つもりです, 〜ようと思っている sounds softer and less rigid.",
    },
    formation: {
      id: "V-意向形 + と思う / と思います (niat spontan atau subjek 'saya') ｜ V-意向形 + と思っている / 思っています (niat yang sudah lama dipikirkan, juga boleh untuk orang ketiga) ｜ Negatif: biasanya pakai V-ないつもり / V-ないようにしようと思う.",
      en: "V-volitional + と思う / と思います (spontaneous intent, 1st person) | V-volitional + と思っている / 思っています (ongoing intent, valid for 3rd person too).",
    },
    commonMistakes: [
      {
        wrong: "夏休みにボランティアへ申し込むと思います。",
        right: "夏休みにボランティアへ申し込もうと思います。",
        explanation: {
          id: "V-kamus + と思います hanya menyampaikan dugaan/pendapat ('saya rasa dia akan mendaftar'). Untuk niat sendiri, wajib ubah kata kerjanya ke bentuk volisional: 申し込もうと思います.",
          en: "V-dict + と思います states an opinion or guess. For your own intention, use the volitional form: 申し込もうと思います.",
        },
      },
      {
        wrong: "ハルカさんは来月引っ越そうと思います。",
        right: "ハルカさんは来月引っ越そうと思っています。",
        explanation: {
          id: "「〜ようと思います」 hanya untuk niat pembicara sendiri. Saat menceritakan rencana orang lain (Haruka), gunakan 「〜ようと思っています」.",
          en: "〜ようと思います is restricted to the speaker's own intent. Use 〜ようと思っています when reporting someone else's plan.",
        },
      },
      {
        wrong: "シフトを変えよと思います。",
        right: "シフトを変えようと思います。",
        explanation: {
          id: "Jangan menyingkat akhiran volisional! 「う」 tetap harus ditulis sebelum と: 変えようと思います.",
          en: "Keep the long vowel う before と: 変えようと思います, never ×変えよと思います.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-tsumori", "grammar-n4-yotei-da"],
    relatedIds: [
      "grammar-n4-volitional-form",
      "grammar-n5-to-omoimasu",
      "grammar-n4-koto-ni-suru-naru",
    ],
    examples: [
      {
        segments: [
          sf("今日", "Kyou", "きょう"),
          s("の", "no"),
          s("うちに", "uchi ni"),
          s("交流会", "kouryuu-kai", "こうりゅうかい"),
          s("に", "ni"),
          s("申し込もう", "moushikomou", "もうしこもう"),
          s("と", "to"),
          s("思って", "omotte", "おもって"),
          s("います。", "imasu."),
        ],
        translation: {
          id: "Saya sedang berencana mendaftar acara pertukaran hari ini juga.",
          en: "I am planning to sign up for the mixer sometime today.",
        },
      },
      {
        segments: [
          s("シフト", "Shifuto", "しふと"),
          s("を", "o"),
          s("変えたい", "kaetai", "かえたい"),
          s("ので、", "node,"),
          s("ミキさんに", "Miki-san ni"),
          s("相談しよう", "soudan shiyou", "そうだんしよう"),
          s("と", "to"),
          s("思います。", "omoimasu.", "おもいます"),
        ],
        translation: {
          id: "Karena ingin mengubah shift, saya berniat berkonsultasi dengan Miki.",
          en: "Since I want to switch shifts, I plan to talk it over with Miki.",
        },
      },
      {
        segments: [
          s("ハルカは", "Haruka wa"),
          s("みんなの", "minna no"),
          s("スライド", "suraido"),
          s("を", "o"),
          s("集めよう", "atsumeyou", "あつめよう"),
          s("と", "to"),
          s("思ってる", "omotteru", "おもってる"),
          s("みたいだよ。", "mitai da yo."),
        ],
        translation: {
          id: "Haruka kelihatannya berencana mengumpulkan slide semua orang, lho. (kasual)",
          en: "It looks like Haruka is planning to collect everyone's slides. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-yotei-da",
    pattern: "V-kamus / N-の + 予定だ（予定です）",
    title: {
      id: "Jadwal & Agenda Terencana (〜予定だ)",
      en: "Scheduled Plans (〜予定だ)",
    },
    explanation: {
      id: "Memperluas Bridge Pattern N5 「〜つもりです」 yang menekankan *niat pribadi*, pola 「〜予定だ / 予定です」 menyatakan jadwal atau agenda yang sudah tertulis atau disepakati secara objektif (misalnya jadwal kelulusan, agenda kunjungan pabrik, batas pengumpulan tugas, atau perjalanan dinas). Karena sifatnya objektif, 「〜予定です」 sangat lazim dipakai dalam pengumuman, email kampus, dan jadwal kerja.",
      en: "Expanding N5's Bridge Pattern 〜つもりです (which stresses personal intent), 〜予定だ / 予定です marks a concrete, scheduled plan or arrangement (graduation dates, factory tours, report deadlines, business trips). Because it sounds objective, it is standard in notices, emails, and work schedules.",
    },
    notes: {
      id: "Bedakan tiga gradasi rencana di Unit 4: (1) 「〜ようと思っている」 = masih wacana/niat di pikiran, (2) 「〜つもりだ」 (N5) = niat pribadi yang kuat, (3) 「〜予定だ」 = jadwal nyata yang sudah diagendakan (bisa untuk diri sendiri, tim, maupun orang ketiga). Untuk menyambungkan kata benda, wajib pakai partikel の: 会議の予定, 出張の予定.",
      en: "Compare the three planning tiers: (1) 〜ようと思っている (tentative intent in mind), (2) 〜つもりだ (firm personal intention), and (3) 〜予定だ (scheduled/arranged plan for yourself, a team, or someone else). Nouns require の: 会議の予定, 出張の予定.",
    },
    formation: {
      id: "V-kamus + 予定だ / 予定です (例: 提出する予定です, 見学する予定だ) ｜ N + の + 予定だ / 予定です (例: 会議の予定, 発表の予定) ｜ Bentuk negatif: V-ない予定です / 〜予定はありません.",
      en: "V-dict + 予定だ / 予定です (提出する予定です) | Noun + の + 予定だ / 予定です (会議の予定) | Negative: V-ない予定です / 予定はありません.",
    },
    commonMistakes: [
      {
        wrong: "来週、工場見学予定があります。",
        right: "来週、工場見学の予定があります。 / 来週、工場を見学する予定です。",
        explanation: {
          id: "Saat menempel pada kata benda, wajib sisipkan partikel の (工場見学の予定). Jika memakai kata kerja, tempelkan langsung setelah bentuk kamus (見学する予定です).",
          en: "Insert の between a noun and 予定 (工場見学の予定). With verbs, attach straight to dictionary form (見学する予定です).",
        },
      },
      {
        wrong: "金曜日にレポートを提出した予定です。",
        right: "金曜日にレポートを提出する予定です。",
        explanation: {
          id: "Untuk agenda yang akan datang, gunakan bentuk kamus (提出する), bukan bentuk lampau ×提出した.",
          en: "Use the dictionary form for upcoming schedules (提出する予定です), never past tense ×提出した.",
        },
      },
      {
        wrong: "（dalam pengumuman resmi）あしたのテストは休むつもりです。",
        right: "あしたのテストは中止の予定です。 / 来週に変更する予定です。",
        explanation: {
          id: "「〜つもり」 terdengar seperti kehendak pribadi yang subjektif. Untuk pengumuman, jadwal kuliah, atau agenda tim, gunakan 「〜予定だ / 予定です」.",
          en: "〜つもり expresses personal intent and feels odd in official announcements. Use 〜予定です for institutional schedules.",
        },
      },
    ],
    confusedWithIds: ["grammar-n5-tsumori", "grammar-n4-volitional-to-omou"],
    relatedIds: ["grammar-n4-koto-ni-suru-naru", "grammar-n4-te-oku"],
    examples: [
      {
        segments: [
          s("ラカさんは", "Raka-san wa"),
          s("金曜日", "kinyoubi", "きんようび"),
          s("まで", "made"),
          s("に", "ni"),
          s("レポート", "repooto"),
          s("を", "o"),
          s("提出する", "teishutsu suru", "ていしゅつする"),
          s("予定", "yotei", "よてい"),
          s("です。", "desu."),
        ],
        translation: {
          id: "Raka dijadwalkan menyerahkan laporannya paling lambat hari Jumat.",
          en: "Raka is scheduled to hand in his report by Friday.",
        },
      },
      {
        segments: [
          s("ケンジさんは", "Kenji-san wa"),
          s("来年", "rainen", "らいねん"),
          s("の", "no"),
          s("三月", "sangatsu", "さんがつ"),
          s("に", "ni"),
          s("大学", "daigaku", "だいがく"),
          s("を", "o"),
          s("卒業する", "sotsugyou suru", "そつぎょうする"),
          s("予定", "yotei", "よてい"),
          s("です。", "desu."),
        ],
        translation: {
          id: "Kenji dijadwalkan lulus kuliah bulan Maret tahun depan.",
          en: "Kenji is scheduled to graduate from university next March.",
        },
      },
      {
        segments: [
          sf("明日", "Ashita", "あした"),
          s("の", "no"),
          s("午前", "gozen", "ごぜん"),
          s("は", "wa"),
          s("会議", "kaigi", "かいぎ"),
          s("の", "no"),
          s("予定", "yotei", "よてい"),
          s("が", "ga"),
          s("ない", "nai"),
          s("よ。", "yo."),
        ],
        translation: {
          id: "Besok pagi nggak ada jadwal rapat, kok. (kasual)",
          en: "There are no meetings scheduled for tomorrow morning. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
  {
    id: "grammar-n4-koto-ni-suru-naru",
    pattern: "V-kamus / V-ない + ことにする vs ことになる",
    title: {
      id: "Keputusan Pribadi vs Keputusan Eksternal (〜ことにする vs 〜ことになる)",
      en: "Personal Decision vs External Outcome (〜ことにする vs 〜ことになる)",
    },
    explanation: {
      id: "Pasangan ini menyoroti siapa yang mengambil keputusan. Gunakan 「〜ことにする / ことにしました」 untuk keputusan yang *kamu buat sendiri* (mis. memutuskan pindah rumah atau mengganti shift). Gunakan 「〜ことになる / ことになりました」 untuk keputusan yang *ditentukan pihak lain, aturan, atau hasil diskusi tim* (mis. mutasi kerja dari perusahaan, jadwal rapat yang ditetapkan dosen/panitia).",
      en: "This pair contrasts who makes the decision. Use 〜ことにする / ことにしました for a choice you make yourself (deciding to move or switch shifts). Use 〜ことになる / ことになりました for an outcome set by someone else, a rule, or a group agreement (a job transfer, a meeting date settled by the team).",
    },
    notes: {
      id: "Jangan tertukar dengan pasangan Unit 3 (〜ようにする vs 〜ようになる)! Pada Unit 3, 「〜ようにする」 = *usaha rutin* membangun kebiasaan, dan 「〜ようになる」 = *perubahan kemampuan/kondisi* bertahap. Pada Unit 4, 「〜ことにする」 = *keputusan tegas* (sekali pilih atau aturan diri: 'mulai minggu ini saya putuskan…'), dan 「〜ことになる」 = *ketetapan eksternal* yang sudah diputuskan.",
      en: "Do not confuse this with Unit 3's 〜ようにする vs 〜ようになる! Unit 3 deals with gradual habits and ability shifts, whereas Unit 4's 〜ことにする is a conscious decision and 〜ことになる is an external/group decision or rule.",
    },
    formation: {
      id: "Keputusan pribadi: V-kamus / V-ない + ことにする / ことにしました (ongoing rule: ことにしています). ｜ Keputusan eksternal/hasil: V-kamus / V-ない + ことになる / ことになりました (aturan berjalan: ことになっています). ｜ Mengajak menyepakati bersama: 〜ことにしましょう.",
      en: "Personal decision: V-dict / V-ない + ことにする / ことにしました (self-rule: ことにしています). | External/group decision: V-dict / V-ない + ことになる / ことになりました (established rule: ことになっています). | Joint decision: 〜ことにしましょう.",
    },
    commonMistakes: [
      {
        wrong: "（mendapat perintah mutasi dari perusahaan）来月、大阪へ転勤することにしました。",
        right: "来月、大阪へ転勤することになりました。",
        explanation: {
          id: "Mutasi kerja (転勤) diputuskan oleh perusahaan, bukan keinginan bebas pembicara. Pakai 〜ことになりました, kecuali jika kamu sendiri yang meminta/memilih pindah.",
          en: "Company transfers (転勤) are normally decided by the employer, so use 〜ことになりました rather than 〜ことにしました.",
        },
      },
      {
        wrong: "（keputusan mandiri）テストがあるので、今週は夜遅くまで働かないことになりました。",
        right: "テストがあるので、今週は夜遅くまで働かないことにしました。",
        explanation: {
          id: "Jika kamu sendiri yang memutuskan tidak mengambil shift larut karena ujian, gunakan 〜ことにしました. 〜ことになりました hanya dipakai jika manajer atau aturan yang melarangmu.",
          en: "Use 〜ことにしました when you personally decide not to work late for exams. 〜ことになりました implies the manager or a policy decided for you.",
        },
      },
      {
        wrong: "（keputusan memilih makan/pindah）来月から大学近くへ引っ越すようにしました。",
        right: "来月から大学近くへ引っ越すことにしました。",
        explanation: {
          id: "Pindah rumah adalah keputusan sekali jadi (〜ことにしました), bukan latihan membiasakan diri bertahap (×〜ようにしました).",
          en: "Moving house is a one-time decision (〜ことにしました), not a gradual habit (×〜ようにしました).",
        },
      },
    ],
    confusedWithIds: ["grammar-n4-you-ni-suru", "grammar-n4-you-ni-naru"],
    relatedIds: [
      "grammar-n4-yotei-da",
      "grammar-n4-volitional-to-omou",
      "grammar-n5-tsumori",
    ],
    examples: [
      {
        segments: [
          s("締め切り", "Shimekiri", "しめきり"),
          s("が", "ga"),
          s("近い", "chikai", "ちかい"),
          s("ので、", "node,"),
          s("土曜", "doyou", "どよう"),
          s("の", "no"),
          s("シフト", "shifuto", "しふと"),
          s("を", "o"),
          s("変える", "kaeru", "かえる"),
          s("こと", "koto"),
          s("に", "ni"),
          s("しました。", "shimashita."),
        ],
        translation: {
          id: "Karena tenggatnya sudah dekat, saya memutuskan mengubah shift hari Sabtu.",
          en: "Since the deadline is close, I decided to change my Saturday shift.",
        },
      },
      {
        segments: [
          s("会議", "Kaigi", "かいぎ"),
          s("の", "no"),
          s("結果", "kekka", "けっか"),
          s("、", ","),
          s("来月", "raigetsu", "らいげつ"),
          s("から", "kara"),
          s("毎週", "maishuu", "まいしゅう"),
          s("水曜", "suiyou", "すいよう"),
          s("に", "ni"),
          s("集まる", "atsumaru", "あつまる"),
          s("こと", "koto"),
          s("に", "ni"),
          s("なりました。", "narimashita."),
        ],
        translation: {
          id: "Sebagai hasil rapat, diputuskan bahwa mulai bulan depan kita berkumpul setiap Rabu.",
          en: "As a result of the meeting, it was decided that we will gather every Wednesday starting next month.",
        },
      },
      {
        segments: [
          s("ハルカも", "Haruka mo"),
          s("今週末", "konshuumatsu", "こんしゅうまつ"),
          s("の", "no"),
          s("交流会", "kouryuu-kai", "こうりゅうかい"),
          s("に", "ni"),
          s("参加する", "sanka suru", "さんかする"),
          s("こと", "koto"),
          s("に", "ni"),
          s("なった", "natta"),
          s("よ。", "yo."),
        ],
        translation: {
          id: "Haruka juga jadi ikut acara pertukaran akhir pekan ini, lho. (kasual)",
          en: "Haruka ended up joining this weekend's mixer too. (casual)",
        },
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
];
