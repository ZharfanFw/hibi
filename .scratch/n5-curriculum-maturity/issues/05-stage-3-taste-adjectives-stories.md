# 05: Stage 3 — Selera, Sifat & Cerita Singkat (4 Study + 1 Review Unit)

**What to build:** Menghadirkan *Stage 3: Selera, Sifat & Cerita Singkat* sebelum beban konjugasi `〜て` agar pembelajar cepat mampu mendeskripsikan dunia sekitar dan bercerita: kata sifat `い`/`な` (kini/negatif/pengubah nomina), lampau/cuaca/alasan, perbandingan & *counters* inti, keinginan/ajakan/tujuan pergi bersama Haruka, serta `Review Unit` jebakan `い-adj` vs `な-adj` dan *counters*.

**Blocked by:** 01, 02

**Status:** resolved

- [x] Stage `n5-s3` memiliki 4 study unit (`n5-s3-u01-i-na-adjectives`, `n5-s3-u02-past-and-reasons`, `n5-s3-u03-compare-and-rank`, `n5-s3-u04-wants-and-invites`) dan 1 `Review Unit` (`n5-s3-r01-description-check`) dengan `defaultRomaji: false` dan `tier: "free"`.
- [x] Tiap study unit memuat 18–22 `Core Vocabulary` + `Bonus Vocabulary` terkurasi (`reviewed`, bebas template `"Ini adalah ..."`, nol duplikasi `core`), termasuk kelompok *counters* inti (`つ/人/本/枚/台/回`) dan kanji relevan.
- [x] `Grammar` Stage 3 diperkaya (`formation`, ≥2–3 contoh orisinal, `commonMistakes.id` seperti `好き/きれい/有名` yang bukan `い-adj` serta perubahan `いい → よくない/よかった`, dan relasi pola pembanding).
- [x] Tiap study unit memuat dialog orisinal, `dokkai` mini (ulasan/cuaca/menu), `choukai` terbundel dengan audio MP3 multi-voice, catatan budaya/jebakan ID, dan `Mini-Check` kontekstual 8–10 soal (mencakup `starOrder` & audio).
- [x] `Review Unit` merangkum peta `い-adj` vs `な-adj`, perbandingan, dan *counters* dengan 10–12 soal campuran; seluruh check validasi, typecheck, dan test lulus.

## Comments

- Added Stage 3 (`n5-s3`) in `src/data/stages-n5.ts` with 4 study units (`n5-s3-u01-i-na-adjectives`, `n5-s3-u02-past-and-reasons`, `n5-s3-u03-compare-and-rank`, `n5-s3-u04-wants-and-invites`) and 1 review unit (`n5-s3-r01-description-check`), `defaultRomaji: false`, `tier: "free"`.
- Added curated `VOCAB_N5_OVERLAY_S3` (`src/data/vocab-n5-overlay-s3.ts`, 74 entries) fixing JMdict draft/homonym entries (`vocab-n5-dou`, `vocab-n5-doushite`, `vocab-n5-taihen`, `vocab-n5-fuben`, etc.) with natural bilingual examples and zero `"Ini adalah ..."` templates.
- Added `GRAMMAR_N5_S3_ENRICHMENT` (`src/data/grammar-n5-s3-enrichment.ts`, 16 patterns) covering `formation`, original examples, Indonesian-learner `commonMistakes`, and cross-links.
- Added `DOKKAI_N5_S3` (`src/data/dokkai-n5-s3.ts`, 4 passages) and `CHOUKAI_N5_S3` (`src/data/choukai-n5-s3.ts`, 5 clips) backed by multi-voice edge-tts MP3s generated via `scripts/generate-stage3-audio.py`.
- Verified: `npm run validate:content`, `npm run build:search-index`, `npm run typecheck`, and `npm test` (29 test files, 207 tests passed).
