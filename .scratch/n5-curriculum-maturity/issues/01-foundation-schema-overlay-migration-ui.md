# 01: Pondasi Skema Stage, Choukai, Grammar, Overlay JMdict, Migrasi & Routing

**What to build:** Memperluas fondasi konten, validasi, persistensi, routing, dan UI secara *backward-compatible* agar arsitektur `Track → Stage → Unit` (plus `Review Unit`, `Core Vocabulary` vs `Bonus Vocabulary`, `Choukai` terbundel, dialog register ganda, `Grammar` diperkaya, `Scaffolding Decay`, dan tombol skip Stage 0) siap digunakan tanpa memutus unit `n5-u01..u12` yang masih aktif.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Skema konten mendukung `Stage`, `Review Unit`, `Choukai`, dialog unit, `Core Vocabulary`/`Bonus Vocabulary`, dan field `Grammar` baru (`formation`, `commonMistakes`, `confusedWithIds`, `relatedIds`, `isBridge`) secara opsional sehingga unit dan paket ujian lama (termasuk JFT-Basic & SSW) tetap lulus validasi.
- [x] Mekanisme overlay kurasi kosakata menggabungkan override (`meaning`, `examples`, `translationStatus`, `partOfSpeech`, `tier: "free"`) tanpa mengubah data impor JMdict mentah dan tetap mempertahankan metadata `provenance` aslinya.
- [x] Tabel pemetaan migrasi legacy (`n5-u01..u12` → ID kanonik `n5-s0..s6`) berjalan idempoten pada hidrasi storage, impor/merge backup, dan pemetaan baris Supabase tanpa menghilangkan `completedItemIds`, skor `Mini-Check`, `completedAt`, atau bank jawaban salah.
- [x] Resolusi rute konten mendukung prefix `n3`, `n4`, dan `n5`, ID unit kanonik baru, serta fallback ID legacy; evaluasi badge/streak menghitung progres berdasarkan metadata unit alih-alih regex nomor datar.
- [x] Validator konten menambahkan rule `missing_stage_reference`, `missing_choukai_reference`, `missing_audio_file` (error bila file lokal tidak ada), serta warning awal untuk `template_example_detected`, `unmapped_n5_item`, dan `duplicate_vocab_unit_assignment`.
- [x] UI Learn & Unit merender pengelompokan `Stage`, badge `Soft-Guided Progression` / prasyarat, aksi *"Sudah bisa kana? Lewati Stage 0"*, `Scaffolding Decay` default dari `Stage` dengan toggle manual tetap aktif di luar mode ujian ketat, pemisahan `Core`/`Bonus`, `Bridge Pattern` badge, dialog sopan/kasual, serta halaman `Review Unit`.
- [x] Unit test lulus pada validator konten, overlay provenance, migrasi legacy/backup/sync, `unit-progress`, `streak`, `routes`, dan `search`.
