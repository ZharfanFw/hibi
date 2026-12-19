# 01: App Shell Bilingual Hibi, Tema, Storage Interface & Halaman Lisensi

**What to build:** Fondasi aplikasi **Hibi** (`日々`) berbasis Next.js (App Router), TypeScript, dan Tailwind CSS yang langsung dapat dijalankan dan dijelajahi di browser ponsel maupun desktop. Pengguna dapat berpindah antara `/id` dan `/en` (dengan *fallback* otomatis ke Bahasa Indonesia + penanda halus jika konten bahasa Inggris belum tersedia), mengganti *light/dark mode*, menyalakan/mematikan *furigana* dan *romaji* yang tersimpan secara lokal melalui *storage interface* terpisah, melihat *roadmap* cakupan level secara jujur (penanda *"Segera Hadir"* untuk N4, N3, dan sektor SSW selain Pengolahan Makanan tanpa halaman kosong buntu), serta membuka halaman **Sumber & Lisensi**.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Proyek Next.js (App Router) + TypeScript + Tailwind CSS berhasil di-build dan diinisialisasi git (dengan pilihan package manager `npm` atau `bun`)
- [x] Rute `/id` dan `/en` berfungsi penuh dengan *language switcher* yang mempertahankan posisi halaman saat berpindah bahasa
- [x] *Bilingual resolver* mengembalikan teks terlokalisasi (`id` wajib, `en` opsional) beserta flag *fallback* dan UI menampilkan penanda halus bila teks sedang jatuh kembali ke `id`
- [x] *Light mode* & *dark mode* bekerja dengan token warna semantik berkontras ≥4.5:1 dan menghormati preferensi sistem serta `prefers-reduced-motion`
- [x] Toggle *furigana* & *romaji* tersedia secara global dan tersimpan melalui *storage repository interface* lokal (mencakup skema snapshot progres lengkap: status belajar, kartu SRS, soal salah, riwayat simulasi, bookmark, dan preferensi)
- [x] *Entitlement interface* tipis terpasang dengan field `tier` opsional (`"free" | "pro"`, default `"free"`) dan selalu mengizinkan akses tanpa UI *paywall*
- [x] Navigasi *mobile-first* memiliki target sentuh ≥44px tanpa *horizontal overflow*, menampilkan status 4 kondisi (`loading`, `empty`, `error`, `data`) yang rapi, serta memuat *roadmap* jujur N4/N3/sektor SSW lain tanpa tautan buntu
- [x] Halaman **Sumber & Lisensi** dapat dibuka dari footer pada `/id` dan `/en` dengan pemisahan jelas antara data terbuka pihak ketiga dan konten orisinal Hibi
- [x] Pengaturan font Jepang memakai strategi *unicode-range subsetting* dengan *fallback* font sistem Jepang
- [x] Fondasi *test runner* terpasang dan lulus pengujian domain awal (*bilingual resolver*, *storage interface*, dan *entitlement hook*)

## Comments

- Implemented with `npm`, Next.js `16.5.3` (App Router, SSG), React 19, Tailwind CSS v4, TypeScript, Zod, and Vitest.
- Code review (Standards & Spec) findings addressed: fixed dark-mode danger button contrast (`--danger-ink`), prevented `updatePreferences` / disabled header toggles from overwriting corrupted storage, added `src/app/[locale]/error.tsx`, preserved query/hash and `scroll={false}` on language switcher, moved metric labels into `messages.ts`, added `sr-only` fallback announcement in `BilingualCopy`, replaced unrequested proprietary license label with neutral factual wording, reused `STORAGE_KEY`, replaced `url: ""` sentinel, deduplicated nav/theme/schema-version helpers, and derived preview romaji directly from segments.
- Known Next.js App Router trade-off: `<html lang="id">` sits in the root layout (with `/` redirecting to `/id`); `AppHeader` updates `document.documentElement.lang` on mount/locale change.
- Verified: `npm run typecheck`, `npm test` (14/14 passed), and `npm run build` (7/7 static pages).
