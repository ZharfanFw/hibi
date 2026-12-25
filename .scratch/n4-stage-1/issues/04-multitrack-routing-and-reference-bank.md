# 04: Multi-Track Routing (`/n4`), `Active Track` & Generalisasi `Reference Bank`

**What to build:** Membuka arsitektur multi-`Track` penuh agar pembelajar dapat berpindah mulus antara JLPT N5 dan JLPT N4 lewat URL paralel, `Active Track` di Learning Home, dan halaman `Reference Bank` serta pelajaran `Unit` yang membaca bundle terpadu lintas level dengan URL datar dan filter level.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Preferensi lokal menyimpan `activeTrack?: "jlpt-n5" | "jlpt-n4"` (default `"jlpt-n5"` tanpa migrasi destruktif maupun perubahan skema backup/Supabase) dan terekspos melalui provider preferensi aplikasi.
- [x] Rute `/${locale}/n4` aktif paralel dengan `/${locale}/n5`, menggunakan komponen syllabus accordion tersaring-`Track` bersama serta `Track` switcher (`JLPT N5` | `JLPT N4`) yang menjaga seluruh tautan/SEO `/n5` tetap utuh.
- [x] Status modul N4 pada roadmap aplikasi beralih menjadi tersedia (`tier: "free"`, menuju `/n4`) dengan empty state ramah apabila belum ada `Stage` N4 terpublikasi sebelum tiket aktivasi `n4-s1`.
- [x] Learning Home, sidebar `curriculum`, dan breadcrumb `Unit` mengikuti `activeTrack` dan `Track` induk unit (breadcrumb unit N4 kembali ke `/${locale}/n4#stage-...`), serta rekomendasi unit berikutnya disaring per `Active Track` dengan fallback aman ke `jlpt-n5`.
- [x] Seluruh halaman index dan detail `Reference Bank` (`vocab`, `kanji`, `bunpou`, `dokkai`, `choukai`) serta halaman pelajaran `Unit` membaca `CONTENT_BUNDLE` (bukan array `*_N5` statis), menampilkan metadata level dinamis (`N5`/`N4`), mempertahankan URL datar, dan menyediakan filter level (`All`, `N5`, `N4`) pada halaman index.
- [x] Unit test `learn-dashboard`, `navigation`, dan `routes` lulus, dan `typecheck` bersih.
