import type { BilingualText, Locale } from "@/lib/i18n";
import type { Tier } from "@/lib/entitlement";

export type RoadmapStatus = "available" | "in-progress" | "planned";

export interface RoadmapModule {
  id: string;
  group: "foundation" | "jlpt" | "exam";
  title: BilingualText;
  description: BilingualText;
  status: RoadmapStatus;
  itemCount: number;
  secondaryCount?: number;
  secondaryCountLabel?: string;
  plannedScope: BilingualText;
  href?: string;
  tier: Tier;
}

export interface LicenseEntry {
  id: string;
  name: string;
  license: string;
  author: string;
  url?: string;
  usage: BilingualText;
  notes: BilingualText;
  category: "third-party" | "original";
}

export const APP_CONFIG = {
  name: "Hibi",
  kanjiName: "日々",
  meaning: {
    id: "Hari demi hari",
    en: "Day by day",
  } satisfies BilingualText,
  tagline: {
    id: "Belajar bahasa Jepang bertahap untuk pemula hingga N3, plus simulasi JLPT, JFT-Basic, dan SSW.",
    en: "Step-by-step Japanese study from Kana to N3, with JLPT, JFT-Basic, and SSW mock exams.",
  } satisfies BilingualText,
  defaultLocale: "id" as Locale,
  locales: ["id", "en"] as const satisfies readonly Locale[],
} as const;

export const ROADMAP_MODULES: readonly RoadmapModule[] = [
  {
    id: "kana",
    group: "foundation",
    title: { id: "Hiragana & Katakana", en: "Hiragana & Katakana" },
    description: {
      id: "Tabel lengkap dasar, dakuten/handakuten, yoon, dan animasi urutan goresan KanjiVG.",
      en: "Complete basic, dakuten/handakuten, and yoon charts with KanjiVG stroke-order animations.",
    },
    status: "available",
    itemCount: 0,
    plannedScope: { id: "Tabel lengkap + stroke order", en: "Full charts + stroke order" },
    href: "/kana",
    tier: "free",
  },
  {
    id: "n5",
    group: "jlpt",
    title: { id: "Fondasi JLPT N5", en: "JLPT N5 Foundation" },
    description: {
      id: "Kanji dasar, kosakata harian dengan konjugasi otomatis, pola bunpou, dan bacaan dokkai pendek.",
      en: "Core kanji, daily vocabulary with automatic conjugation, bunpou patterns, and short dokkai passages.",
    },
    status: "available",
    itemCount: 0,
    plannedScope: {
      id: "34 unit, 100 kanji, 702 kosakata, 76 grammar, 38 dokkai, 34 choukai",
      en: "34 units, 100 kanji, 702 vocab, 76 grammar, 38 dokkai, 34 choukai",
    },
    href: "/n5",
    tier: "free",
  },
  {
    id: "n4",
    group: "jlpt",
    title: { id: "JLPT N4", en: "JLPT N4" },
    description: {
      id: "Materi lanjutan setelah fondasi N5 stabil. Ditambahkan bertahap per Stage agar kualitas konten tetap terjaga.",
      en: "Next level after the N5 foundation is complete. Added gradually by Stage to keep content quality high.",
    },
    status: "in-progress",
    itemCount: 0,
    plannedScope: {
      id: "1/7 Stage aktif — n4-s1: 5 unit, 30 kanji, 96 kosakata, 14 grammar, 5 dokkai, 5 choukai",
      en: "1/7 Stage active — n4-s1: 5 units, 30 kanji, 96 vocab, 14 grammar, 5 dokkai, 5 choukai",
    },
    href: "/n4",
    tier: "free",
  },
  {
    id: "n3",
    group: "jlpt",
    title: { id: "JLPT N3", en: "JLPT N3" },
    description: {
      id: "Materi tingkat menengah untuk bacaan dan percakapan kerja sehari-hari di Jepang.",
      en: "Intermediate study material for everyday reading and workplace communication in Japan.",
    },
    status: "planned",
    itemCount: 0,
    plannedScope: { id: "Segera hadir", en: "Coming soon" },
    tier: "pro",
  },
  {
    id: "exam-jlpt-n5",
    group: "exam",
    title: { id: "Simulasi Mini JLPT N5", en: "JLPT N5 Mini Mock Exam" },
    description: {
      id: "Dua mode (Latihan & Ujian) dengan timer per sesi dan kunci navigasi antar sesi seperti JLPT asli.",
      en: "Practice and Exam modes with section timers and JLPT-style locked navigation between sections.",
    },
    status: "available",
    itemCount: 0,
    plannedScope: {
      id: "1 paket mini (audio listening ditunda)",
      en: "1 mini set (listening audio deferred)",
    },
    href: "/exams/jlpt-n5-mini",
    tier: "free",
  },
  {
    id: "exam-jft-basic",
    group: "exam",
    title: { id: "Simulasi Mini JFT-Basic", en: "JFT-Basic Mini Mock Exam" },
    description: {
      id: "Format CBT 4 bagian dengan fitur flag soal dan estimasi skala 0–250 (ambang referensi ≥200).",
      en: "4-section CBT format with question flagging and estimated 0–250 scoring (reference pass ≥200).",
    },
    status: "available",
    itemCount: 0,
    plannedScope: {
      id: "1 paket mini (audio listening ditunda)",
      en: "1 mini set (listening audio deferred)",
    },
    href: "/exams/jft-basic-mini",
    tier: "free",
  },
  {
    id: "exam-ssw-food",
    group: "exam",
    title: {
      id: "SSW Pengolahan Makanan",
      en: "SSW Food Processing",
    },
    description: {
      id: "Sektor SSW pertama: istilah kerja, sanitasi, keselamatan pangan, dan skenario singkat.",
      en: "First SSW sector: workplace terms, sanitation, food safety, and short situational items.",
    },
    status: "available",
    itemCount: 0,
    plannedScope: {
      id: "1 paket mini (sektor pertama)",
      en: "1 mini set (first sector)",
    },
    href: "/exams/ssw-food-processing-mini",
    tier: "free",
  },
  {
    id: "exam-ssw-other",
    group: "exam",
    title: {
      id: "Sektor SSW Lainnya",
      en: "Other SSW Sectors",
    },
    description: {
      id: "Kaigo, Restoran, Pertanian, dan sektor lain disiapkan lewat struktur sektor modular.",
      en: "Nursing care, food service, agriculture, and other sectors will follow via modular sector packages.",
    },
    status: "planned",
    itemCount: 0,
    plannedScope: { id: "Segera hadir", en: "Coming soon" },
    tier: "free",
  },
] as const;

export const LICENSE_SOURCES: readonly LicenseEntry[] = [
  {
    id: "hibi-original",
    name: "Hibi Original Content & Code",
    license: "Original Hibi content (separate from open datasets)",
    author: "Hibi Project",
    usage: {
      id: "Kode aplikasi, penjelasan tata bahasa (bunpou), bacaan dokkai, terjemahan Indonesia, dan seluruh soal simulasi.",
      en: "Application code, grammar (bunpou) explanations, dokkai passages, Indonesian translations, and all mock exam items.",
    },
    notes: {
      id: "Seluruh soal simulasi JLPT, JFT-Basic, dan SSW adalah soal orisinal buatan Hibi dan bukan salinan soal resmi berhak cipta.",
      en: "All JLPT, JFT-Basic, and SSW mock questions are original Hibi items, not copies of copyrighted official exams.",
    },
    category: "original",
  },
  {
    id: "kanjivg",
    name: "KanjiVG",
    license: "CC BY-SA 3.0",
    author: "Ulrich Apel",
    url: "https://kanjivg.tagaini.net/",
    usage: {
      id: "Digunakan untuk 278 aset animasi urutan goresan (stroke order) SVG: 148 Kana (Hiragana & Katakana), 100 Kanji JLPT N5 (20 Batch 1 + 80 Batch 2), dan 30 Kanji JLPT N4 (n4-s1).",
      en: "Used for 278 SVG stroke-order animation assets: 148 Kana (Hiragana & Katakana), 100 JLPT N5 Kanji (20 Batch 1 + 80 Batch 2), and 30 JLPT N4 Kanji (n4-s1).",
    },
    notes: {
      id: "Aset SVG turunan mempertahankan komentar hak cipta asli, didokumentasikan di public/kanjivg/ATTRIBUTION.md, dipisahkan dari konten orisinal Hibi, dan mengikuti ketentuan atribusi serta share-alike CC BY-SA 3.0.",
      en: "Derivative SVG assets retain original copyright headers, are documented in public/kanjivg/ATTRIBUTION.md, remain separated from original Hibi content, and follow CC BY-SA 3.0 attribution and share-alike terms.",
    },
    category: "third-party",
  },
  {
    id: "kanjidic2",
    name: "KANJIDIC2",
    license: "CC BY-SA 4.0",
    author: "Electronic Dictionary Research and Development Group (EDRDG)",
    url: "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project",
    usage: {
      id: "Diimpor secara reproducible melalui scripts/import-n5-data.mjs dan scripts/import-n4-data.mjs untuk 110 kanji tambahan (80 JLPT N5 + 30 JLPT N4 n4-s1; bacaan on/kun, arti dasar bahasa Inggris, dan jumlah goresan) dengan metadata provenance per entri.",
      en: "Reproducibly imported via scripts/import-n5-data.mjs and scripts/import-n4-data.mjs for 110 additional kanji (80 JLPT N5 + 30 JLPT N4 n4-s1; on/kun readings, baseline English glosses, and stroke counts) with per-entry provenance metadata.",
    },
    notes: {
      id: "Entri hasil impor ditandai sourceType: 'kanjidic2' dan terpisah tegas dari penjelasan bunpou, bacaan dokkai, serta soal latihan orisinal Hibi. Mematuhi lisensi CC BY-SA 4.0.",
      en: "Imported entries are tagged sourceType: 'kanjidic2' and remain strictly separated from original Hibi bunpou explanations, dokkai passages, and practice items under CC BY-SA 4.0.",
    },
    category: "third-party",
  },
  {
    id: "jmdict",
    name: "JMdict",
    license: "CC BY-SA 4.0",
    author: "Electronic Dictionary Research and Development Group (EDRDG)",
    url: "https://www.edrdg.org/jmdict/j_jmdict.html",
    usage: {
      id: "Diimpor secara reproducible melalui scripts/import-n5-data.mjs dan scripts/import-n4-data.mjs untuk 730 kosakata tambahan (634 JLPT N5 [620 cocok langsung ent_seq JMdict] + 96 JLPT N4 n4-s1 [96 cocok langsung]) beserta metadata provenance dan status review terjemahan Indonesia (100% entri n4-s1 berstatus reviewed).",
      en: "Reproducibly imported via scripts/import-n5-data.mjs and scripts/import-n4-data.mjs for 730 additional vocabulary entries (634 JLPT N5 [620 matched directly to JMdict ent_seq IDs] + 96 JLPT N4 n4-s1 [96 matched directly]) with provenance metadata and Indonesian translation review status (100% of n4-s1 entries reviewed).",
    },
    notes: {
      id: "Entri hasil impor ditandai sourceType: 'jmdict' dengan metadata provenance per entri; seluruh glosarium Indonesia yang aktif di bundle produksi (N5 dan n4-s1) sudah berstatus reviewed. Seluruhnya dipisahkan tegas dari konten orisinal Hibi sesuai CC BY-SA 4.0.",
      en: "Imported entries are tagged sourceType: 'jmdict' with per-entry provenance metadata; all Indonesian glosses active in the production bundle (N5 and n4-s1) are reviewed. All imported entries remain separated from original Hibi content under CC BY-SA 4.0.",
    },
    category: "third-party",
  },
] as const;
