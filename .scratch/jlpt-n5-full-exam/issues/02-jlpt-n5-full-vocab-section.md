# 02: Seksi 1 Penuh — JLPT N5 Vocabulary (35 Soal, 4 Mondai, 25 Menit)

**What to build:** Menghadirkan paket baru `exam-jlpt-n5-full` (orisinal, `tier: "free"`) yang muncul berdampingan dengan `exam-jlpt-n5-mini`, dimulai dari seksi 1 `もじ・ごい` lengkap berisi 35 soal dalam 4 Mondai (Kanji→Kana, Kana→Kanji/Katakana, Rumpang konteks, Parafrasa kalimat) dengan timer 25 menit, header instruksi & contoh (`れい`) per Mondai, garis bawah pada kata target, dan breakdown akurasi per Mondai di layar hasil.

**Blocked by:** 01 (Fondasi Mode Ujian Ketat & Pembobotan Skor JLPT)

**Status:** resolved

- [ ] Paket `exam-jlpt-n5-full` terdaftar di katalog simulasi ujian berdampingan dengan `exam-jlpt-n5-mini` dan tetap mempertahankan disclaimer estimasi skor lokal.
- [ ] Seksi Vocabulary (`もじ・ごい`) memiliki timer 1500 detik (25 menit), `scoringGroup: "language-knowledge"`, dan tepat 35 soal orisinal: もんだい1 (12 soal), もんだい2 (8 soal), もんだい3 (10 soal), もんだい4 (5 soal).
- [ ] Setiap Mondai menampilkan judul, instruksi, dan contoh pengerjaan (`れい`) yang jelas di atas soal-soalnya.
- [ ] Kata/frasa target pada もんだい1, もんだい2, dan もんだい4 dirender bergaris bawah (`underlineText`) secara konsisten di mobile maupun desktop.
- [ ] Layar hasil menampilkan ringkasan akurasi per Mondai (`mondaiResults`) untuk semua 4 Mondai Vocabulary.
- [ ] Mode `exam` menyembunyikan romaji, furigana, dan popover arti kata di seluruh soal Vocabulary; review pasca-submit mengaktifkannya kembali.
