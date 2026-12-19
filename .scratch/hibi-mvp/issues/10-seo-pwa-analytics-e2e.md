# 10: SEO Bilingual, PWA Installable & Verifikasi E2E Menyeluruh

**What to build:** Penyempurnaan rilis publik MVP **Hibi** (`日々`) agar ramah SEO di kedua bahasa, dapat dipasang sebagai **PWA** di layar ponsel, memiliki slot analitik opsional *privacy-friendly* yang nonaktif secara default, serta diverifikasi menyeluruh dengan rangkaian uji **Playwright E2E** lintas viewport ponsel dan desktop.

**Blocked by:** 05 (Pencarian Global Lazy-Loaded), 06 (Status Belajar, Flashcard SRS (SM-2) & Backup Progres JSON), 08 (Paket Simulasi Mini JFT-Basic & SSW Pengolahan Makanan), 09 (Bank Soal yang Pernah Salah & Latihan Ulang Terarah)

**Status:** ready-for-agent

- [ ] Metadata SEO bilingual (`title`, `description`, `alternates` `id`/`en`, Open Graph), `sitemap.xml`, dan `robots.txt` dihasilkan dengan benar untuk rute `/id` dan `/en`
- [ ] Manifest PWA dan ikon aplikasi lengkap sehingga Hibi dapat dipasang ke layar utama ponsel (tanpa *offline sync* penuh yang rumit)
- [ ] Slot analitik opsional *privacy-friendly* hanya aktif bila variabel lingkungan penyedia analitik diisi; tidak memuat skrip pelacakan eksternal secara default dan tidak memerlukan *cookie banner*
- [ ] Seluruh halaman utama lolos pemeriksaan audit aksesibilitas dasar, kontras *light/dark mode*, *touch target* ≥44px di ponsel, dan tidak ada *horizontal overflow*
- [ ] Rangkaian uji **Playwright E2E** pada aplikasi ter-build lulus di viewport ponsel dan desktop untuk seluruh alur utama: `/id` ↔ `/en` (+ *fallback*), *light/dark mode*, *furigana/romaji*, Kana/Kanji *stroke order* & *cross-link popover*, pencarian global, SRS dengan keyboard & persistensi setelah *reload*, export/import JSON, simulasi mini JLPT/JFT/SSW (*section-lock*, *flag*, *"Mode Tanpa Listening"*, transkrip sementara), Bank Soal Salah, status jujur N4/N3, dan halaman **Sumber & Lisensi**
- [ ] Seluruh validator konten Zod, pengujian domain, pengujian E2E, dan build produksi lulus tanpa error
