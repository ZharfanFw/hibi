import type { ExamPackage } from "@/lib/content/schema";
import { JLPT_N5_FULL_GRAMMAR_SECTION } from "./exams-jlpt-n5-full-grammar";
import { JLPT_N5_FULL_LISTENING_SECTION } from "./exams-jlpt-n5-full-listening";
import { JLPT_N5_FULL_VOCAB_SECTION } from "./exams-jlpt-n5-full-vocab";

export const JLPT_N5_FULL_EXAM: ExamPackage = {
  id: "exam-jlpt-n5-full",
  examType: "jlpt",
  title: {
    id: "Simulasi Penuh JLPT N5 (Full Mock Exam)",
    en: "JLPT N5 Full Mock Exam",
  },
  description: {
    id: "Simulasi lengkap berformat JLPT N5 resmi: 35 soal Kosakata (25m), 32 soal Tata Bahasa & Bacaan (50m), dan 24 soal Listening (30m) dengan pembobotan 120 + 60 = 180 serta mode ujian ketat.",
    en: "Full JLPT N5-format mock exam: 35 Vocabulary questions (25m), 32 Grammar & Reading questions (50m), and 24 Listening questions (30m), weighted 120 + 60 = 180 with strict exam mode.",
  },
  scaleMax: 180,
  passingScore: 80,
  passingSectionMin: 19,
  lockSectionBackNavigation: true,
  sections: [
    JLPT_N5_FULL_VOCAB_SECTION,
    JLPT_N5_FULL_GRAMMAR_SECTION,
    JLPT_N5_FULL_LISTENING_SECTION,
  ],
  tier: "free",
  sourceType: "original",
};
