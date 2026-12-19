# 03: Fondasi Kanji & Kosakata N5 + Konjugasi Otomatis

**What to build:** Pengguna dapat mempelajari potongan fondasi N5 berupa **~20 kanji N5** (terhubung ke *stroke order viewer* KanjiVG) dan **~50–100 kosakata N5** bilingual (`id`/`en`) dengan kalimat contoh beranotasi *furigana*/*romaji*. Pada halaman kosakata bertipe kata kerja atau kata sifat, pengguna dapat langsung melihat **tabel konjugasi otomatis** untuk bentuk dasar pembelajaran N5.

**Blocked by:** 02 (Validasi Konten Build-Time, Tabel Kana Lengkap & Stroke Order Viewer)

**Status:** ready-for-agent

- [ ] Tersedia ~20 entri kanji N5 tervalidasi Zod lengkap dengan *onyomi*, *kunyomi*, arti (`id`/`en`), jumlah goresan, *sourceType*, contoh kosakata, dan animasi *stroke order* KanjiVG yang dimuat *lazy*
- [ ] Tersedia ~50–100 entri kosakata N5 tervalidasi Zod lengkap dengan bacaan kana, arti (`id`/`en`), kelas kata, field opsional `pitchAccent` (belum ditampilkan di UI MVP), serta kalimat contoh beranotasi segmen *surface*/*furigana*/*romaji*
- [ ] Generator konjugasi deterministik menghasilkan bentuk kamus, *masu*, *te*, *nai*, dan *ta* untuk kata kerja (*godan*, *ichidan*, *suru*, *kuru*, termasuk pengecualian *iku*) dan kata sifat (*i-adjective*, *na-adjective*, termasuk pengecualian *ii/yoi*)
- [ ] Halaman detail kosakata menampilkan tabel konjugasi otomatis hanya untuk kelas kata yang relevan, serta menghormati toggle *furigana* dan *romaji*
- [ ] Jumlah cakupan nyata N5 pada *roadmap* dan halaman indeks ikut mencerminkan jumlah item yang benar-benar ada (tanpa angka *dummy*)
- [ ] Pengujian domain untuk generator konjugasi lulus untuk seluruh kelompok kata kerja, kata sifat, dan kasus pengecualian umum
