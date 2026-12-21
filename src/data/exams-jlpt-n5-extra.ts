import type { QuizQuestion } from "@/lib/content/schema";

function q(
  id: string,
  type: QuizQuestion["type"],
  promptId: string,
  promptEn: string,
  opts: readonly [string, string, string, string],
  answer: "a" | "b" | "c" | "d",
  expId: string,
  expEn: string,
): QuizQuestion {
  const letters = ["a", "b", "c", "d"] as const;
  return {
    id,
    type,
    prompt: { id: promptId, en: promptEn },
    options: opts.map((label, idx) => ({
      id: letters[idx],
      label: { id: label, en: label },
    })),
    answerOptionId: answer,
    explanation: { id: expId, en: expEn },
  };
}

export const JLPT_N5_EXTRA_VOCAB_QUESTIONS: readonly QuizQuestion[] = [
  q("exam-jlpt-n5-mini-q13", "kanji", "Pilih cara baca yang benar untuk 「今年」.", "Choose the correct reading for 「今年」.", ["らいねん", "きょねん", "ことし", "まいとし"], "c", "今年 dibaca ことし (kotoshi) dan berarti tahun ini.", "今年 is read ことし (kotoshi) and means this year."),
  q("exam-jlpt-n5-mini-q14", "kanji", "Apa arti kanji 「駅」?", "What does the kanji 「駅」 mean?", ["Stasiun / Station", "Bandara / Airport", "Perusahaan / Company", "Sekolah / School"], "a", "駅 (えき) berarti stasiun kereta.", "駅 (eki) means train station."),
  q("exam-jlpt-n5-mini-q15", "kanji", "Pilih cara baca yang tepat untuk 「三日」.", "Choose the right reading for 「三日」.", ["さんにち", "ふつか", "みっか", "よっか"], "c", "Tanggal 3 atau 3 hari dibaca みっか (mikka).", "The 3rd of the month / three days is read みっか (mikka)."),
  q("exam-jlpt-n5-mini-q16", "kanji", "Kanji yang berarti 'utara' adalah...", "Which kanji means 'north'?", ["南", "東", "西", "北"], "d", "北 (きた) berarti utara.", "北 (kita) means north."),
  q("exam-jlpt-n5-mini-q17", "kanji", "Pilih cara baca untuk 「電車」.", "Choose the reading for 「電車」.", ["じどうしゃ", "じてんしゃ", "でんしゃ", "でんわ"], "c", "電車 dibaca でんしゃ (densha) dan berarti kereta listrik.", "電車 is read でんしゃ (densha), meaning electric train."),
  q("exam-jlpt-n5-mini-q18", "vocab", "「図書館」 adalah tempat untuk...", "A 「図書館」 is a place to...", ["Beli obat / Buy medicine", "Baca & pinjam buku / Read & borrow books", "Naik pesawat / Board a plane", "Kirim surat / Mail a letter"], "b", "図書館 (としょかん) berarti perpustakaan.", "図書館 (toshokan) means library."),
  q("exam-jlpt-n5-mini-q19", "vocab", "Lawan kata dari 「新しい」 adalah...", "The opposite of 「新しい」 is...", ["高い", "古い", "安い", "長い"], "b", "新しい (baru) berlawanan dengan 古い (lama/tua).", "新しい (new) opposes 古い (old)."),
  q("exam-jlpt-n5-mini-q20", "vocab", "Kata 「傘」 digunakan saat...", "A 「傘」 is used when...", ["Cuaca cerah / Sunny", "Turun hujan / Raining", "Musim gugur / Autumn", "Malam hari / Night"], "b", "傘 (かさ) berarti payung.", "傘 (kasa) means umbrella."),
  q("exam-jlpt-n5-mini-q21", "vocab", "Pilih kata kerja untuk 'meminjam'.", "Choose the verb meaning 'to borrow'.", ["貸す", "借りる", "返す", "渡す"], "b", "借りる (かりる) berarti meminjam; 貸す berarti meminjamkan.", "借りる means to borrow; 貸す means to lend."),
  q("exam-jlpt-n5-mini-q22", "vocab", "Apa arti 「お釣り」?", "What does 「お釣り」 mean?", ["Uang kembalian / Change", "Struk / Receipt", "Kartu / Card", "Harga / Price"], "a", "お釣り (おつり) berarti uang kembalian.", "お釣り (otsuri) means monetary change."),
  q("exam-jlpt-n5-mini-q23", "vocab", "Sebutan sopan untuk ibu orang lain adalah...", "The polite word for someone else's mother is...", ["母", "お父さん", "お母さん", "お姉さん"], "c", "お母さん dipakai untuk ibu orang lain atau menyapa ibu sendiri.", "お母さん refers politely to someone else's mother."),
  q("exam-jlpt-n5-mini-q24", "vocab", "Kata 「宿題」 berarti...", "What does 「宿題」 mean?", ["Ujian / Exam", "PR / Homework", "Latihan / Practice", "Pelajaran / Class"], "b", "宿題 (しゅくだい) berarti pekerjaan rumah.", "宿題 (shukudai) means homework."),
  q("exam-jlpt-n5-mini-q25", "kanji", "Pilih arti dari 「白」 dan 「赤」 secara berurutan.", "Choose the meanings of 「白」 and 「赤」 in order.", ["Hitam & biru / Black & blue", "Putih & merah / White & red", "Kuning & hijau / Yellow & green", "Merah & putih / Red & white"], "b", "白 (しろ) berarti putih, 赤 (あか) berarti merah.", "白 (shiro) means white and 赤 (aka) means red."),
];

export const JLPT_N5_EXTRA_GRAMMAR_QUESTIONS: readonly QuizQuestion[] = [
  q("exam-jlpt-n5-mini-q26", "grammar", "九時（　）五時まで勉強します。", "I study from 9 ( ) 5 o'clock.", ["に", "から", "まで", "で"], "b", "から berpasangan dengan まで untuk menyatakan rentang waktu.", "から pairs with まで for a time range."),
  q("exam-jlpt-n5-mini-q27", "grammar", "部屋に犬が（　）。", "There is a dog in the room.", ["あります", "います", "します", "なります"], "b", "Hewan dan manusia memakai います untuk keberadaan.", "Use います for living beings like dogs."),
  q("exam-jlpt-n5-mini-q28", "grammar", "机（　）下に猫がいます。", "There is a cat under the desk.", ["に", "で", "の", "を"], "c", "Kata benda acuan dihubungkan dengan の sebelum 下/上/中.", "Use の before relative position words like 下/上/中."),
  q("exam-jlpt-n5-mini-q29", "grammar", "電車（　）会社へ行きます。", "I go to the company by train.", ["に", "へ", "で", "を"], "c", "Sarana transportasi ditandai partikel で.", "Use で to indicate the means of transportation."),
  q("exam-jlpt-n5-mini-q30", "grammar", "昨日、とても（　）です。", "Yesterday it was very cold.", ["寒い", "寒かった", "寒くない", "寒く"], "b", "Kata sifat-い dalam bentuk lampau positif menjadi 〜かった.", "Past affirmative i-adjectives end in 〜かった."),
  q("exam-jlpt-n5-mini-q31", "grammar", "春は暖かく（　）。", "It becomes warm in spring.", ["なります", "あります", "います", "します"], "a", "〜くなります menyatakan perubahan keadaan.", "〜くなります expresses becoming."),
  q("exam-jlpt-n5-mini-q32", "grammar", "夏（　）秋のほうが涼しいです。", "Autumn is cooler than summer.", ["から", "まで", "より", "ほど"], "c", "A より B のほうが dipakai untuk perbandingan.", "Use より with のほうが to compare two things."),
  q("exam-jlpt-n5-mini-q33", "grammar", "ここに座って（　）いいですか。", "May I sit here?", ["は", "も", "で", "に"], "b", "〜てもいいですか digunakan untuk meminta izin.", "〜てもいいですか asks for permission."),
  q("exam-jlpt-n5-mini-q34", "grammar", "寝る（　）、歯を磨きます。", "Before going to bed, I brush my teeth.", ["後で", "前に", "から", "まで"], "b", "Bentuk kamus + 前に berarti 'sebelum melakukan'.", "Dictionary form + 前に means 'before doing'."),
  q("exam-jlpt-n5-mini-q35", "grammar", "テレビをあまり（　）。", "I do not watch TV very often.", ["見ます", "見ました", "見ません", "見ています"], "c", "あまり selalu berpasangan dengan bentuk negatif.", "あまり must pair with a negative predicate."),
  q("exam-jlpt-n5-mini-q36", "grammar", "日本に行った（　）があります。", "I have been to Japan.", ["もの", "こと", "ところ", "とき"], "b", "〜たことがあります menyatakan pengalaman.", "〜たことがあります expresses past experience."),
  q("exam-jlpt-n5-mini-q37", "grammar", "この料理は安くて（　）です。", "This dish is cheap and delicious.", ["おいしい", "おいしく", "おいしかった", "おいしくて"], "a", "Kata sifat terakhir menentukan bentuk akhir kalimat.", "The final adjective carries the sentence ending."),
  q("exam-jlpt-n5-mini-q38", "reading", "「駅で切符を買って、電車に乗りました。一時間ぐらいかかりました。」Apa yang dilakukan pertama?", "What was done first in the sentence above?", ["Naik kereta / Boarded train", "Membeli tiket / Bought ticket", "Tiba di stasiun / Arrived", "Pulang ke rumah / Went home"], "b", "Urutan bentuk 〜て menunjukkan 切符を買って dilakukan lebih dulu sebelum 電車に乗りました.", "The te-form sequence shows buying the ticket happened before boarding the train."),
];
