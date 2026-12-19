import type { Locale } from "./i18n";

export interface UiMessages {
  nav: {
    kana: string;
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
    openModule: string;
    noModulesAvailable: string;
  };
  kana: {
    eyebrow: string;
    title: string;
    subtitle: string;
    scriptTabsLabel: string;
    categoryNavLabel: string;
    charNavLabel: string;
    hiraganaTab: string;
    katakanaTab: string;
    hiraganaDesc: string;
    katakanaDesc: string;
    romajiToggleLabel: string;
    sectionBasic: string;
    sectionBasicDesc: string;
    sectionDakuten: string;
    sectionDakutenDesc: string;
    sectionHandakuten: string;
    sectionHandakutenDesc: string;
    sectionYoon: string;
    sectionYoonDesc: string;
    rowColumnLabel: string;
    kanaCountLabel: string;
    emptySection: string;
    openDetailPrefix: string;
    backToChart: string;
    categoryBasic: string;
    categoryDakuten: string;
    categoryHandakuten: string;
    categoryYoon: string;
    scriptHiragana: string;
    scriptKatakana: string;
    strokesLabel: string;
    exampleLabel: string;
    noteLabel: string;
    prevChar: string;
    nextChar: string;
    audioLabel: string;
    audioUnavailableTitle: string;
    audioUnavailableBody: string;
    audioPlay: string;
    viewerTitle: string;
    viewerLoading: string;
    viewerEmpty: string;
    viewerErrorTitle: string;
    viewerErrorBody: string;
    viewerRetry: string;
    viewerIdleHint: string;
    viewerCompletedHint: string;
    viewerStrokeProgress: string;
    play: string;
    pause: string;
    replay: string;
    prevStroke: string;
    nextStroke: string;
    reset: string;
    speedLabel: string;
    numbersToggle: string;
    numbersOn: string;
    numbersOff: string;
    keyboardHint: string;
    reducedMotionNotice: string;
    attributionPrefix: string;
    attributionLinkText: string;
    attributionSuffix: string;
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
    kana: "Kana",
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
      "Status hafalan, jadwal review SRS, dan riwayat simulasi akan muncul di sini setelah fitur pelacakan mulai digunakan.",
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
    openModule: "Buka modul",
    noModulesAvailable: "Belum ada modul yang terdaftar pada kategori ini.",
  },
  kana: {
    eyebrow: "Dasar tulisan Jepang",
    title: "Tabel Hiragana & Katakana",
    subtitle:
      "Jelajahi tabel lengkap dasar, dakuten, handakuten, dan yoon. Ketuk karakter mana pun untuk melihat animasi urutan goresan KanjiVG langkah demi langkah.",
    scriptTabsLabel: "Pilih sistem tulisan",
    categoryNavLabel: "Lompat ke kategori kana",
    charNavLabel: "Navigasi karakter",
    hiraganaTab: "Hiragana",
    katakanaTab: "Katakana",
    hiraganaDesc: "Digunakan untuk kata asli Jepang, partikel, dan akhiran tata bahasa.",
    katakanaDesc: "Digunakan untuk kata serapan asing, nama luar negeri, dan penekanan.",
    romajiToggleLabel: "Tampilkan romaji",
    sectionBasic: "Dasar (Gojūon)",
    sectionBasicDesc: "46 karakter dasar pembentuk suku kata Jepang.",
    sectionDakuten: "Dakuten (Tenten ゛)",
    sectionDakutenDesc: "20 karakter bersuara (g, z, d, b) dari perubahan bunyi dasar.",
    sectionHandakuten: "Handakuten (Maru ゜)",
    sectionHandakutenDesc: "5 karakter bunyi p pada baris ha.",
    sectionYoon: "Yoon (Bunyi Gabungan)",
    sectionYoonDesc: "33 kombinasi konsonan + ゃ/ゅ/ょ kecil (satu suku kata).",
    rowColumnLabel: "Baris",
    kanaCountLabel: "karakter",
    emptySection: "Tidak ada karakter pada bagian ini.",
    openDetailPrefix: "Lihat detail dan urutan goresan",
    backToChart: "Kembali ke Tabel Kana",
    categoryBasic: "Dasar",
    categoryDakuten: "Dakuten",
    categoryHandakuten: "Handakuten",
    categoryYoon: "Yoon",
    scriptHiragana: "Hiragana",
    scriptKatakana: "Katakana",
    strokesLabel: "goresan",
    exampleLabel: "Contoh penggunaan",
    noteLabel: "Catatan pelafalan & ketik",
    prevChar: "Sebelumnya",
    nextChar: "Berikutnya",
    audioLabel: "Audio pelafalan (opsional)",
    audioUnavailableTitle: "Audio belum disiapkan",
    audioUnavailableBody:
      "Slot pelafalan sudah siap dan akan aktif saat aset audio statis ditambahkan.",
    audioPlay: "Putar pelafalan",
    viewerTitle: "Urutan Goresan",
    viewerLoading: "Memuat data goresan karakter...",
    viewerEmpty: "Data urutan goresan belum tersedia untuk karakter ini.",
    viewerErrorTitle: "Gagal memuat SVG goresan",
    viewerErrorBody:
      "Berkas KanjiVG untuk karakter ini tidak dapat dimuat. Periksa koneksi Anda lalu coba ulang.",
    viewerRetry: "Muat ulang SVG",
    viewerIdleHint: "Tekan Putar atau tombol → untuk mengikuti goresan satu per satu.",
    viewerCompletedHint: "Semua goresan selesai ditampilkan.",
    viewerStrokeProgress: "Goresan",
    play: "Putar",
    pause: "Jeda",
    replay: "Ulangi",
    prevStroke: "Goresan sebelumnya",
    nextStroke: "Goresan berikutnya",
    reset: "Reset",
    speedLabel: "Kecepatan",
    numbersToggle: "Nomor goresan",
    numbersOn: "Nomor aktif",
    numbersOff: "Nomor mati",
    keyboardHint: "Pintasan: ← / → untuk langkah mundur atau maju.",
    reducedMotionNotice:
      "Mode kurangi gerakan aktif: goresan ditampilkan bertahap tanpa animasi sapuan.",
    attributionPrefix: "Data urutan goresan SVG berasal dari pihak ketiga:",
    attributionLinkText: "KanjiVG (CC BY-SA 3.0)",
    attributionSuffix: "— terpisah dari penjelasan dan contoh orisinal Hibi.",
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
    kana: "Kana",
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
      "Mastery counts, SRS due reviews, and exam history will appear here once you start tracking study progress.",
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
    openModule: "Open module",
    noModulesAvailable: "No modules are listed under this category yet.",
  },
  kana: {
    eyebrow: "Japanese writing foundations",
    title: "Hiragana & Katakana Charts",
    subtitle:
      "Browse the complete basic, dakuten, handakuten, and yoon charts. Select any character for its lazy-loaded KanjiVG stroke-order viewer.",
    scriptTabsLabel: "Choose writing system",
    categoryNavLabel: "Jump to kana category",
    charNavLabel: "Character navigation",
    hiraganaTab: "Hiragana",
    katakanaTab: "Katakana",
    hiraganaDesc: "Used for native Japanese words, grammatical particles, and inflections.",
    katakanaDesc: "Used for loanwords, foreign names, and typographic emphasis.",
    romajiToggleLabel: "Show romaji",
    sectionBasic: "Basic (Gojūon)",
    sectionBasicDesc: "The 46 foundational Japanese syllabary characters.",
    sectionDakuten: "Dakuten (Tenten ゛)",
    sectionDakutenDesc: "20 voiced variants (g, z, d, b) derived from basic rows.",
    sectionHandakuten: "Handakuten (Maru ゜)",
    sectionHandakutenDesc: "5 semi-voiced p variants derived from the h row.",
    sectionYoon: "Yoon (Contracted Sounds)",
    sectionYoonDesc: "33 consonant + small ゃ/ゅ/ょ combinations representing one mora.",
    rowColumnLabel: "Row",
    kanaCountLabel: "characters",
    emptySection: "No characters in this section.",
    openDetailPrefix: "Open detail and stroke order for",
    backToChart: "Back to Kana Charts",
    categoryBasic: "Basic",
    categoryDakuten: "Dakuten",
    categoryHandakuten: "Handakuten",
    categoryYoon: "Yoon",
    scriptHiragana: "Hiragana",
    scriptKatakana: "Katakana",
    strokesLabel: "strokes",
    exampleLabel: "Example word",
    noteLabel: "Pronunciation & input note",
    prevChar: "Previous",
    nextChar: "Next",
    audioLabel: "Pronunciation audio (optional)",
    audioUnavailableTitle: "Audio not prepared yet",
    audioUnavailableBody:
      "This audio slot is wired and will activate once static pronunciation files are added.",
    audioPlay: "Play pronunciation",
    viewerTitle: "Stroke Order",
    viewerLoading: "Loading character stroke data...",
    viewerEmpty: "Stroke order data is not available for this character yet.",
    viewerErrorTitle: "Failed to load stroke SVG",
    viewerErrorBody:
      "The KanjiVG file for this character could not be loaded. Check your connection and retry.",
    viewerRetry: "Retry SVG",
    viewerIdleHint: "Press Play or the → key to follow each stroke step by step.",
    viewerCompletedHint: "All strokes shown.",
    viewerStrokeProgress: "Stroke",
    play: "Play",
    pause: "Pause",
    replay: "Replay",
    prevStroke: "Previous stroke",
    nextStroke: "Next stroke",
    reset: "Reset",
    speedLabel: "Speed",
    numbersToggle: "Stroke numbers",
    numbersOn: "Numbers on",
    numbersOff: "Numbers off",
    keyboardHint: "Shortcuts: ← / → to step backward or forward.",
    reducedMotionNotice:
      "Reduced motion is active: strokes step cleanly without sweep animation.",
    attributionPrefix: "Stroke-order SVG data is third-party:",
    attributionLinkText: "KanjiVG (CC BY-SA 3.0)",
    attributionSuffix: "— kept separate from original Hibi explanations and examples.",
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
