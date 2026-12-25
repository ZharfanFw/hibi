# 05: Pipeline Importer EDRDG, Fetch KanjiVG & Script Audio `edge-tts` N4

**What to build:** Menyiapkan rantai produksi aset yang reproducible untuk `n4-s1`: manifest kanji dan kosakata terkurasi, importer berbasis cache lokal EDRDG yang menjaga `provenance` ([ADR-0003](../../../docs/adr/0003-curated-overlay-preserving-jmdict-provenance.md)), fetcher SVG KanjiVG untuk kanji N4 (tahan kondisi offline), serta generator MP3 multi-voice `edge-tts` bertempo N4.

**Blocked by:** 01

**Status:** done

- [x] Tersedia manifest kanji (~25–30 kanji baru terikat `Core Vocabulary` `n4-s1`) dan manifest kosakata (~80–85 `Core Vocabulary` + `Bonus Vocabulary` bertema untuk `n4-s1`), tanpa menumpuk manifest `draft` untuk `n4-s2`–`n4-s7` ke bundle produksi.
- [x] Skrip importer N4 membaca cache lokal `JMdict` dan `KANJIDIC2`, mempertahankan `source`, `sourceId`, `license`, dan `importedAt` pada entri hasil impor, serta tidak menimpa file overlay kurasi manusia.
- [x] Skrip fetch KanjiVG untuk kanji N4 berjalan bersih dengan fallback aman pada UI/ref jika karakter SVG belum tersedia secara offline (tidak memutus build).
- [x] Skrip generator audio `edge-tts` N4 memakai preset suara `NanamiNeural` / `KeitaNeural` dengan tempo N4 (`0%` s.d. `-5%`, jeda `250–400 ms`) dan menyimpan MP3 terstruktur untuk `choukai` dan dialog N4.
- [x] Pipeline dapat dijalankan ulang secara idempoten dan terdokumentasi singkat untuk author unit berikutnya.
