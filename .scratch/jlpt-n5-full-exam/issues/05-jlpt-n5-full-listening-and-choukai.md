# 05: Seksi 3 Penuh — Listening 4 Mondai + Web Speech TTS, Kartu Visual & Materi Choukai (24 Soal, 30 Menit)

**What to build:** Melengkapi simulasi penuh `exam-jlpt-n5-full` dengan seksi Listening (`ちょうかい`) berisi 24 soal orisinal dalam 4 Mondai (30 menit), dilengkapi pemutar Web Speech TTS Jepang dengan pesan fallback jika tidak didukung browser, kartu situasi SVG/HTML ringan untuk soal visual, transkrip opsional di mode latihan, serta penambahan dialog latihan orisinal di `choukai-n5`.

**Blocked by:** 01 (Fondasi Mode Ujian Ketat & Pembobotan Skor JLPT), 02 (Seksi 1 Penuh — JLPT N5 Vocabulary)

**Status:** resolved

- [ ] `choukai-n5` diperkaya dengan dialog latihan orisinal baru (arah/lokasi, jadwal/tanggal, belanja/memesan, permintaan harian) lengkap dengan `ttsScript` dan transkrip terstruktur.
- [ ] Seksi Listening memiliki timer 1800 detik (30 menit), `scoringGroup: "listening"`, dan tepat 24 soal orisinal: もんだい1 (7 soal, 4 opsi), もんだい2 (6 soal, 4 opsi), もんだい3 verbal expression (5 soal, 3 opsi + kartu situasi SVG/HTML), もんだい4 quick response (6 soal, 3 opsi tanpa gambar/teks).
- [ ] Pemutar TTS (`speechSynthesis`, `ja-JP`) berfungsi untuk memutar ulang naskah audio dan tetap menampilkan fallback/state yang jelas ketika TTS tidak tersedia di browser.
- [ ] Soal tetap kompatibel penuh jika kelak diisi `audio.url` rekaman asli.
- [ ] Di mode `practice`, transkrip dialog dapat dibuka/ditutup untuk belajar; di mode `exam`, transkrip, romaji, dan popover terkunci OFF, sementara seksi Listening tetap ikut dinilai (skala 60).
