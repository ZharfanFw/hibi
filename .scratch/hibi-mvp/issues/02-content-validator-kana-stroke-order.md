# 02: Validasi Konten Build-Time, Tabel Kana Lengkap & Stroke Order Viewer

**What to build:** Pipeline validasi konten otomatis berbasis Zod yang melindungi kualitas data saat materi bertambah bertahap, sekaligus langsung dipakai untuk pengalaman belajar **Hiragana & Katakana lengkap** (dasar, *dakuten/handakuten*, *yoon*). Setiap karakter memiliki halaman detail dengan animasi **stroke order** SVG berbasis KanjiVG yang dimuat *lazy* per karakter dan dapat dikendalikan penuh oleh pengguna (tombol maupun keyboard).

**Blocked by:** 01 (App Shell Bilingual Hibi, Tema, Storage Interface & Halaman Lisensi)

**Status:** ready-for-agent

- [ ] Skrip validator konten berbasis Zod dijalankan sebelum build dan gagal bila ada ID duplikat, teks `id` kosong, referensi *cross-link* hilang, karakter tanpa data SVG *stroke order*, kunci jawaban tidak valid, atau nilai skema salah
- [ ] Validator mengeluarkan *warning* non-blocking bila terjemahan `en` belum diisi atau `audio.url` belum tersedia
- [ ] Pengujian *content validation pipeline* lulus untuk kasus data valid, kasus error wajib, dan kasus *warning* non-blocking
- [ ] Tabel Hiragana lengkap dan tabel Katakana lengkap (dasar, *dakuten/handakuten*, *yoon*) dapat dijelajahi di `/id` dan `/en` dengan dukungan toggle *romaji*
- [ ] Halaman detail karakter Kana memuat SVG **KanjiVG** secara *lazy* (hanya karakter aktif yang diunduh) beserta atribusi lisensi CC BY-SA 3.0 yang terpisah dari konten orisinal
- [ ] Kontrol viewer *stroke order* bekerja lengkap: *play/pause*, langkah maju/mundur, ulangi, atur kecepatan, toggle nomor goresan, serta *shortcut* keyboard `←/→`, dan menghormati `prefers-reduced-motion`
- [ ] Slot pemutar audio pelafalan opsional tidak rusak bila `audio.url` belum tersedia dan menampilkan status jujur bahwa audio belum disiapkan
