# 01: Fondasi Mode Ujian Ketat & Pembobotan Skor JLPT

**What to build:** Memperluas fondasi ujian agar mode `exam` otomatis mengunci romaji, popover klik-kata, dan furigana non-resmi menjadi OFF (sementara mode `practice` dan halaman review pasca-submit tetap mengaktifkannya), menambahkan dukungan schema backward-compatible untuk struktur Mondai/stimulus/underline/`★`/furigana resmi/TTS, serta memperbarui mesin skor agar mendukung pembobotan Language Knowledge (120) + Listening (60) = 180 beserta breakdown akurasi per Mondai.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [ ] Schema ujian mendukung field opsional `mondai`, `stimuli`, `underlineText`, `stimulusId`, `mondaiId`, `starOrder`, `preserveFurigana`, `ttsScript`, `scoringGroup`, dan `scaleMax` tanpa merusak paket ujian lama (`exam-jlpt-n5-mini`, JFT-Basic, SSW).
- [ ] Saat `mode === "exam"` dan ujian belum di-submit, romaji terkunci OFF (toggle nonaktif/tersembunyi dengan indikator kunci), popover klik-kata nonaktif, dan furigana non-resmi disembunyikan kecuali `preserveFurigana: true`.
- [ ] Saat `mode === "practice"` atau setelah submit (review), preferensi romaji, furigana, dan popover klik-kata kembali berfungsi normal.
- [ ] `prepareExamSections` di mode `exam` mempertahankan soal Listening yang memiliki `audio.url` atau `ttsScript.text`, dan mengecualikan yang tidak memiliki keduanya.
- [ ] `scoreExamSession` menghormati `scoringGroup` / `scaleMax` (Language Knowledge 120 + Listening 60 = 180, minimal 19 per grup, lulus total ≥ 80) dan mengembalikan `mondaiResults` (jumlah benar, total, persentase akurasi per Mondai).
- [ ] Unit test Vitest lulus untuk validasi schema, transisi lock/review, TTS playability, pembobotan skor JLPT, dan perhitungan `mondaiResults`.
