# 04: Seksi 2 Penuh — Grammar & Reading + Widget `★` & Kartu Info Rute (32 Soal, 6 Mondai, 50 Menit)

**What to build:** Menambahkan seksi 2 `ぶんぽう・どっかい` lengkap ke `exam-jlpt-n5-full` dengan 32 soal orisinal dalam 6 Mondai (50 menit), termasuk UI interaktif 4-slot untuk soal susun kalimat `★`, panel stimulus bersama untuk cloze paragraf/pengumuman/memo/bacaan sedang, serta kartu/tabel informasi rute & harga untuk pencarian informasi (`もんだい6`).

**Blocked by:** 01 (Fondasi Mode Ujian Ketat & Pembobotan Skor JLPT), 02 (Seksi 1 Penuh — JLPT N5 Vocabulary), 03 (Pengayaan Materi Grammar & Dokkai N5 yang Terhubung ke Ujian)

**Status:** resolved

- [ ] Seksi Grammar & Reading memiliki timer 3000 detik (50 menit), `scoringGroup: "language-knowledge"`, dan tepat 32 soal orisinal: もんだい1 (16), もんだい2 `★` (5), もんだい3 cloze paragraf (5), もんだい4 bacaan pendek/pengumuman/memo (3), もんだい5 bacaan sedang (2), もんだい6 pencarian informasi (1).
- [ ] Widget susun kalimat `★` memungkinkan peserta tap/klik 4 chip potongan kalimat ke dalam 4 slot urutan (slot `★` disorot jelas) sambil tetap sinkron dengan pilihan opsi 1–4 langsung.
- [ ] Stimulus bersama (cloze paragraf, notice, memo, esai sedang, kartu rute/harga) tampil jelas di samping/atas soal yang merujuknya sehingga konteks tidak hilang saat menjawab.
- [ ] Furigana bawaan resmi (`preserveFurigana: true`) tetap tampil pada mode `exam`, sementara romaji dan popover klik-kata tetap terkunci OFF.
- [ ] Soal-soal terhubung ke materi `grammar-n5` / `dokkai-n5` melalui `refIds` yang valid.
