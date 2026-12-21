# 09: Pipeline Impor Open-Source & Ekspansi N5 Batch 2 (Unit 4–12)

**What to build:** Memperluas cakupan materi **JLPT N5** dari Unit 1–3 menuju skala N5 praktis penuh (**~100 kanji, ~700–800 kosakata, ~60–80 *bunpou*, 10–12 *dokkai***, dan simulasi **JLPT N5** ~30–40 soal non-*listening*) melalui skrip impor *reproducible* dari dataset terbuka berlisensi jelas (**JMdict**, **KANJIDIC2**, **KanjiVG**) yang menyertakan metadata `provenance`/`license` per entri serta status kualitas terjemahan `id` (`draft` vs `reviewed`). Seluruh materi baru dikemas ke dalam **Unit 4–12** tematik sehingga langsung terintegrasi dengan dashboard LMS, pencarian global, dan SRS.

**Blocked by:** 02: Unit Tematik N5 (1–3), Mini-Check, Validator Provenance & Fix JFT-Basic ID; 08: Verifikasi E2E Batch 1 & Audit Regresi Mobile/Guest

**Status:** done

- [x] Skrip impor *reproducible* tersedia untuk mengambil/memetakan data leksikal **JMdict**, karakter **KANJIDIC2**, serta aset SVG **KanjiVG** (sisa ~80 kanji N5) dengan mempertahankan header hak cipta & atribusi CC BY-SA
- [x] Setiap entri hasil impor wajib menyimpan metadata `provenance` (`source`, `sourceId`, `license`, `importedAt`) dan `translationStatus` (`id: "draft" | "reviewed"`, `en?`)
- [x] Materi baru dikemas ke dalam **Unit 4–12** tematik (~15–20 menit/unit) masing-masing lengkap dengan kanji, kosakata, *bunpou*, *dokkai* pendek orisinal, dan *mini-check* 5–8 soal orisinal
- [x] Simulasi mini **JLPT N5** diperluas menjadi ~30–40 soal non-*listening* orisinal bilingual (`id`/`en`) dengan pembahasan lengkap
- [x] Halaman **Sumber & Lisensi** dan file atribusi SVG diperbarui secara akurat mengikuti dataset yang benar-benar terimpor (tetap memisahkan data pihak ketiga dari konten orisinal Hibi)
- [x] `validate:content` lulus tanpa error (seluruh `draft` `id` / `en` kosong / audio kosong hanya tercatat sebagai *warning* terukur), indeks pencarian global terbarui, serta `typecheck`, `test`, dan `build` lulus
