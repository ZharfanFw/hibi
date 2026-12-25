# Panduan Authoring Konten Hibi

SOP ini mengatur standar kualitas penulisan setiap komponen materi dan soal agar 100% orisinal, konsisten dengan `Story Cast`, ramah pembelajar Indonesia, dan lolos validasi ketat tanpa warning `draft`/template.

---

## 1. Aturan Orisinalitas & Anti-Plagiarisme

- `Reference Source` hanya dipakai untuk mengecek apakah suatu konsep/pola sudah tercakup.
- **Dilarang** menyalin kalimat contoh, paragraf cerita, catatan budaya, nama karakter, atau butir soal dari PDF/buku referensi mana pun.
- Setiap dialog, `story opener`, `dokkai`, `choukai`, dan soal harus ditulis orisinal menggunakan `Story Cast` Hibi (`Raka`, `Siti`, `Haruka`, `Kenji`, `Miki`) atau konteks kehidupan nyata Indonesia–Jepang (asrama, kampus, konbini, stasiun, kedai, kirim pesan ke keluarga di Indonesia).

---

## 2. Anatomi Standar 1 `Unit`

Setiap *study unit* berdurasi **15–30 menit** dan mengikuti urutan ini (elemen boleh diringankan secara proporsional di Stage 0 & Stage 6):

1. **Can-Do Goal** (`1` kalimat konkret di `summary`/`canDo`) — format: *"Setelah unit ini, kamu bisa ..."*, bukan daftar topik pasif.
2. **Story Opener** (`2–4` kalimat narasi singkat) — membuka situasi nyata yang dialami `Story Cast` (bisa `id` + cuplikan frasa Jepang yang akan dipelajari).
3. **Kosakata (`Core` + `Bonus`)** — `coreVocabIds`: **18–22 kata inti**; `bonusVocabIds`: pengayaan tema (opsional, tetap terkurasi `reviewed`).
4. **Kanji & Stroke Order** — hanya kanji yang muncul di `Core Vocabulary`/tema unit (tidak menumpuk kanji acak).
5. **Grammar** — umumnya `2–4` pola yang saling berkaitan (maksimal `5` untuk unit padat seperti konjugasi/jembatan).
6. **Dialog Kontekstual** — minimal 1 dialog ragam sopan (`です/ます`, `4–8` giliran). Mulai Stage 5, tambahkan versi **kasual (`普通形`)** untuk perbandingan register (Siti/Haruka vs Kenji/Miki).
7. **Dokkai Mini** — teks orisinal pendek sesuai Stage (memo, chat, jadwal, papan pengumuman, cerita 4–8 kalimat) + `1–3` pertanyaan pemahaman.
8. **Choukai Mini** — audio `edge-tts` multi-voice (`scripts/generate-listening-audio.py`) + transkrip terpisah + pertanyaan tangkap informasi kunci.
9. **Catatan Budaya / Jebakan Umum Penutur ID** — singkat, tajam, langsung membandingkan kebiasaan/struktur Indonesia vs Jepang.
10. **Mini-Check** — `8–10` soal kontekstual (dukung mode cepat `5` soal pertama).

### Anatomi `Review Unit` (Penutup Stage)
- Tidak memperkenalkan pola inti baru.
- Berisi: (a) **Peta pola / tabel ringkas** Stage tersebut, (b) **Pasangan rancu** (mis. `に` vs `で`, `好き` bukan `い-adj`, `前に` vs `てから`), dan (c) **`10–12` soal campuran** (termasuk `starOrder` dan `choukai`).

---

## 3. Standar Kurasi Kosakata (Overlay JMdict)

- **Dilarang keras:** contoh template seperti `"一です。" / "Ini adalah satu."` atau `"Ini adalah ..."`.
- **Jangan edit manual file auto-generated `*-imported.ts`** (misalnya `src/data/vocab-n5-imported.ts` atau file impor N4 per `Stage`). Semua kurasi masuk melalui file overlay terpisah (misalnya `src/data/vocab-n5-curated.ts` atau overlay N4 khusus) yang tetap mempertahankan `provenance` asli JMdict/KANJIDIC2 (`source`, `sourceId`, `license`, `importedAt`) sesuai [ADR-0003](../adr/0003-curated-overlay-preserving-jmdict-provenance.md).
- Khusus **JLPT N4**: dilarang memasukkan impor massal berstatus `draft` ke `CONTENT_BUNDLE`. Setiap item yang masuk harus terpetakan ke `Unit` (zero `unmapped_n4_item`), berstatus `reviewed`, memiliki slug unik lintas level di `Reference Bank` (tambahkan pembeda makna atau sufiks `-n4` hanya bila bertabrakan dengan slug N5), dan menjaga kelengkapan `en` parity ([ADR-0006](../adr/0006-n4-vertical-slice-multitrack-and-beyond-n5.md)).
- Setiap entri `reviewed` wajib memenuhi:
  1. `meaning.id`: natural, singkat, hapus sinonim Inggris yang bocor atau arti jarang dipakai di N5 (kecuali penting).
  2. `meaning.en`: ringkas & akurat.
  3. `examples`: minimal 1 kalimat **alami dan kontekstual** (`TokenSegment[]` dengan `reading` untuk setiap kanji dan `romaji` akurat), bukan sekadar `Xです。`.
  4. `translationStatus: { id: "reviewed", en: "reviewed" }`.

---

## 4. Standar Entri `Grammar`

Setiap `GrammarEntry` yang matang wajib memuat:
1. **`pattern`**: notasi ringkas konsisten (mis. `V-stem + ながら`, `V-て + もいいです`).
2. **`formation`** *(field baru)*: rumus pembentukan terstruktur per kelas kata (Grup 1/2/3, `い-adj`, `な-adj`, `N`) bila berlaku.
3. **`explanation.id`**: fokus pada *kapan* dan *kenapa* dipakai, dengan padanan Indonesia yang jujur (sebutkan jika tidak punya padanan satu-kata).
4. **`commonMistakes.id`** *(field baru)*: minimal 1 jebakan khas pembelajar Indonesia (contoh salah bertanda `×` → bentuk benar `○`).
5. **`examples`**: minimal **2–3 contoh kalimat orisinal** (sebaiknya campuran situasi harian & `Story Cast`; sertakan ragam kasual mulai Stage 5).
6. **`confusedWithIds` / `relatedIds`** *(opsional, wajib untuk pola rancu)*: tautan ke pola pembanding (mis. `te-kara` ↔ `mae-ni` ↔ `ato-de`).
7. **`isBridge`** *(boolean opsional)*: `true` untuk `Bridge Pattern` N5→N4.

---

## 5. Standar Audio (`Choukai`, Dialog & `exam-jlpt-n5-mini`)

- Gunakan pipeline multi-voice `edge-tts` + `ffmpeg` (existing `scripts/generate-listening-audio.py` untuk N5, dan pipeline yang sama untuk N4):
  - `narrator` / `female1` (Siti/Haruka/Miki): `ja-JP-NanamiNeural` dengan variasi rate/pitch sesuai karakter.
  - `male1` (Raka/Kenji): `ja-JP-KeitaNeural` dengan variasi rate/pitch.
- Simpan file MP3 per folder terstruktur di bawah `public/audio/`:
  - N5: `public/audio/choukai-n5/`, `public/audio/dialogues-n5/`, `public/audio/jlpt-n5-mini/`.
  - N4: `public/audio/choukai-n4/`, `public/audio/dialogues-n4/` (serta `public/audio/jlpt-n4-full/` saat simulasi N4 dibuat pada `n4-s7`).
- `ttsScript` tetap diisi sebagai metadata fallback & referensi script, tetapi setiap item `choukai`, dialog unit, dan soal listening ujian **wajib punya `audio.url`** yang file MP3-nya benar-benar ada di disk saat promosi ke status matang.
- **Standar tempo & jeda antar-pembicara:**

| Level | Rate `edge-tts` | Jeda Antar-Pembicara | Catatan Artikulasi |
| :--- | :--- | :--- | :--- |
| **JLPT N5** | **`-5%` s.d. `-10%`** | **`350–500 ms`** | Tenang dan artikulasi sangat jelas untuk pembelajar dasar. |
| **JLPT N4** | **`0%` s.d. `-5%`** | **`250–400 ms`** | Sedikit lebih cepat dan natural sebagai jembatan menuju kecepatan `choukai` JLPT N4 sebenarnya, tetap menjaga kejelasan pergantian pembicara. |

---

## 6. Aturan Furigana `beyond-n5` & Override `preserveFurigana`

Seluruh `Stage` pada **JLPT N4** memakai `defaultRomaji: false` dan `defaultFuriganaMode: "beyond-n5"`:

1. **Token seluruhnya kanji N5:** jika setiap kanji pada `segment.surface` termasuk set 100 kanji `JLPT N5`, furigana (`<rt>`) **disembunyikan secara default** agar pembelajar aktif melatih bacaan kanji yang sudah dikenal.
2. **Token dengan kanji baru/di luar N5:** jika terdapat minimal satu kanji di luar set 100 kanji `JLPT N5`, furigana **tetap ditampilkan otomatis**.
3. **Override wajib `preserveFurigana: true` pada `TokenSegment`:** pasang `preserveFurigana: true` untuk kata majemuk *ateji* atau bacaan tidak teratur/khusus agar furigana tidak ikut tersembunyi di mode `beyond-n5`:
   - **Wajib untuk *ateji*/bacaan khusus dari kanji N5 murni**, misalnya: **`今日`** (`きょう`), **`大人`** (`おとな`), **`一人`** (`ひとり`), **`二人`** (`ふたり`) (serta bacaan khusus lain seperti `今年`/`今朝`/`上手`/`下手` bila seluruh kanjinya ada di set N5).
   - **Disarankan juga untuk *ateji*/bacaan khusus seperti `明日` (`あした`) dan `昨日` (`きのう`)**: meski kanji `明` dan `昨` saat ini berada di luar set 100 kanji N5 (sehingga furigananya tetap tampil otomatis), menandai `preserveFurigana: true` menjaga bacaan non-standarnya tetap aman ketika set kanji yang dikenal meluas pada `Stage`/level berikutnya.
4. **Kontrol manual & `Reference Bank`:** di luar *strict exam mode*, pembelajar tetap mendapat toggle manual pada `UnitOutline` untuk menampilkan semua furigana atau kembali ke default `beyond-n5`. Di halaman `Reference Bank` (di luar alur `Unit`), preferensi global tetap menjadi acuan ([ADR-0005](../adr/0005-desktop-sidebar-shell-and-phased-unit-flow.md)).

---

## 7. Standar Soal (`Mini-Check`, `Dokkai`, `Choukai`)

### Wajib
- **Berbasis konteks nyata:** rumpang kalimat, respons dialog, baca jadwal/memo/chat, dengar instruksi pendek, atau susun bintang (`starOrder`).
- **Distractor plausibel:** 3 pengecoh harus salah karena alasan linguistik nyata (partikel tertukar, salah bentuk lampau/negatif, kanji mirip bentuk/bacaan, waktu/harga salah tangkap di audio).
- **Pembahasan `explanation.id`:** jelaskan **mengapa jawaban benar tepat** *dan* **secara singkat mengapa pengecoh utama salah** (terutama yang paling sering mengecoh penutur ID).
- **Campuran tipe dalam 1 `Mini-Check` (8–10 soal):** minimal ada soal kosakata/kanji kontekstual, partikel/grammar, 1 `starOrder` (mulai Stage 1), dan 1–2 soal `dokkai`/`choukai` (mulai Stage 1/2).

### Dilarang
- Soal definisi teori meta berbahasa Indonesia seperti: *"Pola 〜は〜です digunakan untuk..."*.
- Distractor konyol/tidak nyambung (mis. menaruh `水` dan `学生` sebagai pengecoh untuk ucapan terima kasih `ありがとう`).
- Dua opsi sama-sama benar secara natural tanpa konteks pembeda.

### Contoh Transformasi (Buruk → Standar Hibi)
- **× Lama:** *"Pola 〜は〜です digunakan untuk..."*
- **○ Standar Hibi:**
  - *Prompt:* Lengkapi perkenalan Raka: 「ラカ（　）インドネシアから 来ました。どうぞ よろしく おねがいします。」— pilih partikel untuk topik kalimat. *(Opsi: `a. は`, `b. を`, `c. に`, `d. で`)*
  - *Explanation (`id`):* `は` menandai topik (Raka). `を` menandai objek langsung, `に` arah/waktu/titik lokasi, dan `で` tempat aktivitas/alat sehingga tidak tepat di depan klausa identitas/asal.

---

## 8. Checklist QA Sebelum Commit per Stage

- [ ] Semua teks orisinal (nol copy-paste dari `Reference Source`).
- [ ] `translationStatus.id === "reviewed"` pada 100% kosakata (`core` + `bonus`) di Stage tersebut.
- [ ] Tidak ada `"Ini adalah"` / kalimat template generik.
- [ ] `meaning.en` dan `explanation.en` terisi ringkas & akurat.
- [ ] `reading` terisi untuk setiap token ber-kanji; `romaji` akurat (walaupun default UI `OFF` sejak Stage 1).
- [ ] Pada `Stage` `beyond-n5` (N4), segmen bacaan tidak teratur/*ateji* (mis. `今日`, `明日`, `昨日`, `大人`, `一人`, `二人`) memakai `preserveFurigana: true`.
- [ ] `Grammar` memiliki `formation`, `commonMistakes`, dan ≥2 contoh.
- [ ] File MP3 `choukai`/dialog ter-generate sesuai tempo level (N5: `-5%` s.d. `-10%`, `350–500 ms`; N4: `0%` s.d. `-5%`, `250–400 ms`) dan `audio.url` valid di disk.
- [ ] `Mini-Check` berisi 8–10 soal kontekstual + pembahasan pengecoh (nol soal teori meta).
- [ ] `tier: "free"` untuk seluruh item JLPT N5 & N4 (`tier: "pro"` disiapkan untuk JLPT N3 sesuai ADR-0004).
- [ ] `npm run validate:content`, `npm run typecheck`, dan `npm test` lulus bersih.

---

## 9. Pipeline Aset JLPT N4 (`n4-s1`)

Seluruh skrip `n4-s1` bersifat idempoten dan tidak menyentuh file overlay kurasi manusia maupun `src/data/bundle.ts`:

```bash
# 1. Unduh SVG KanjiVG untuk manifest kanji N4 (melewati SVG lama, aman bila offline)
node scripts/fetch-kanjivg-n4.mjs
# Laporan: scripts/data/n4-s1-kanjivg-report.json
# Ref tergenerate: src/data/stroke-order-refs-n4-s1.ts

# 2. Impor KANJIDIC2 & JMdict dari cache lokal .cache/edrdg/ (nol jaringan)
node scripts/import-n4-data.mjs
# Laporan: scripts/data/n4-s1-import-report.json
# Base module (draft, belum aktif di bundle):
#   - src/data/kanji-n4-s1-imported.ts
#   - src/data/vocab-n4-s1-imported.ts

# 3. Generate audio choukai & dialog tempo N4 (-3% default, batas 0% s.d. -5%, jeda 250–400 ms)
python3 scripts/generate-audio.py --preset n4 --manifest scripts/data/n4-s1-audio-manifest-u01.json --dry-run
~/.venvs/tts/bin/python3 scripts/generate-audio.py --preset n4 --manifest scripts/data/n4-s1-audio-manifest-u01.json
# Filter satu unit atau regenerasi paksa:
~/.venvs/tts/bin/python3 scripts/generate-audio.py --preset n4 --manifest scripts/data/n4-s1-audio-manifest-u01.json --unit u01 --force
# Shim kompatibilitas N4 Stage 1 tetap tersedia (meneruskan ke scripts/generate-audio.py --preset n4):
python3 scripts/generate-n4-s1-audio.py --manifest scripts/data/n4-s1-audio-manifest-u01.json --dry-run
```

- Output audio tersimpan di `public/audio/choukai-n4/` dan `public/audio/dialogues-n4/`; file MP3 yang sudah ada dilewati otomatis kecuali `--force` diberikan.
- Untuk unit baru di `n4-s1`, pastikan setiap kanji dalam `scripts/data/n4-s1-kanji-manifest.json` muncul pada minimal satu `Core Vocabulary` dan tidak bertabrakan dengan karakter/slug N5 (`import-n4-data.mjs` gagal cepat bila ada tabrakan).
- Kurasi `id`/`en` dan contoh kalimat orisinal `Story Cast` wajib ditulis di file overlay terpisah (`src/data/vocab-n4-s1-overlay-*.ts`, `src/data/kanji-n4-s1-overlay.ts`), bukan mengedit file `*-imported.ts`.
