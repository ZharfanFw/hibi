# 02: Quality Gates N4, Isolasi Badge & Konjugasi Potential/Volitional

**What to build:** Menyiapkan pengaman validator, isolasi serta milestone badge, dan tabel konjugasi kata kerja (`可能形` & `意向形`) agar materi JLPT N4 dapat masuk tanpa memicu false-positive badge N5, slug bentrok, atau item N4 yang tertinggal di luar `Unit`.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Validator konten menegakkan `unmapped_n4_item` sebagai error untuk setiap kanji, kosakata, grammar, `dokkai`, atau `choukai` berlevel `N4` yang belum terpetakan ke `Unit`.
- [x] Validator konten menegakkan `duplicate_slug` sebagai error apabila dua entri dalam domain `Reference Bank` yang sama (atau antar `Unit`) menghasilkan URL slug datar yang bentrok lintas level.
- [x] Evaluasi `isUnitCompleted` pada mesin badge/streak memfilter `level === "N5"` saat mencocokkan `order`, sehingga unit N4 dengan `order: 1..5` tidak pernah memicu badge legacy `unit-n5-01..12`.
- [x] Mesin badge mendukung evaluasi milestone per `Stage` yang terparameterisasi terhadap `stages` + `units` dan mendaftarkan badge `stage-n4-s1` (terbuka saat seluruh unit `n4-s1` selesai), sambil mempertahankan 12 badge legacy N5 utuh.
- [x] Mesin konjugasi dan label UI dwibahasa (`id`/`en`) mendukung bentuk `potential` (`可能形`) dan `volitional` (`意向形`) untuk kata kerja godan, ichidan, dan irregular (`する`, senyawa `〜する`, `来る`), serta tetap tidak menampilkan baris kata kerja pada kata sifat `い`/`な`.
- [x] Unit test validator, streak/badge, dan conjugation lulus bersih.
