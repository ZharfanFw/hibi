# 02: Unit Tematik N5 (1–3), Mini-Check, Validator Provenance & Fix JFT-Basic ID

**What to build:** Mengemas seluruh materi N5 yang sudah ada (20 kanji, 68 kosakata, 10 *bunpou*, 3 *dokkai*) ke dalam **3 Unit tematik terpadu** (dilengkapi item ringan dan *mini-check* 5–8 soal orisinal per unit) yang dapat langsung dipelajari melalui rute `/[locale]/learn/[unit]` — mencatat progres item Unit, skor *mini-check*, aktivitas *streak*, serta memasukkan jawaban salah ke Bank Soal Salah (`source: "unit"`). Sekaligus memperluas validator build untuk memeriksa integritas referensi Unit, metadata `provenance`/`license` entri impor, status terjemahan `id` (`draft`/`reviewed`), serta memperbaiki konsistensi hitungan Hub N5 dan label seksi **JFT-Basic** yang belum diterjemahkan ke Bahasa Indonesia.

**Blocked by:** 01: Skema Progres v2, Migrasi Otomatis & Engine Streak/Badge

**Status:** resolved

- [x] Tipe `LearningUnit` (`id`, `slug`, `order`, `level`, `title`, `summary`, `estimatedMinutes`, `kanjiIds`, `vocabIds`, `grammarIds`, `dokkaiIds`, `miniCheck`, `tier?`, `sourceType`) ditambahkan ke skema konten dan bundle utama
- [x] Seluruh 20 kanji, 68 kosakata, 10 *bunpou*, dan 3 *dokkai* N5 yang ada terpetakan habis ke dalam **Unit 1–3** secara tematik, masing-masing memiliki *mini-check* orisinal 5–8 soal (bilingual `id`/`en` lengkap)
- [x] Rute `/[locale]/learn/[unit]` dapat dibuka langsung dalam bahasa `id` dan `en`, menampilkan rangkaian kanji, kosakata, *bunpou*, *dokkai*, dan *mini-check* dalam satu alur berurutan tanpa mengunci unit lain
- [x] Menandai item Unit sebagai selesai atau mengirim *mini-check* memutakhirkan `unitProgress`, menyalakan *streak* harian, memicu evaluasi *badge* Unit, dan merekam soal *mini-check* yang salah ke Bank Soal Salah dengan `source: "unit"`
- [x] Validator konten menggagalkan build bila ada ID referensi Unit tidak ditemukan, `miniCheck` invalid (<2 opsi atau `answerOptionId` tidak cocok), ID duplikat, entri non-orisinal tanpa `provenance`/`license`, atau teks wajib `id` kosong (termasuk judul seksi simulasi ujian)
- [x] Validator konten mengeluarkan *warning* non-blocking untuk `translationStatus.id === "draft"`, teks `en` kosong, dan `audio.url` kosong
- [x] Seluruh judul seksi pada simulasi **JFT-Basic** tampil dalam Bahasa Indonesia di rute `/id` (*Aksara & Kosakata*, *Percakapan & Ungkapan*, *Pemahaman Bacaan*)
- [x] Ringkasan jumlah item pada Hub N5 dan roadmap memisahkan jumlah konten aktif dari jumlah slot *choukai* (audio tertunda) secara konsisten
- [x] Pengujian unit Vitest lulus untuk perhitungan progres Unit, pemilihan rekomendasi Unit berikutnya, dan seluruh aturan validator baru

## Comments

- Verified exhaustive mapping of N5 content into Units 1–3: kanji 20/20 (8/5/7), vocab 68/68 (23/25/20), grammar 10/10 (2/5/3), dokkai 3/3 (1/1/1), each with 6 original bilingual mini-check questions (zero missing `en`).
- Cleanup: removed unused `applyUnitItemCompletion` / `applyUnitMiniCheckSubmission` imports in `UnitLearningView.tsx` and fixed duplicate "pending" wording in English `pendingChoukaiSummary`.
- Verified: `npm run validate:content` (0 errors, 285 `missing_audio_url` warnings), `npm run typecheck`, `npm test` (17/17 files, 134/134 tests), and `npm run build` (663/663 static pages).
