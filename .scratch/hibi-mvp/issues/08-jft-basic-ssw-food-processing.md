# 08: Paket Simulasi Mini JFT-Basic & SSW Pengolahan Makanan

**What to build:** Memperluas mesin simulasi yang sudah berjalan dengan dukungan **flag/tinjau soal dalam sesi aktif** bergaya CBT, serta menambahkan **1 paket mini orisinal JFT-Basic** (4 bagian, skala estimasi 0–250 dengan ambang referensi ≥200) dan **1 paket mini orisinal SSW Pengolahan Makanan (*Food Processing*)** menggunakan struktur sektor modular yang siap menambah sektor lain di masa depan.

**Blocked by:** 07 (Engine Simulasi Ujian (Latihan & Ujian) + Paket Mini JLPT N5)

**Status:** ready-for-agent

- [ ] Pada **Mode Ujian** `jft` dan `ssw`, pengguna dapat menandai (*flag*) soal dalam sesi aktif dan melompat kembali ke soal yang ditandai sebelum sesi berakhir (berbeda dari kunci antar sesi JLPT)
- [ ] Tersedia 1 paket simulasi mini orisinal **JFT-Basic** tervalidasi Zod dengan struktur 4 bagian (*Script & Vocab*, *Conversation & Expression*, *Listening* dengan *graceful fallback*, *Reading*) dan perhitungan skor estimasi skala 0–250 beserta ambang referensi ≥200
- [ ] Tersedia 1 paket simulasi mini orisinal **SSW Pengolahan Makanan (*Food Processing*)** tervalidasi Zod dengan atribut sektor modular (`sector: "food-processing"`), mencakup istilah kerja, sanitasi/keselamatan pangan, skenario singkat, dan slot *Listening* dengan *graceful fallback*
- [ ] Kedua paket berjalan penuh di **Mode Latihan** (pembahasan langsung + transkrip sementara *listening*) maupun **Mode Ujian** (*"Mode Tanpa Listening"* saat audio kosong + riwayat skor + disclaimer bukan skor resmi)
- [ ] Sektor SSW selain Pengolahan Makanan tetap tampil jujur sebagai *"Segera Hadir"* tanpa tautan kosong buntu
- [ ] Pengujian domain lulus untuk perilaku *flag*/review CBT pada JFT & SSW serta perhitungan skor skala 0–250 JFT-Basic dan SSW
