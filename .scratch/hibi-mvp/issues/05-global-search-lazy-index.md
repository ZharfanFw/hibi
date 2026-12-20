# 05: Pencarian Global Lazy-Loaded

**What to build:** Pengguna dapat mencari Kana, Kanji, Kosakata, maupun pola *Bunpou* dari mana saja di dalam aplikasi dengan kata kunci kanji, kana, *romaji*, arti Bahasa Indonesia, atau arti Bahasa Inggris. Indeks pencarian dibangun terpisah saat build dan baru diunduh ketika kotak pencarian dibuka sehingga pemuatan halaman awal tetap ringan.

**Blocked by:** 04 (Bunpou, Dokkai Pendek, Slot Choukai & Cross-Linking Popover)

**Status:** resolved

- [x] Indeks pencarian dihasilkan terpisah saat *build-time* (tidak ikut ke *client JS bundle* halaman awal) dan baru diambil saat pengguna membuka fitur pencarian
- [x] Pencarian mendukung kecocokan berdasarkan kanji, hiragana/katakana, *romaji*, arti `id`, arti `en`, serta pola *bunpou* dengan hasil berperingkat dan label kategori yang jelas
- [x] Memilih hasil pencarian langsung membawa pengguna ke halaman detail materi sesuai locale aktif (`/id` atau `/en`)
- [x] Antarmuka pencarian menangani seluruh 4 kondisi (`loading`, `empty` saat hasil tidak ditemukan, `error` bila indeks gagal dimuat, dan `data`) serta dapat dioperasikan dengan keyboard
- [x] Pengujian perilaku memastikan indeks dapat dicari lintas kanji, kana, *romaji*, `id`, dan `en` dengan pengurutan yang relevan

## Comments

- Implemented pure search index builder and ranked matcher (`src/lib/search.ts`) with TDD (`src/lib/search.test.ts`, 6 tests covering kana, kanji, vocab, grammar/bunpou, Indonesian/English meanings, wave-dash stripping, ranking, filtering, and limits).
- Added build-time search index generator (`scripts/build-search-index.mjs`) using Node's `registerHooks` + `stripTypeScriptTypes` and wired `build:search-index` into `prebuild` in `package.json`. Generated `public/search-index.json` (306 entries, 73.2 KB).
- Built lazy-loaded `GlobalSearch` dialog (`src/components/GlobalSearch.tsx`) mounted in `AppHeader` (`Ctrl/Cmd+K` or `/` shortcut), fetching `/search-index.json` once on first open and caching in memory. Handles `loading`, `idle`/`empty`, `error` (with retry), and `data` states, category filter chips, `ArrowUp`/`ArrowDown`/`Enter`/`Escape` keyboard navigation with focus restoration, and localized routing via `resolveContentHref`.
- Added bilingual `search` UI copy in `src/lib/messages.ts`.
- Verified: `npm run validate:content`, `npm run build:search-index`, `npm run typecheck`, `npm test` (9 files, 56 tests passed), and `npm run build`.
