# 02: Stage 0 — Baca & Bunyi Dasar (Tracer Bullet: 4 Study + 1 Review Unit)

**What to build:** Menghadirkan *Stage 0: Baca & Bunyi Dasar* lengkap end-to-end sebagai *tracer bullet* pertama arsitektur baru: pengenalan mora/vokal panjang/sokuon/salam hari pertama, hiragana dasar dan pasangan mirip, dakuten/handakuten/yōon/bacaan partikel (`は/へ/を`), katakana & kata serapan, serta `Review Unit` uji baca cepat — lengkap dengan audio MP3, `Mini-Check` kontekstual, default `romaji: ON`, dan jalur skip Stage 0.

**Blocked by:** 01

**Status:** resolved

- [x] Stage `n5-s0` memiliki 4 study unit (`n5-s0-u01-sounds-rhythm`, `n5-s0-u02-hiragana-core`, `n5-s0-u03-hiragana-combos`, `n5-s0-u04-katakana-loanwords`) dan 1 `Review Unit` (`n5-s0-r01-script-check`) dengan `defaultRomaji: true`, `optionalSkip: true`, dan `tier: "free"`.
- [x] Seluruh kosakata yang ditautkan (`Core` & `Bonus`) dikurasi lewat overlay JMdict hingga `translationStatus.id = "reviewed"`, bebas `"Ini adalah ..."`, dan lengkap `en` ringkas serta `reading`/`romaji`.
- [x] Setiap unit memuat *can-do goal*, *story opener* orisinal dengan `Story Cast`, catatan jebakan bunyi/aksara penutur Indonesia, dan `Mini-Check` kontekstual (8–10 soal, mendukung mode cepat 5 soal) dengan pembahasan alasan opsi salah.
- [x] Audio `edge-tts` MP3 untuk contoh bunyi/salam/`choukai` Stage 0 ter-generate, tersimpan di disk, dan lolos pengecekan `missing_audio_file`.
- [x] Pengalaman UI Stage 0 (default romaji ON, toggle manual, tombol skip Stage 0, dan `Review Unit` pasangan kana mirip) terverifikasi end-to-end beserta `validate:content`, `typecheck`, dan `test` hijau.

## Comments

- Curated 86 Stage 0 JMdict vocabulary entries in `src/data/vocab-n5-overlay-s0.ts` (`draft_translation`: 634 -> 548, `template_example_detected`: 451 -> 376, original provenance preserved).
- Added 5 multi-voice `edge-tts` MP3 listening clips in `public/audio/choukai-n5/` via `scripts/generate-stage0-audio.py` and bundled them in `src/data/choukai-n5-s0.ts`.
- Authored `src/data/stages-n5.ts` (`n5-s0`) and `src/data/units-n5-s0.ts` (4 study units + 1 Review Unit, each with 8–10 contextual `Mini-Check` questions), wired into `src/data/units-n5.ts` and `src/data/bundle.ts`.
- Updated `src/components/LearnDashboard.tsx` so ungrouped legacy units stay visible below `stages` during migration and the "Sudah bisa kana? Lewati Stage 0" skip link points to `#n5-next-units` when only Stage 0 exists.
- Verified: `npm run validate:content` (0 errors, 0 `missing_audio_file`), `npm run typecheck`, `npm test` (26/26 files, 189/189 tests).
