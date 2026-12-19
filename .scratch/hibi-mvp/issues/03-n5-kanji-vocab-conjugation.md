# 03: Fondasi Kanji & Kosakata N5 + Konjugasi Otomatis

**What to build:** Pengguna dapat mempelajari potongan fondasi N5 berupa **~20 kanji N5** (terhubung ke *stroke order viewer* KanjiVG) dan **~50–100 kosakata N5** bilingual (`id`/`en`) dengan kalimat contoh beranotasi *furigana*/*romaji*. Pada halaman kosakata bertipe kata kerja atau kata sifat, pengguna dapat langsung melihat **tabel konjugasi otomatis** untuk bentuk dasar pembelajaran N5.

**Blocked by:** 02 (Validasi Konten Build-Time, Tabel Kana Lengkap & Stroke Order Viewer)

**Status:** resolved

- [x] Tersedia ~20 entri kanji N5 tervalidasi Zod lengkap dengan *onyomi*, *kunyomi*, arti (`id`/`en`), jumlah goresan, *sourceType*, contoh kosakata, dan animasi *stroke order* KanjiVG yang dimuat *lazy*
- [x] Tersedia ~50–100 entri kosakata N5 tervalidasi Zod lengkap dengan bacaan kana, arti (`id`/`en`), kelas kata, field opsional `pitchAccent` (belum ditampilkan di UI MVP), serta kalimat contoh beranotasi segmen *surface*/*furigana*/*romaji*
- [x] Generator konjugasi deterministik menghasilkan bentuk kamus, *masu*, *te*, *nai*, dan *ta* untuk kata kerja (*godan*, *ichidan*, *suru*, *kuru*, termasuk pengecualian *iku*) dan kata sifat (*i-adjective*, *na-adjective*, termasuk pengecualian *ii/yoi*)
- [x] Halaman detail kosakata menampilkan tabel konjugasi otomatis hanya untuk kelas kata yang relevan, serta menghormati toggle *furigana* dan *romaji*
- [x] Jumlah cakupan nyata N5 pada *roadmap* dan halaman indeks ikut mencerminkan jumlah item yang benar-benar ada (tanpa angka *dummy*)
- [x] Pengujian domain untuk generator konjugasi lulus untuk seluruh kelompok kata kerja, kata sifat, dan kasus pengecualian umum

## Comments

- Downloaded 20 authentic KanjiVG N5 kanji SVGs into `public/kanjivg/` via `scripts/fetch-kanjivg-n5.mjs` and registered them in `src/data/stroke-order-refs.ts`.
- Implemented deterministic conjugation engine (`src/lib/conjugation.ts`) via TDD covering godan (all 9 consonant endings + `いく`/`行く` and `ある` exceptions + compound `ていく`/`でいく`), ichidan, irregular (`する`, compound `する`, `来る`/`くる`, compound `てくる`/`でくる`), i-adjective (including `いい`/`良い`), and na-adjective (including `きれい`), returning `null` for non-conjugatable POS or mismatched romaji endings.
- Authored 20 N5 kanji (`src/data/kanji-n5.ts`) and 68 N5 vocab (`src/data/vocab-n5.ts`) entries with bilingual `id`/`en` meanings, annotated example segments, cross-links (`refId`), and optional `pitchAccent` (kept hidden in UI), wired into `CONTENT_BUNDLE`.
- Built `/[locale]/n5` hub, `/[locale]/kanji`, `/[locale]/kanji/[slug]` (lazy KanjiVG `StrokeOrderViewer`), `/[locale]/vocab`, and `/[locale]/vocab/[slug]` (with `ConjugationTableCard`), plus reusable `AnnotatedText`, `VocabHeaderTerm`, `VocabBrowser`, and `resolveContentHref`. Updated header nav and live roadmap counts from `CONTENT_BUNDLE` (`88` N5 items = `20` kanji + `68` vocab).
- Code review (Standards & Spec) fixes applied: reused `BilingualCopy` and `KanaRomajiText` in `VocabBrowser`/`VocabHeaderTerm`, removed duplicate reading line in `VocabHeaderTerm`, split trailing punctuation out of `<ruby>`/`<Link>` in `AnnotatedText`, rendered `sourceType` dynamically and respected `showFurigana` on kanji example readings, added `ある`/compound `ていく`/`てくる`/romaji-guard handling in `conjugation.ts`, and removed unused map exports and i18n keys.
- Verified: `npm run validate:content` (168 SVGs, 208 kana, 20 kanji, 68 vocab, 0 errors), `npm run typecheck`, `npm test`, and `npm run build`.
