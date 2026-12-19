# 05: Pencarian Global Lazy-Loaded

**What to build:** Pengguna dapat mencari Kana, Kanji, Kosakata, maupun pola *Bunpou* dari mana saja di dalam aplikasi dengan kata kunci kanji, kana, *romaji*, arti Bahasa Indonesia, atau arti Bahasa Inggris. Indeks pencarian dibangun terpisah saat build dan baru diunduh ketika kotak pencarian dibuka sehingga pemuatan halaman awal tetap ringan.

**Blocked by:** 04 (Bunpou, Dokkai Pendek, Slot Choukai & Cross-Linking Popover)

**Status:** ready-for-agent

- [ ] Indeks pencarian dihasilkan terpisah saat *build-time* (tidak ikut ke *client JS bundle* halaman awal) dan baru diambil saat pengguna membuka fitur pencarian
- [ ] Pencarian mendukung kecocokan berdasarkan kanji, hiragana/katakana, *romaji*, arti `id`, arti `en`, serta pola *bunpou* dengan hasil berperingkat dan label kategori yang jelas
- [ ] Memilih hasil pencarian langsung membawa pengguna ke halaman detail materi sesuai locale aktif (`/id` atau `/en`)
- [ ] Antarmuka pencarian menangani seluruh 4 kondisi (`loading`, `empty` saat hasil tidak ditemukan, `error` bila indeks gagal dimuat, dan `data`) serta dapat dioperasikan dengan keyboard
- [ ] Pengujian perilaku memastikan indeks dapat dicari lintas kanji, kana, *romaji*, `id`, dan `en` dengan pengurutan yang relevan
