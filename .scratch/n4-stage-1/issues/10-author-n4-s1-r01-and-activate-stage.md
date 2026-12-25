# 10: Author `n4-s1-r01` (Review Unit) & Aktivasi `Stage n4-s1` ke `CONTENT_BUNDLE`

**What to build:** Menutup `Stage 1` JLPT N4 dengan `Review Unit` (`n4-s1-r01-s1-checkpoint`, `order: 5`, `tier: "free"`) tanpa pola inti baru, lalu mengaktifkan seluruh `n4-s1` (`u01–u04` + `r01`) ke `CONTENT_BUNDLE` sehingga langsung hidup di `/id/n4`, `/en/n4`, dan `Reference Bank` dengan gerbang validator ketat hijau penuh.

**Blocked by:** 04, 09

**Status:** done

- [x] `n4-s1-r01-s1-checkpoint` memiliki peta pola ringkas dan pasangan rancu (`可能形` vs `意向形`, matriks `自動詞/他動詞`, `〜てある` vs `〜ておく` vs `〜ている`, `〜ようにする` vs `〜ことにする`), `dokkai`/`choukai` ulasan ber-MP3, dan `10–12` soal campuran kontekstual termasuk `starOrder` dan audio.
- [x] `Stage` `n4-s1` (`track: "jlpt-n4"`, `defaultRomaji: false`, `defaultFuriganaMode: "beyond-n5"`, `optionalSkip: false`) beserta seluruh kanji, kosakata, grammar, `dokkai`, `choukai`, dan 5 unit terpasang ke `CONTENT_BUNDLE`.
- [x] Suite integrasi `stage-n4-1` lulus penuh memverifikasi kelengkapan metadata, batas kosakata inti, 100% `reviewed`, zero templates, `en` parity, keberadaan seluruh MP3 di disk, `Mini-Check`, dan aktivasi badge `stage-n4-s1` tanpa memicu `unit-n5-01`.
- [x] `validate:content` lulus dengan **0 blocking error**, **0 `draft`**, **0 template `"Ini adalah"`**, **0 `unmapped_n4_item`**, dan **0 `duplicate_slug`**.
