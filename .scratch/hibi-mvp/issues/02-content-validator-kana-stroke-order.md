# 02: Validasi Konten Build-Time, Tabel Kana Lengkap & Stroke Order Viewer

**What to build:** Pipeline validasi konten otomatis berbasis Zod yang melindungi kualitas data saat materi bertambah bertahap, sekaligus langsung dipakai untuk pengalaman belajar **Hiragana & Katakana lengkap** (dasar, *dakuten/handakuten*, *yoon*). Setiap karakter memiliki halaman detail dengan animasi **stroke order** SVG berbasis KanjiVG yang dimuat *lazy* per karakter dan dapat dikendalikan penuh oleh pengguna (tombol maupun keyboard).

**Blocked by:** 01 (App Shell Bilingual Hibi, Tema, Storage Interface & Halaman Lisensi)

**Status:** resolved

- [x] Skrip validator konten berbasis Zod dijalankan sebelum build dan gagal bila ada ID duplikat, teks `id` kosong, referensi *cross-link* hilang, karakter tanpa data SVG *stroke order*, kunci jawaban tidak valid, atau nilai skema salah
- [x] Validator mengeluarkan *warning* non-blocking bila terjemahan `en` belum diisi atau `audio.url` belum tersedia
- [x] Pengujian *content validation pipeline* lulus untuk kasus data valid, kasus error wajib, dan kasus *warning* non-blocking
- [x] Tabel Hiragana lengkap dan tabel Katakana lengkap (dasar, *dakuten/handakuten*, *yoon*) dapat dijelajahi di `/id` dan `/en` dengan dukungan toggle *romaji*
- [x] Halaman detail karakter Kana memuat SVG **KanjiVG** secara *lazy* (hanya karakter aktif yang diunduh) beserta atribusi lisensi CC BY-SA 3.0 yang terpisah dari konten orisinal
- [x] Kontrol viewer *stroke order* bekerja lengkap: *play/pause*, langkah maju/mundur, ulangi, atur kecepatan, toggle nomor goresan, serta *shortcut* keyboard `←/→`, dan menghormati `prefers-reduced-motion`
- [x] Slot pemutar audio pelafalan opsional tidak rusak bila `audio.url` belum tersedia dan menampilkan status jujur bahwa audio belum disiapkan

## Comments

- Implemented Zod v4 content schema (`src/lib/content/schema.ts`), validator (`src/lib/content/validator.ts`), and build-time CLI (`scripts/validate-content.mjs`) wired into `prebuild`, running on Node v22 `module.registerHooks` + `stripTypeScriptTypes` with zero extra dependencies.
- Downloaded 148 unmodified KanjiVG kana SVGs (74 Hiragana + 74 Katakana codepoints) into `public/kanjivg/` with `public/kanjivg/ATTRIBUTION.md` (CC BY-SA 3.0, strictly separated from original Hibi data) and authored 208 kana entries (104 Hiragana + 104 Katakana: 46 basic, 20 dakuten, 5 handakuten, 33 yoon).
- Built pure KanjiVG XML parser (`src/lib/kanjivg.ts`) and playback state machine (`src/lib/stroke-order.ts`), plus `/[locale]/kana` chart browser, `/[locale]/kana/[slug]` SSG detail routes (lazy-fetching only the active character's SVG), `StrokeOrderViewer`, and honest `AudioSlot`.
- Code review (Standards & Spec) findings fixed: removed client bundle leakage by keeping `APP_CONFIG` free of `@/data/kana`, projecting minimal `KanaChartItem` props, and extracting `src/lib/kana-layout.ts` (verified zero matches for `gakkou`, `mizu o nomu`, `03042`, `030f3` in `.next/static/chunks/`); replaced undeclared `jiti` import with Node v22 built-ins; reused `parseKanjiVgSvg` in `validate-content.mjs`; checked `ref.char` and `kanji.strokeCount` in `validator.ts`; fixed `ヲタク`, `ヂ`, and `ヅ` examples; matched SVG `<text>` labels by explicit stroke number and ignored XML comments; added `ArrowLeft`/`ArrowRight` tablist support; reset `AudioSlot` error state on URL change; renamed `KanaDetailView.tsx` to `KanaRomajiText.tsx`; deduplicated `AppHeader` nav links; and shared geometry constants between `kanjivg.ts` and `StrokeOrderViewer.tsx`.
- Verified: `npm run validate:content` (148 SVGs, 208 kana, 208 non-blocking `missing_audio_url` warnings, 0 errors), `npm run typecheck`, `npm test` (6/6 files, 36/36 tests), and `npm run build` (425/425 static pages).
