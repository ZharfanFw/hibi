# 04: Bunpou, Dokkai Pendek, Slot Choukai & Cross-Linking Popover

**What to build:** Pengguna dapat mempelajari **~10 pola *bunpou* N5**, membaca **2–3 teks *dokkai* pendek** lengkap dengan soal pemahaman singkat, mengakses **slot *choukai* jujur** (karena aset audio statis belum tersedia), serta mengklik kanji atau kosakata di dalam kalimat contoh maupun *dokkai* untuk membuka *popover* arti singkat dan langsung melompat ke halaman detail/*stroke order*-nya.

**Blocked by:** 03 (Fondasi Kanji & Kosakata N5 + Konjugasi Otomatis)

**Status:** resolved

- [x] Tersedia ~10 pola *bunpou* N5 tervalidasi Zod dengan pola kalimat, penjelasan (`id`/`en`), catatan penggunaan, dan kalimat contoh beranotasi
- [x] Tersedia 2–3 teks *dokkai* pendek dengan toggle *furigana*/*romaji* dan soal pemahaman pilihan ganda yang langsung memberi umpan balik benar/salah dan pembahasan (`id`/`en`)
- [x] Kesalahan menjawab soal kuis *dokkai* tercatat pada snapshot `wrongAnswers` di *storage repository* agar dapat dipakai oleh fitur Bank Soal Salah
- [x] Mengklik kanji atau kosakata yang memiliki `refId` di dalam kalimat contoh *bunpou* atau teks *dokkai* membuka *popover* arti singkat beserta tautan langsung ke halaman detail dan *stroke order* karakter terkait (dapat dibuka & ditutup dengan keyboard)
- [x] Slot materi *choukai* menampilkan penanda jujur bahwa audio statis belum tersedia dan menyediakan tombol *"Tampilkan transkrip sementara"* tanpa berpura-pura memutar audio
- [x] Validator konten menolak `refId` *cross-link* yang menunjuk ke ID tidak terdaftar

## Comments

- Implemented lightweight cross-link resolver (`src/lib/content/cross-link.ts`) and `wrongAnswers` persistence (`applyWrongAnswer`, `StorageRepository.recordWrongAnswer`, and `AppPreferencesProvider.recordWrongAnswer`) via TDD. Extended `resolveContentHref` for `grammar-n5-` and `dokkai-n5-` routes.
- Authored 10 N5 bunpou patterns (`src/data/grammar-n5.ts`), 3 short N5 dokkai passages with 6 comprehension MCQs (`src/data/dokkai-n5.ts`), and 2 honest N5 choukai listening slots (`src/data/choukai-n5.ts`). Wired `GRAMMAR_N5` and `DOKKAI_N5` into `CONTENT_BUNDLE`.
- Enhanced `AnnotatedText` with keyboard-accessible cross-link popovers (`role="dialog"`, `Escape` closes and restores focus, outside-click dismissal, responsive mobile bottom sheet & right-edge-aware desktop positioning, direct detail & stroke-order links). Added `DokkaiQuizCard` (instant feedback, `1–4` keyboard shortcuts ignoring modifier keys, side-effect-safe wrong-answer logging), `DokkaiTranslationToggle`, and honest `ChoukaiSlotCard` (*"Tampilkan transkrip sementara"* with no fake audio player).
- Built `/[locale]/bunpou`, `/[locale]/bunpou/[slug]`, `/[locale]/dokkai`, `/[locale]/dokkai/[slug]`, and `/[locale]/choukai`. Updated N5 hub cards, `AppHeader` active route matching, `ROADMAP_MODULES` N5 status (`available`), and bilingual UI messages.
- Verified: `npm run validate:content` (168 SVGs, 208 kana, 20 kanji, 68 vocab, 10 grammar, 3 dokkai, 0 errors), `npm run typecheck`, `npm test` (8 files, 50 tests passed), and `npm run build`.
