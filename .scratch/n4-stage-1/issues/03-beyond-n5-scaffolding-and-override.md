# 03: Scaffolding Decay `beyond-n5` & Override `preserveFurigana`

**What to build:** Mengaktifkan perampingan furigana `beyond-n5` yang nyata agar pembelajar N4 otomatis tidak bergantung pada furigana kanji N5, tetap aman membaca kanji baru serta bacaan *ateji*/khusus, dan tetap punya override manual sementara di `UnitOutline`.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] `tokenSegmentSchema` mendukung field opsional `preserveFurigana?: boolean` untuk menjaga furigana pada bacaan khusus/*ateji* (mis. `今日`, `明日`, `昨日`, `大人`, `一人`, `二人`) meski seluruh kanjinya termasuk 100 kanji N5.
- [x] Helper murni `shouldShowSegmentFurigana(segment, settings, knownKanjiSet)` menerapkan aturan `all`, `selective`, `beyond-n5` (tampil hanya bila ada minimal satu kanji di luar himpunan 100 kanji N5), serta `preserveFurigana: true`.
- [x] Komponen teks beranotasi dan tampilan `Unit` (termasuk kartu kosakata polos) menggunakan helper tersebut saat mode `beyond-n5` aktif, sementara `Reference Bank` tetap mengikuti preferensi global ([ADR-0005](../../../docs/adr/0005-desktop-sidebar-shell-and-phased-unit-flow.md)) dan mode ujian ketat tetap mengunci bacaan.
- [x] `UnitOutline` menyediakan kontrol override manual yang jelas pada `Stage` bermode `beyond-n5` (beralih antara default bertahap `beyond-n5`, tampilkan semua furigana, dan sembunyikan furigana).
- [x] Unit test scaffolding dan skema mencakup seluruh kombinasi `all`, `selective`, `beyond-n5`, campuran kanji N5+N4, *ateji* `preserveFurigana`, kana-saja, override manual, dan strict exam lock.
