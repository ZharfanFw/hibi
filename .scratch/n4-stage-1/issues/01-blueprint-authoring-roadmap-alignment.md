# 01: Blueprint 7-Stage N4, Panduan Authoring & Penyelarasan Tier Roadmap

**What to build:** Melengkapi peta jalan JLPT N4 tujuh `Stage` (`n4-s1`–`n4-s7`) yang orisinal dan merujuk `Bridge Pattern` N5, memperbarui panduan authoring untuk standar audio N4 serta bacaan khusus `beyond-n5`, dan menyelaraskan metadata roadmap N5/N3 agar sesuai realitas konten dan [ADR-0004](../../../docs/adr/0004-free-n5-n4-pro-n3-tier-boundary.md).

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Blueprint kurikulum memuat peta 7 `Stage` JLPT N4 (`n4-s1` Kemampuan/Persiapan/Perubahan s.d. `n4-s7` Siap Ujian JLPT N4) beserta tautan prasyarat ke `Bridge Pattern` N5 tanpa mengulang penuh unit N5.
- [x] Blueprint mendokumentasikan lanjutan arc `Story Cast` (lima karakter inti menuju *baito*, kuliah tahun kedua, dan urusan harian).
- [x] Panduan authoring memuat standar tempo audio `edge-tts` N4 (`0%` s.d. `-5%`, jeda antar-pembicara `250–400 ms`) serta aturan penggunaan override furigana untuk bacaan tidak teratur/*ateji* di mode `beyond-n5`.
- [x] Metadata roadmap aplikasi menampilkan jumlah aktual JLPT N5 (`34 unit`, `76 grammar`, `38 dokkai`, `34 choukai`) dan menandai JLPT N3 sebagai `tier: "pro"` sesuai ADR-0004.
- [x] Tidak ada perubahan yang merusak `validate:content`, `typecheck`, atau test existing (`validate:content`, `seo.test.ts`, dan `landing.test.ts` lulus; error di `typecheck`/`vitest` berasal dari file/test paralel milik tiket 02/03, nol error di file tiket 01).

> **Note:** Entri `n4` di `src/config/app.ts` sengaja belum diubah agar koordinator tiket 04 yang mengubah status/href-nya ke `/n4` setelah `n4-s1` dan rute N4 siap.
