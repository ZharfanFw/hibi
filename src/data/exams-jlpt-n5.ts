import type { ExamPackage } from "@/lib/content/schema";
import {
  JLPT_N5_EXTRA_GRAMMAR_QUESTIONS,
  JLPT_N5_EXTRA_VOCAB_QUESTIONS,
} from "./exams-jlpt-n5-extra";

export const JLPT_N5_MINI_EXAM: ExamPackage = {
  id: "exam-jlpt-n5-mini",
  examType: "jlpt",
  title: {
    id: "Simulasi Mini JLPT N5",
    en: "JLPT N5 Mini Mock Exam",
  },
  description: {
    id: "Paket simulasi mini orisinal JLPT N5 berisi seksi Kosakata/Kanji, Tata Bahasa/Membaca, serta slot Listening (audio ditunda).",
    en: "Original JLPT N5 mini mock exam covering Vocabulary/Kanji, Grammar/Reading, and a deferred Listening slot.",
  },
  scaleMax: 180,
  passingScore: 80,
  passingSectionMin: 19,
  lockSectionBackNavigation: true,
  tier: "free",
  sourceType: "original",
  sections: [
    {
      id: "exam-jlpt-n5-mini-sec-vocab",
      title: {
        id: "Kosakata & Kanji",
        en: "Vocabulary & Kanji",
      },
      kind: "vocab-kanji",
      timeLimitSec: 1200,
      allowFlag: false,
      questions: [
        {
          id: "exam-jlpt-n5-mini-q1",
          type: "kanji",
          prompt: {
            id: "Pilih cara baca yang benar untuk kanji yang ditandai dalam kalimat berikut.",
            en: "Choose the correct reading for the kanji in the sentence below.",
          },
          segments: [
            { surface: "日本", reading: "にほん", romaji: "nihon", refId: "vocab-n5-nihon" },
            { surface: "の", romaji: "no" },
            { surface: "水", romaji: "mizu", refId: "kanji-n5-sui" },
            { surface: "は", romaji: "wa" },
            { surface: "きれいです。", romaji: "kirei desu." },
          ],
          options: [
            { id: "a", label: { id: "みず (mizu)", en: "みず (mizu)" } },
            { id: "b", label: { id: "ひ (hi)", en: "ひ (hi)" } },
            { id: "c", label: { id: "つき (tsuki)", en: "つき (tsuki)" } },
            { id: "d", label: { id: "かわ (kawa)", en: "かわ (kawa)" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Kanji 水 dibaca みず (mizu) yang berarti air. ひ berarti api/hari, つき berarti bulan, dan かわ berarti sungai.",
            en: "The kanji 水 is read みず (mizu), meaning water. ひ means fire/day, つき means moon, and かわ means river.",
          },
          refIds: ["kanji-n5-sui", "vocab-n5-mizu"],
        },
        {
          id: "exam-jlpt-n5-mini-q2",
          type: "kanji",
          prompt: {
            id: "Apa arti dari kosakata 毎日 (まいにち)?",
            en: "What is the meaning of 毎日 (まいにち)?",
          },
          segments: [
            { surface: "毎日", reading: "まいにち", romaji: "mainichi", refId: "vocab-n5-mainichi" },
            { surface: "日本語", reading: "にほんご", romaji: "nihongo", refId: "vocab-n5-nihongo" },
            { surface: "を", romaji: "o" },
            { surface: "勉強します。", reading: "べんきょうします", romaji: "benkyou shimasu." },
          ],
          options: [
            { id: "a", label: { id: "setiap minggu", en: "every week" } },
            { id: "b", label: { id: "setiap hari", en: "every day" } },
            { id: "c", label: { id: "setiap bulan", en: "every month" } },
            { id: "d", label: { id: "setiap pagi", en: "every morning" } },
          ],
          answerOptionId: "b",
          explanation: {
            id: "毎日 (まいにち) berarti 'setiap hari'. Kanji 毎 berarti setiap dan 日 berarti hari.",
            en: "毎日 (mainichi) means 'every day'. 毎 means every and 日 means day.",
          },
          refIds: ["vocab-n5-mainichi", "kanji-n5-nichi"],
        },
        {
          id: "exam-jlpt-n5-mini-q3",
          type: "vocab",
          prompt: {
            id: "Pilih kata kerja yang paling tepat untuk melengkapi kalimat.",
            en: "Choose the most appropriate verb to complete the sentence.",
          },
          segments: [
            { surface: "朝", reading: "あさ", romaji: "asa", refId: "vocab-n5-asa" },
            { surface: "、", romaji: "," },
            { surface: "水", reading: "みず", romaji: "mizu", refId: "vocab-n5-mizu" },
            { surface: "を", romaji: "o" },
            { surface: "（　）。", romaji: "( )." },
          ],
          options: [
            { id: "a", label: { id: "よみます (membaca)", en: "よみます (read)" } },
            { id: "b", label: { id: "みます (melihat)", en: "みます (watch/see)" } },
            { id: "c", label: { id: "のみます (minum)", en: "のみます (drink)" } },
            { id: "d", label: { id: "ききます (mendengar)", en: "ききます (listen)" } },
          ],
          answerOptionId: "c",
          explanation: {
            id: "Karena objeknya adalah 水 (air), kata kerja yang tepat adalah のみます (minum) dari bentuk kamus 飲む.",
            en: "Since the object is 水 (water), the right verb is のみます (drink), from 飲む.",
          },
          refIds: ["vocab-n5-mizu", "vocab-n5-nomu"],
        },
        {
          id: "exam-jlpt-n5-mini-q4",
          type: "vocab",
          prompt: {
            id: "Hari apakah 月曜日 (げつようび)?",
            en: "Which day of the week is 月曜日 (げつようび)?",
          },
          options: [
            { id: "a", label: { id: "Senin", en: "Monday" } },
            { id: "b", label: { id: "Selasa", en: "Tuesday" } },
            { id: "c", label: { id: "Minggu", en: "Sunday" } },
            { id: "d", label: { id: "Rabu", en: "Wednesday" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "月曜日 (げつようび) berarti hari Senin. 火曜日 Selasa dan 日曜日 Minggu.",
            en: "月曜日 (getsuyoubi) means Monday. 火曜日 is Tuesday and 日曜日 is Sunday.",
          },
          refIds: ["vocab-n5-getsuyoubi", "kanji-n5-getsu"],
        },
        {
          id: "exam-jlpt-n5-mini-q5",
          type: "kanji",
          prompt: {
            id: "Pilih kata yang menggunakan kanji 火 dengan arti 'hari Selasa'.",
            en: "Choose the word using kanji 火 that means 'Tuesday'.",
          },
          options: [
            { id: "a", label: { id: "日曜日 (にちようび)", en: "日曜日 (nichiyoubi)" } },
            { id: "b", label: { id: "火曜日 (かようび)", en: "火曜日 (kayoubi)" } },
            { id: "c", label: { id: "月曜日 (げつようび)", en: "月曜日 (getsuyoubi)" } },
            { id: "d", label: { id: "毎日 (まいにち)", en: "毎日 (mainichi)" } },
          ],
          answerOptionId: "b",
          explanation: {
            id: "火曜日 (かようび) memakai kanji 火 (api) dan berarti hari Selasa.",
            en: "火曜日 (kayoubi) uses the kanji 火 (fire) and means Tuesday.",
          },
          refIds: ["kanji-n5-ka", "vocab-n5-kayoubi"],
        },
        ...JLPT_N5_EXTRA_VOCAB_QUESTIONS,
      ],
    },
    {
      id: "exam-jlpt-n5-mini-sec-grammar",
      title: {
        id: "Tata Bahasa & Membaca",
        en: "Grammar & Reading",
      },
      kind: "grammar-reading",
      timeLimitSec: 1500,
      allowFlag: false,
      questions: [
        {
          id: "exam-jlpt-n5-mini-q6",
          type: "grammar",
          prompt: {
            id: "Pilih partikel yang tepat: わたし（　）学生です。",
            en: "Choose the right particle: わたし（　）学生です。",
          },
          options: [
            { id: "a", label: { id: "は", en: "は (wa)" } },
            { id: "b", label: { id: "を", en: "を (o)" } },
            { id: "c", label: { id: "に", en: "に (ni)" } },
            { id: "d", label: { id: "で", en: "で (de)" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Partikel は (dibaca 'wa') menandai topik kalimat: 'Saya adalah pelajar.'",
            en: "The particle は (pronounced 'wa') marks the sentence topic: 'I am a student.'",
          },
          refIds: ["grammar-n5-wa-desu", "vocab-n5-gakusei"],
        },
        {
          id: "exam-jlpt-n5-mini-q7",
          type: "grammar",
          prompt: {
            id: "Pilih partikel objek yang tepat: 毎日、本（　）よみます。",
            en: "Choose the right object particle: 毎日、本（　）よみます。",
          },
          options: [
            { id: "a", label: { id: "は", en: "は (wa)" } },
            { id: "b", label: { id: "を", en: "を (o)" } },
            { id: "c", label: { id: "と", en: "と (to)" } },
            { id: "d", label: { id: "の", en: "の (no)" } },
          ],
          answerOptionId: "b",
          explanation: {
            id: "Partikel を (dibaca 'o') menandai objek langsung dari kata kerja transitif よみます (membaca).",
            en: "The particle を (pronounced 'o') marks the direct object of the verb よみます (to read).",
          },
          refIds: ["grammar-n5-wo-verb", "vocab-n5-hon", "vocab-n5-yomu"],
        },
        {
          id: "exam-jlpt-n5-mini-q8",
          type: "grammar",
          prompt: {
            id: "Pilih partikel tujuan yang tepat: 今日、日本（　）いきます。",
            en: "Choose the right destination particle: 今日、日本（　）いきます。",
          },
          options: [
            { id: "a", label: { id: "を", en: "を (o)" } },
            { id: "b", label: { id: "の", en: "の (no)" } },
            { id: "c", label: { id: "に", en: "に (ni)" } },
            { id: "d", label: { id: "は", en: "は (wa)" } },
          ],
          answerOptionId: "c",
          explanation: {
            id: "Partikel に digunakan bersama kata kerja perpindahan seperti いきます untuk menandai tujuan.",
            en: "The particle に is used with motion verbs like いきます to mark the destination.",
          },
          refIds: ["grammar-n5-ni-iku", "vocab-n5-nihon", "vocab-n5-iku"],
        },
        {
          id: "exam-jlpt-n5-mini-q9",
          type: "grammar",
          prompt: {
            id: "Pilih pola ajakan sopan: いっしょに ごはんを（　）。",
            en: "Choose the polite invitation form: いっしょに ごはんを（　）。",
          },
          options: [
            { id: "a", label: { id: "たべません", en: "tabemasen" } },
            { id: "b", label: { id: "たべました", en: "tabemashita" } },
            { id: "c", label: { id: "たべます", en: "tabemasu" } },
            { id: "d", label: { id: "たべましょう", en: "tabemashou" } },
          ],
          answerOptionId: "d",
          explanation: {
            id: "Bentuk 〜ましょう menyatakan ajakan sopan ('ayo makan bersama').",
            en: "The 〜mashou form expresses a polite invitation ('let's eat together').",
          },
          refIds: ["grammar-n5-mashou", "vocab-n5-taberu"],
        },
        {
          id: "exam-jlpt-n5-mini-q10",
          type: "reading",
          prompt: {
            id: "Bacaan singkat: 「わたしは 毎日 朝、日本語を 勉強します。先生は やさしいです。」 Apa yang dilakukan penulis setiap pagi?",
            en: "Short passage: 'Every morning I study Japanese. My teacher is kind.' What does the writer do every morning?",
          },
          options: [
            { id: "a", label: { id: "minum air", en: "drinks water" } },
            { id: "b", label: { id: "belajar bahasa Jepang", en: "studies Japanese" } },
            { id: "c", label: { id: "pergi ke Jepang", en: "goes to Japan" } },
            { id: "d", label: { id: "membaca majalah", en: "reads a magazine" } },
          ],
          answerOptionId: "b",
          explanation: {
            id: "Kalimat pertama menyatakan 毎日 朝、日本語を 勉強します (setiap pagi belajar bahasa Jepang).",
            en: "The first sentence states 毎日 朝、日本語を 勉強します (studies Japanese every morning).",
          },
          refIds: ["vocab-n5-nihongo", "vocab-n5-benkyou-suru", "vocab-n5-sensei"],
        },
        ...JLPT_N5_EXTRA_GRAMMAR_QUESTIONS,
      ],
    },
    {
      id: "exam-jlpt-n5-mini-sec-listening",
      title: {
        id: "Listening (Choukai)",
        en: "Listening (Choukai)",
      },
      kind: "listening",
      timeLimitSec: 600,
      allowFlag: false,
      questions: [
        {
          id: "exam-jlpt-n5-mini-q11",
          type: "listening",
          prompt: {
            id: "Apa yang akan dilakukan pembicara besok pagi?",
            en: "What will the speaker do tomorrow morning?",
          },
          options: [
            { id: "a", label: { id: "pergi ke sekolah", en: "go to school" } },
            { id: "b", label: { id: "tidur di rumah", en: "sleep at home" } },
            { id: "c", label: { id: "membeli buku", en: "buy a book" } },
            { id: "d", label: { id: "minum kopi", en: "drink coffee" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Pembicara mengatakan akan pergi ke sekolah besok pagi (あしたの あさ、がっこうに いきます).",
            en: "The speaker says they will go to school tomorrow morning.",
          },
          audio: {
            transcript: {
              id: "A: あしたの あさ、なにを しますか。\nB: がっこうに いきます。にほんごの べんきょうが あります。",
              en: "A: What are you doing tomorrow morning?\nB: I am going to school. I have Japanese class.",
            },
          },
          refIds: ["vocab-n5-asa", "vocab-n5-iku"],
        },
        {
          id: "exam-jlpt-n5-mini-q12",
          type: "listening",
          prompt: {
            id: "Di mana kedua pembicara akan bertemu?",
            en: "Where will the two speakers meet?",
          },
          options: [
            { id: "a", label: { id: "di rumah", en: "at home" } },
            { id: "b", label: { id: "di sekolah", en: "at school" } },
            { id: "c", label: { id: "di stasiun", en: "at the station" } },
            { id: "d", label: { id: "di restoran", en: "at a restaurant" } },
          ],
          answerOptionId: "c",
          explanation: {
            id: "Mereka sepakat bertemu di depan stasiun (えきの まえで あいましょう).",
            en: "They agree to meet in front of the station (eki no mae de aimashou).",
          },
          audio: {
            transcript: {
              id: "A: にちようび、どこで あいましょうか。\nB: えきの まえで あいましょう。",
              en: "A: Where shall we meet on Sunday?\nB: Let's meet in front of the station.",
            },
          },
          refIds: ["vocab-n5-nichiyoubi", "grammar-n5-de-place"],
        },
      ],
    },
  ],
};

export const EXAM_PACKAGES: readonly ExamPackage[] = [JLPT_N5_MINI_EXAM];

export function getExamSlug(pkg: ExamPackage): string {
  return pkg.id.replace(/^exam-/, "");
}

export function findExamBySlug(slug: string): ExamPackage | undefined {
  return EXAM_PACKAGES.find((pkg) => getExamSlug(pkg) === slug || pkg.id === slug);
}
