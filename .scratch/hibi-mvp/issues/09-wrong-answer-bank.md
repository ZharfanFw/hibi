# 09: Bank Soal yang Pernah Salah & Latihan Ulang Terarah

**What to build:** Seluruh kesalahan menjawab dari kuis *dokkai* maupun simulasi ujian (JLPT N5, JFT-Basic, dan SSW Pengolahan Makanan) terkumpul otomatis ke halaman **Bank Soal Salah**. Pengguna dapat meninjau daftar kelemahan (lengkap dengan jumlah kesalahan dan waktu terakhir salah), menjalankan sesi latihan ulang terarah, serta melihat soal otomatis keluar dari daftar ketika berhasil dijawab benar (atau menghapusnya secara manual).

**Blocked by:** 07 (Engine Simulasi Ujian (Latihan & Ujian) + Paket Mini JLPT N5)

**Status:** ready-for-agent

- [ ] Kesalahan pada kuis *dokkai* dan seluruh simulasi ujian otomatis tercatat dan terdeduplikasi di `wrongAnswers` dengan jumlah kesalahan serta waktu terakhir salah
- [ ] Halaman **Bank Soal Salah** menampilkan daftar soal yang perlu diulang dengan filter sumber (*Dokkai*, *JLPT*, *JFT-Basic*, *SSW*) dan menangani status kosong (*empty state*) dengan rapi
- [ ] Pengguna dapat menjalankan mode latihan ulang terarah untuk soal-soal salah (dengan pembahasan langsung dan *shortcut* `1–4`)
- [ ] Soal yang berhasil dijawab benar dalam latihan ulang otomatis ditandai selesai/keluar dari antrean aktif, dan pengguna juga dapat menghapus item secara manual
- [ ] Pengujian domain lulus untuk pencatatan deduplikasi, penghitung kesalahan, dan pembersihan otomatis maupun manual pada *wrong-answer bank*
