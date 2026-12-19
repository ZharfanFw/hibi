# 07: Engine Simulasi Ujian (Latihan & Ujian) + Paket Mini JLPT N5

**What to build:** Mesin simulasi ujian 2 mode (**Mode Latihan** dan **Mode Ujian**) bersama **1 paket mini orisinal JLPT N5**. Pada Mode Latihan, pengguna bebas belajar tanpa tekanan waktu dan langsung melihat pembahasan serta opsi transkrip sementara untuk soal *listening*. Pada Mode Ujian, pengguna mengerjakan dengan *timer* per sesi, aturan kunci navigasi antar sesi khusus JLPT, pengecualian otomatis seksi *listening* tanpa audio (**"Mode Tanpa Listening"**), serta layar hasil berisi skor mentah, skor estimasi berbobot, ambang lulus estimasi, disclaimer bukan skor resmi, dan riwayat percobaan.

**Blocked by:** 04 (Bunpou, Dokkai Pendek, Slot Choukai & Cross-Linking Popover)

**Status:** ready-for-agent

- [ ] Tersedia 1 paket simulasi mini orisinal **JLPT N5** tervalidasi Zod dengan struktur seksi Kosakata/Kanji, Tata Bahasa/Membaca, serta slot *Listening* (audio ditunda) dan `tier: "free"`
- [ ] **Mode Latihan** tidak memaksa *timer*, menampilkan jawaban benar dan pembahasan (`id`/`en`) langsung setelah memilih jawaban, mendukung *shortcut* keyboard `1–4`, serta menampilkan tombol *"Tampilkan transkrip sementara"* untuk soal *listening* tanpa `audio.url`
- [ ] **Mode Ujian** menjalankan *timer* mundur berbasis *timestamp* akhir (`endsAt`) agar akurat saat tab di-*minimize*/di-*refresh*, menyarankan *romaji* mati, menyembunyikan pembahasan sampai ujian dikirim, dan mengunci navigasi sehingga peserta **tidak dapat kembali ke sesi sebelumnya** pada JLPT
- [ ] Soal/seksi *listening* tanpa `audio.url` otomatis dikecualikan pada **Mode Ujian** dan diberi label jelas **"Mode Tanpa Listening"** agar skor estimasi tetap adil
- [ ] Halaman hasil menampilkan skor mentah benar/total per seksi, skor estimasi berbobot (skala referensi 180), indikator lulus/belum estimasi per seksi & total, disclaimer eksplisit bahwa skor adalah estimasi lokal bukan skor resmi, serta pembahasan penuh
- [ ] Percobaan ujian tersimpan di riwayat progres lokal dan jawaban salah tercatat pada snapshot `wrongAnswers`
- [ ] Pengujian domain *exam engine* lulus untuk Mode Latihan vs Mode Ujian, *timestamp timer*, kunci sesi JLPT, pengecualian *"Mode Tanpa Listening"*, dan perhitungan skor estimasi + disclaimer
