# 06: Validasi Integritas Paket & Polish Responsif Mobile/Desktop

**What to build:** Menutup implementasi dengan pengujian integritas otomatis menyeluruh pada paket `exam-jlpt-n5-full` serta pemeriksaan kualitas UI responsif, aksesibilitas keyboard/screen-reader, dan kelengkapan state (loading/empty/error/data) di desktop maupun mobile.

**Blocked by:** 04 (Seksi 2 Penuh — Grammar & Reading), 05 (Seksi 3 Penuh — Listening 4 Mondai)

**Status:** resolved

- [ ] Test integritas otomatis memverifikasi `exam-jlpt-n5-full` memiliki tepat 35 / 32 / 24 soal, durasi 1500 / 3000 / 1800 detik, dan semua `answerOptionId`, `mondaiId`, `stimulusId`, serta `refIds` valid dan menunjuk ke ID yang ada.
- [ ] Test mesin skor memverifikasi skenario lulus/tidak lulus pada bobot 120 + 60 = 180 (termasuk batas gagal per seksi < 19 meskipun total ≥ 80).
- [ ] Seluruh kontrol interaktif baru (slot `★`, chip pilihan, pemutar TTS, navigasi Mondai/seksi) memiliki touch target ≥ 44px, indikator `:focus-visible` jelas, dan bebas horizontal overflow di viewport mobile maupun desktop.
- [ ] Type-check, unit test, dan build produksi berjalan bersih tanpa error.
