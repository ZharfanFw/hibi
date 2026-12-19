import type { Locale } from "./i18n";

export interface UiMessages {
  nav: {
    roadmap: string;
    licenses: string;
    primaryLabel: string;
    mobileLabel: string;
    skipToContent: string;
  };
  controls: {
    groupLabel: string;
    furigana: string;
    furiganaOn: string;
    furiganaOff: string;
    romaji: string;
    romajiOn: string;
    romajiOff: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    switchLanguage: string;
    preferencesLoading: string;
    preferencesErrorTitle: string;
    preferencesErrorBody: string;
    preferencesErrorInline: string;
    retry: string;
    resetLocalData: string;
  };
  fallback: {
    badge: string;
    ariaLabel: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    previewLabel: string;
    previewMeaning: string;
    previewHint: string;
    storageSummaryTitle: string;
    storageLocalBadge: string;
    storageSummaryBody: string;
    storageEmptyTitle: string;
    storageEmptyBody: string;
    statTrackedItems: string;
    statSrsCards: string;
    statExamAttempts: string;
    statWrongBank: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    groupFoundation: string;
    groupJlpt: string;
    groupExam: string;
    statusAvailable: string;
    statusInProgress: string;
    statusPlanned: string;
    itemCountLabel: string;
    noModulesAvailable: string;
  };
  licenses: {
    backHome: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    originalHeading: string;
    originalDesc: string;
    thirdPartyHeading: string;
    thirdPartyDesc: string;
    authorLabel: string;
    licenseLabel: string;
    usageLabel: string;
    visitSource: string;
  };
  footer: {
    disclaimer: string;
    licenseLink: string;
    localFirstNote: string;
  };
}

const ID_MESSAGES: UiMessages = {
  nav: {
    roadmap: "Peta Materi",
    licenses: "Sumber & Lisensi",
    primaryLabel: "Navigasi utama",
    mobileLabel: "Navigasi seluler",
    skipToContent: "Langsung ke konten utama",
  },
  controls: {
    groupLabel: "Kontrol tampilan dan bantuan baca",
    furigana: "Furigana",
    furiganaOn: "Furigana aktif",
    furiganaOff: "Furigana mati",
    romaji: "Romaji",
    romajiOn: "Romaji aktif",
    romajiOff: "Romaji mati",
    theme: "Tema",
    themeLight: "Terang",
    themeDark: "Gelap",
    themeSystem: "Sistem",
    switchLanguage: "Ganti bahasa ke English",
    preferencesLoading: "Memuat preferensi belajar...",
    preferencesErrorTitle: "Data lokal tidak dapat dibaca",
    preferencesErrorBody:
      "Data progres yang tersimpan di browser rusak atau tidak cocok versinya. Anda dapat mencoba ulang atau mengatur ulang penyimpanan lokal.",
    preferencesErrorInline:
      "Ringkasan progres ditunda hingga data lokal diperbaiki lewat bilah peringatan di atas.",
    retry: "Coba ulang",
    resetLocalData: "Reset data lokal",
  },
  fallback: {
    badge: "ID",
    ariaLabel: "Belum diterjemahkan ke Bahasa Inggris; menampilkan teks Bahasa Indonesia.",
  },
  home: {
    heroEyebrow: "Ruang belajar bahasa Jepang",
    heroTitle: "Belajar tenang, bertahap, hari demi hari.",
    heroSubtitle:
      "Fondasi Hiragana, Katakana, materi N5 hingga N3, animasi urutan goresan, serta simulasi JLPT, JFT-Basic, dan SSW — dirancang untuk ritme belajar harian tanpa gangguan.",
    previewLabel: "Pratinjau bantuan baca",
    previewMeaning: "Setiap hari, saya belajar bahasa Jepang.",
    previewHint:
      "Gunakan tombol Furigana dan Romaji di bilah atas untuk melatih kemampuan membaca tanpa bantuan huruf Latin.",
    storageSummaryTitle: "Progres lokal di perangkat ini",
    storageLocalBadge: "Tanpa akun",
    storageSummaryBody:
      "Preferensi baca, status hafalan, jadwal review SRS, dan riwayat simulasi tersimpan langsung di browser Anda.",
    storageEmptyTitle: "Belum ada sesi belajar tercatat",
    storageEmptyBody:
      "Modul Kana dan fondasi N5 sedang disiapkan pada tahap berikutnya. Begitu tersedia, progres dan jadwal review Anda akan muncul di sini.",
    statTrackedItems: "Item dilacak",
    statSrsCards: "Kartu SRS",
    statExamAttempts: "Riwayat simulasi",
    statWrongBank: "Soal salah",
    roadmapTitle: "Peta Materi & Cakupan Nyata",
    roadmapSubtitle:
      "Materi ditambahkan bertahap dari Kana dan N5 agar setiap item tetap akurat. Tidak ada halaman kosong buntu atau angka palsu.",
    groupFoundation: "Dasar Tulisan",
    groupJlpt: "Kurikulum JLPT",
    groupExam: "Simulasi Ujian",
    statusAvailable: "Tersedia",
    statusInProgress: "Dalam Penyusunan",
    statusPlanned: "Segera Hadir",
    itemCountLabel: "item terverifikasi",
    noModulesAvailable: "Belum ada modul yang terdaftar pada kategori ini.",
  },
  licenses: {
    backHome: "Kembali ke Beranda",
    eyebrow: "Transparansi data",
    title: "Sumber & Lisensi",
    subtitle:
      "Hibi memisahkan konten orisinal dan kode aplikasi dari dataset referensi pihak ketiga berlisensi terbuka agar kepatuhan atribusi selalu jelas.",
    originalHeading: "Konten & Kode Orisinal Hibi",
    originalDesc:
      "Penjelasan materi berbahasa Indonesia dan Inggris, kalimat contoh buatan sendiri, serta seluruh soal simulasi.",
    thirdPartyHeading: "Dataset Pihak Ketiga (Terbuka)",
    thirdPartyDesc:
      "Sumber referensi terbuka yang direncanakan atau digunakan sesuai ketentuan atribusi dan share-alike masing-masing.",
    authorLabel: "Penyusun",
    licenseLabel: "Lisensi",
    usageLabel: "Penggunaan",
    visitSource: "Kunjungi sumber resmi",
  },
  footer: {
    disclaimer:
      "Seluruh simulasi JLPT, JFT-Basic, dan SSW merupakan soal latihan orisinal dengan skor estimasi lokal, bukan materi atau skor resmi.",
    licenseLink: "Sumber & Lisensi",
    localFirstNote: "Penyimpanan lokal · Tanpa pelacakan bawaan",
  },
};

const EN_MESSAGES: UiMessages = {
  nav: {
    roadmap: "Roadmap",
    licenses: "Sources & Licenses",
    primaryLabel: "Primary navigation",
    mobileLabel: "Mobile navigation",
    skipToContent: "Skip to main content",
  },
  controls: {
    groupLabel: "Display and reading-aid controls",
    furigana: "Furigana",
    furiganaOn: "Furigana on",
    furiganaOff: "Furigana off",
    romaji: "Romaji",
    romajiOn: "Romaji on",
    romajiOff: "Romaji off",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    switchLanguage: "Switch language to Bahasa Indonesia",
    preferencesLoading: "Loading study preferences...",
    preferencesErrorTitle: "Local progress could not be read",
    preferencesErrorBody:
      "Saved progress data in this browser is corrupted or from an incompatible schema version. Retry loading or reset local storage.",
    preferencesErrorInline:
      "Progress summary is paused until local storage is recovered using the banner above.",
    retry: "Retry",
    resetLocalData: "Reset local data",
  },
  fallback: {
    badge: "ID",
    ariaLabel: "Not yet translated to English; showing Indonesian source text.",
  },
  home: {
    heroEyebrow: "Japanese study workspace",
    heroTitle: "Steady Japanese study, day by day.",
    heroSubtitle:
      "Hiragana, Katakana, N5 to N3 foundations, stroke-order animations, and JLPT, JFT-Basic, and SSW mock exams — built for calm daily practice.",
    previewLabel: "Reading-aid preview",
    previewMeaning: "Every day, I study Japanese.",
    previewHint:
      "Use the Furigana and Romaji toggles in the top bar to gradually phase out Latin reading aids.",
    storageSummaryTitle: "Local progress on this device",
    storageLocalBadge: "No account",
    storageSummaryBody:
      "Reading preferences, mastery states, SRS review schedules, and exam history stay directly in your browser.",
    storageEmptyTitle: "No study sessions recorded yet",
    storageEmptyBody:
      "Kana charts and the N5 foundation slice are being built next. Once live, your mastery counts and due reviews will appear here.",
    statTrackedItems: "Tracked items",
    statSrsCards: "SRS cards",
    statExamAttempts: "Exam attempts",
    statWrongBank: "Wrong bank",
    roadmapTitle: "Roadmap & Honest Coverage",
    roadmapSubtitle:
      "Content is added gradually from Kana and N5 so every entry stays accurate. No empty dead-end pages or inflated metrics.",
    groupFoundation: "Writing Foundations",
    groupJlpt: "JLPT Curriculum",
    groupExam: "Mock Exams",
    statusAvailable: "Available",
    statusInProgress: "In Progress",
    statusPlanned: "Coming Soon",
    itemCountLabel: "verified items",
    noModulesAvailable: "No modules are listed under this category yet.",
  },
  licenses: {
    backHome: "Back to Home",
    eyebrow: "Data transparency",
    title: "Sources & Licenses",
    subtitle:
      "Hibi keeps original content and application code strictly separate from open-licensed third-party reference datasets so attribution stays unambiguous.",
    originalHeading: "Original Hibi Content & Code",
    originalDesc:
      "Indonesian and English explanations, original example sentences, and all mock exam questions.",
    thirdPartyHeading: "Open-Licensed Third-Party Datasets",
    thirdPartyDesc:
      "Open reference datasets planned or used in compliance with their respective attribution and share-alike terms.",
    authorLabel: "Author",
    licenseLabel: "License",
    usageLabel: "Usage",
    visitSource: "Visit official source",
  },
  footer: {
    disclaimer:
      "All JLPT, JFT-Basic, and SSW mock exams are original practice sets with local estimated scoring, not official materials or scores.",
    licenseLink: "Sources & Licenses",
    localFirstNote: "Local-first storage · No default tracking",
  },
};

export function getMessages(locale: Locale): UiMessages {
  return locale === "en" ? EN_MESSAGES : ID_MESSAGES;
}
