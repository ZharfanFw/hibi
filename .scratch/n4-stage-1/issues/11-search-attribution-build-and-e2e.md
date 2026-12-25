# 11: Search Index, Atribusi Lisensi, Build & Verifikasi E2E/Visual `n4-s1`

**What to build:** Memastikan seluruh item `n4-s1` dapat dicari lewat pencarian global, catatan atribusi lisensi pihak ketiga akurat, dan seluruh pengalaman pengguna multi-`Track` serta `beyond-n5` terverifikasi penuh lewat build produksi dan pemeriksaan E2E/visual desktop serta mobile.

**Blocked by:** 10

**Status:** done

- [x] `build:search-index` diperbarui sehingga kanji, kosakata, grammar, `dokkai`, `choukai`, dan unit `n4-s1` terindeks dengan tag level `N4` dan URL tujuan yang valid.
- [x] Daftar atribusi/lisensi (KanjiVG, KANJIDIC2, JMdict) diperbarui dengan jumlah aset aktual setelah `n4-s1` terpasang.
- [x] `typecheck`, `test`, `validate:content`, dan `build` lulus seluruhnya tanpa error.
- [x] Verifikasi E2E/visual (light & dark, desktop & mobile tanpa horizontal overflow atau console error) mencakup `/id/n4`, `/en/n4`, halaman pelajaran `n4-s1-u01` (termasuk toggle `beyond-n5` & audio), detail vocab/kanji N4 (termasuk konjugasi `potential`/`volitional` dan fallback SVG bila relevan), serta switcher `Active Track` di Learning Home.
