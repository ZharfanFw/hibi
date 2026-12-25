# Blueprint Kurikulum Hibi (JLPT N5 → N4 → N3)

Dokumen ini menjadi acuan tunggal untuk arah kurikulum, progresi belajar dari 0 sampai JLPT N5 (serta roadmap N4 & N3), `Story Cast`, kebijakan `Scaffolding Decay`, dan prinsip orisinalitas Hibi. Untuk definisi istilah baku lihat [GLOSSARY.md](../../GLOSSARY.md), dan untuk keputusan arsitektural berbobot lihat [docs/adr/](../adr/).

---

## 1. Filosofi & Urutan Strategis

1. **JLPT dulu (N5 → N4 → N3)** — JFT-Basic dan SSW dibekukan sementara sampai jalur inti JLPT matang ([ADR-0002](../adr/0002-jlpt-first-curriculum-sequence.md)).
2. **Tier produk tetap jelas sejak awal** — **JLPT N5 & N4 = `free`**, **JLPT N3 = `pro`** (mekanisme upgrade N3 dibahas saat fase N3 dimulai; [ADR-0004](../adr/0004-free-n5-n4-pro-n3-tier-boundary.md)).
3. **Bahasa Indonesia sebagai `Authoring Language`** — penjelasan `id` ditulis kaya, natural, dan kontekstual bagi pembelajar Indonesia (perbandingan struktur ID–JP, jebakan umum penutur ID, catatan budaya). Versi `en` tetap diisi ringkas dan akurat agar tidak memicu warning i18n.
4. **Hierarki `Track → Stage → Unit`** — setiap `Unit` dirancang tuntas dalam **15–30 menit** dengan `Core Vocabulary` ~18–22 kata dan 1 `Review Unit` di akhir setiap `Stage` ([ADR-0001](../adr/0001-track-stage-unit-hierarchy-and-id-migration.md)).
5. **100% Orisinal & Bebas Copy-Paste** — `Reference Source` (seperti *Minna no Nihongo*, *Buku Jariya Bahasa Jepang*, *Jariya SSW*, silabus JLPT standar) hanya dipakai untuk audit cakupan topik dan referensi pedagogis. Seluruh judul `Stage`, prosa, cerita, dialog, contoh kalimat, catatan budaya, `dokkai`, `choukai`, dan soal ditulis ulang dari nol.

### Target Skala Roadmap JLPT

| Track | Vocab | Kanji | Grammar | Exam | Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **JLPT N5** | ~700–800 (sekarang 702) | ~100–110 (sekarang 100) | ~75–85 (sekarang 76) | `exam-jlpt-n5-mini` + `exam-jlpt-n5-full` (34 unit, 38 dokkai, 34 choukai) | `free` |
| **JLPT N4** | +~700–800 (kumulatif ~1.500) | +~200 (kumulatif ~300) | ~100–120 | `exam-jlpt-n4-full` (rencana) | `free` |
| **JLPT N3** | +~1.500–2.000 (kumulatif ~3.000–3.500) | +~350 (kumulatif ~650) | ~130–160 | `exam-jlpt-n3-full` (rencana) | `pro` |

---

## 2. Story Cast Orisinal Hibi

Lima karakter orisinal berikut menjadi benang merah dari N5 (adaptasi awal di Jepang) → N4 (kehidupan harian & kerja/kuliah) → N3 (diskusi, opini & konteks profesional).

| Karakter | Kana | Peran | Register Dominan | Nilai Pedagogis |
| :--- | :--- | :--- | :--- | :--- |
| **Raka Pratama** | ラカ | Mahasiswa/pendatang Indonesia baru tiba di Jepang | `です/ます`, belajar kasual | Sudut pandang utama pembelajar; wajar sesekali bingung/keliru untuk membedah jebakan umum penutur ID. |
| **Siti Rahma** | シティ | Senior Indonesia di Jepang (asal Bandung) | Campuran santai & sopan | Mentor dekat; menjembatani kebiasaan Indonesia vs Jepang dan kapan memakai sopan vs kasual. |
| **Haruka Sato** | さとう はるか | Teman kampus / rekan lokal sebaya | Kasual (`普通形`) & sopan ringan | Latihan dialog sebaya, ajakan, hobi, ekspresi natural anak muda. |
| **Kenji Takahashi** | たかはし けんじ | Tutor / senior kantor yang sabar | Sopan (`です/ます`) → `keigo` (N4/N3) | Latihan ragam sopan, aturan sosial, izin, dan bahasa kerja. |
| **Miki Tanaka** | たなか みき | Pemilik kedai kecil / staf toko lokal | Sopan layanan pelanggan | Konteks belanja, pesan makanan, arah jalan, jadwal, dan jam buka. |

> **Aturan nama:** Jangan menggunakan nama tokoh buku teks populer (*Miller*, *Santos*, *Wang*, *Kimura*, dll.) atau karakter dari `Reference Source` mana pun.

### Lanjutan Arc `Story Cast` pada JLPT N4

Kelima karakter inti tetap menjadi benang merah utama tanpa menambah tokoh permanen baru (peran sampingan satu kali tanpa alur panjang—misalnya petugas klinik, teller bank, atau staf loket stasiun—tetap diperbolehkan bila situasi membutuhkan):

| Karakter | Peran & Perkembangan Arc N4 | Konteks Utama |
| :--- | :--- | :--- |
| **Raka Pratama** | Masuk **kuliah tahun kedua**, mulai **kerja paruh waktu (*baito*)**, dan mengurus **urusan harian nyata** sendiri (jadwal shift, klinik, bank, administrasi kamar). | Transisi dari pelajar baru menjadi penutur mandiri yang harus berganti register antara teman, pelanggan, dan senior kerja. |
| **Siti Rahma** | Senior Indonesia yang membimbing etiket *baito*, alur administrasi Jepang, dan pengambilan keputusan praktis. | Penjembatan perbedaan kebiasaan kerja/kuliah Indonesia–Jepang dan saat tepat memakai ragam sopan vs kasual. |
| **Haruka Sato** | Teman kuliah tahun kedua dan rekan kegiatan kampus/diskusi kelompok. | Dialog kasual (`普通形`) bernuansa lebih kaya: rencana, dugaan, keluhan ringan, dan dinamika tim sebaya. |
| **Kenji Takahashi** | Tutor dan senior kerja yang mendampingi Raka saat berinteraksi lebih formal. | Jembatan bertahap dari `です/ます` menuju ragam hormat (`keigo`: `尊敬語`, `謙譲語`, `丁寧語`) dan instruksi kerja. |
| **Miki Tanaka** | Pemilik kedai/staf layanan lokal tempat interaksi layanan menjadi lebih cepat dan kompleks (termasuk konteks *baito* dan perubahan pesanan). | Latihan tanggap instruksi layanan, sopan santun pelanggan, konfirmasi jadwal, serta transaksi dan keluhan ringan. |

---

## 3. Kebijakan `Scaffolding Decay`

Data tetap menyimpan `reading` (kana) dan `romaji` untuk aksesibilitas dan pencarian, tetapi default tampilan mengikuti tahap belajar:

| Tahap | Romaji Default | Furigana Default | Toggle Manual |
| :--- | :--- | :--- | :--- |
| **JLPT N5 — Stage 0** | **ON** | ON | Tersedia |
| **JLPT N5 — Stage 1–6** | **OFF** | ON | Tersedia |
| **JLPT N4** | **OFF** | Mode `beyond-n5`: sembunyikan furigana bila semua kanji dalam token termasuk set 100 kanji N5; pertahankan untuk kanji baru dan segmen `preserveFurigana: true` (*ateji*/bacaan tidak teratur) | Tersedia (toggle di `UnitOutline` di luar *strict exam mode*; `Reference Bank` mengikuti preferensi global) |
| **JLPT N3** | **OFF** | Hanya kanji baru/sulit | Tersedia |
| **Strict Exam Mode** | OFF | Mengikuti aturan `preserveFurigana` soal/seksi | Terkunci |

---

## 4. Peta Orisinal JLPT N5 (0 → Siap Ujian N5)

Dirancang dari prinsip belajar pertama untuk **penutur Indonesia yang mulai dari nol**—bukan menyalin urutan bab buku referensi:

- Mengamankan **bunyi & aksara** dulu di Stage 0 (dengan opsi *skip* bagi yang sudah bisa kana).
- Memisahkan **kata sifat, perbandingan & cerita lampau (Stage 3)** *sebelum* konjugasi `〜て` **(Stage 4)** agar pembelajar cepat bisa bercerita dan tidak kewalahan saat masuk rintangan terbesar N5 (`〜て`).
- Memberi **Review Unit** khusus partikel jebakan (`に` vs `で` vs `へ` vs `を`), sifat (`い` vs `な`), `ています` (aksi vs status), dan waktu rancu (`前に` vs `てから` vs `後で`).
- Memberi label eksplisit **`Bridge Pattern`** pada pola jembatan N5→N4 di `n5-s5-u04` agar pemula tidak merasa ketinggalan.
- Memisahkan **Stage 6** khusus untuk stamina baca/dengar dan strategi ujian (tanpa tumpukan kosakata baru).

Total: **7 Stages (S0–S6) · 27 Study Units + 7 Review Units = 34 Units** (`100 kanji`, `702 kosakata`, `76 grammar`, `38 dokkai`, `34 choukai`).

### Stage 0 — Baca & Bunyi Dasar (`romaji: ON`)
| ID Kanonik | Fokus & Can-Do | Cakupan Inti |
| :--- | :--- | :--- |
| `n5-s0-u01-sounds-rhythm` | Membedakan mora, vokal panjang, sokuon `っ`, dan menyapa di hari pertama | Pola bunyi, `おばさん/おばあさん`, salam inti |
| `n5-s0-u02-hiragana-core` | Membaca & menulis 46 hiragana dasar tanpa tertukar bentuk mirip | `あ〜ん`, pasangan `ぬ/め`, `わ/れ/ね`, `さ/ち`, `は/ほ` |
| `n5-s0-u03-hiragana-combos` | Membaca bunyi getar, kombinasi `yōon`, dan ejaan partikel khusus | Dakuten, handakuten, `きゃ/しゅ/ちょ`, bacaan `は/へ/を` |
| `n5-s0-u04-katakana-loanwords` | Membaca katakana lengkap dan kata serapan di papan/menu Jepang | Katakana + `コーヒー`, `コンビニ`, `バイト`, tanda `ー` |
| `n5-s0-r01-script-check` | **Review Unit**: uji baca cepat & pasangan kana mirip | *Soft-guided*: dapat dilewati jika sudah baca kana |

### Stage 1 — Kalimat Pertama & Identitas (`romaji: OFF`)
| ID Kanonik | Fokus & Can-Do | Pola & Kanji Awal |
| :--- | :--- | :--- |
| `n5-s1-u01-self-intro` | Memperkenalkan nama, asal, dan peran (Raka, Siti, Kenji) | `〜は〜です / じゃありません / ですか`, `〜も` |
| `n5-s1-u02-pointing-possession` | Menunjuk benda & menyatakan kepemilikan di asrama/kampus | `これ/それ/あれ`, `この/その/あの`, `〜の〜`, `誰/どなた` |
| `n5-s1-u03-numbers-prices` | Menyebut angka besar, harga, dan transaksi sederhana | Angka, `いくらですか`, `〜を ください`, kanji angka (`一〜万`, `円`) |
| `n5-s1-u04-time-calendar` | Menanyakan & menyebutkan jam, hari, tanggal, dan rentang waktu | `何時/何日/何月`, `〜から〜まで`, `〜ぐらい/ごろ`, kanji `日/月/火〜土/時/分` |
| `n5-s1-r01-identity-check` | **Review Unit**: peta `は/の/か/も` dan jebakan bacaan `4時/7時/9時` | Latihan campuran & baca jadwal pendek |

### Stage 2 — Ruang, Keberadaan & Rutinitas
| ID Kanonik | Fokus & Can-Do | Pola Inti |
| :--- | :--- | :--- |
| `n5-s2-u01-places-existence` | Menyebut lokasi tempat dan keberadaan benda vs makhluk hidup | `ここ/そこ/あそこ`, `どこですか`, `〜に〜があります/います`, `上/下/中/前/後ろ` |
| `n5-s2-u02-daily-verbs` | Menceritakan kebiasaan dan aktivitas lampau sehari-hari | `〜を〜ます`, `〜ました/ませんでした`, waktu `に`, `あまり/全然 + negatif` |
| `n5-s2-u03-movement-transit` | Menjelaskan cara berangkat, naik/turun kendaraan, dan durasi | `に/へ 行きます・来ます・帰ります`, `で`, `に乗る/を降りる`, `どのくらい` |
| `n5-s2-u04-together-places` | Menyebut tempat beraktivitas, teman, alat/bahasa, dan daftar benda | Tempat `で`, teman `と`, bahasa/alat `で`, `AやBなど` |
| `n5-s2-r01-routine-particles` | **Review Unit**: matriks jebakan **`に` vs `で` vs `へ` vs `を`** | Latihan partikel kontekstual & memo jadwal |

### Stage 3 — Selera, Sifat & Cerita Singkat
| ID Kanonik | Fokus & Can-Do | Pola Inti |
| :--- | :--- | :--- |
| `n5-s3-u01-i-na-adjectives` | Mendeskripsikan benda, tempat, dan hal yang disukai/dikuasai | `い-adj` & `な-adj` (kini/negatif/modifier), `〜が好き/嫌い/上手`, `い-adj くて / な-adj で` |
| `n5-s3-u02-past-and-reasons` | Menceritakan pengalaman/cuaca kemarin dan menyebutkan alasan | `でした/かった/くなかった`, `雨/雪が降る`, `Alasan から`, `〜になる` (pengenalan) |
| `n5-s3-u03-compare-and-rank` | Membandingkan dua pilihan, menanyakan favorit, dan menghitung benda | `AよりBのほうが`, `Aの中でBが一番`, *counters* inti (`つ/人/本/枚/台/回`) |
| `n5-s3-u04-wants-and-invites` | Menyampaikan keinginan, mengajak teman, dan menyatakan tujuan pergi | `〜が欲しい`, `〜たい`, `〜ませんか`, `〜ましょう`, `V-stem/N に 行きます` |
| `n5-s3-r01-description-check` | **Review Unit**: jebakan `い-adj` vs `な-adj` (`好き/きれい/有名/いい`) & *counters* | Dialog kafe/belanja & bacaan ulasan pendek |

### Stage 4 — Keluarga, Tubuh & Sambungan `〜て`
| ID Kanonik | Fokus & Can-Do | Pola Inti |
| :--- | :--- | :--- |
| `n5-s4-u01-te-form-engine` | Mengubah kata kerja ke bentuk `〜て`, meminta bantuan, dan merangkai aksi | Aturan `〜て` (Grup 1/2/3), `〜てください`, `V1-て、V2-て` |
| `n5-s4-u02-directions-town` | Menanyakan dan memberi petunjuk arah di kota | `〜を まっすぐ行って/曲がって`, penanda jalan & fasilitas kota |
| `n5-s4-u03-ongoing-and-states` | Membedakan aksi sedang berlangsung vs keadaan hasil | `〜ています` (progres vs status), `知っています` vs `分かります` |
| `n5-s4-u04-permission-rules` | Meminta izin, memahami larangan, dan menolak dengan sopan | `〜てもいい`, `〜てはいけない`, `〜ないでください`, `N でもいいですか` |
| `n5-s4-u05-family-health-giving` | Membicarakan keluarga (`uchi/soto`), keluhan fisik, dan memberi/menerima | `Topik は Bagian が adj`, `〜が痛いです`, dasar `あげる/もらう/くれる` |
| `n5-s4-r01-te-form-check` | **Review Unit**: peta konjugasi `〜て`, `ています` aksi vs status, & rambu aturan | Latihan audio instruksi & situasi |

### Stage 5 — Bentuk Biasa, Pendapat & Rangkaian Cerita
| ID Kanonik | Fokus & Can-Do | Pola Inti |
| :--- | :--- | :--- |
| `n5-s5-u01-plain-and-tenses` | Menguasai bentuk biasa (`kamus`, `〜た`, `〜ない`) untuk obrolan akrab | Konversi `です/ます` ↔ bentuk biasa; dialog kasual Haruka vs sopan Kenji |
| `n5-s5-u02-before-after-when` | Mengurutkan peristiwa dan menjelaskan dua aktivitas bersamaan | `〜前に`, `〜後で`, `〜てから`, `〜とき`, `〜ながら` (`Bridge Pattern`) |
| `n5-s5-u03-opinions-quotes` | Menyatakan pendapat, kutipan, alasan kontekstual, & contoh aktivitas | `〜と思う`, `〜と言う`, `〜んです`, dasar `〜たり〜たりする` & `〜たことがある` |
| `n5-s5-u04-ability-advice-plans` | Kemampuan, kewajiban ringan, saran, dan rencana (`Bridge Pattern` N5→N4) | `〜ことができます`, `〜なければならない`, `〜なくてもいい`, `〜ほうがいい`, `〜つもりです`, `〜てみる` |
| `n5-s5-r01-plain-bridge-check` | **Review Unit**: peta sopan ↔ biasa, urutan waktu rancu, & pola jembatan | Latihan cerita bersambung & dialog dua register |

### Stage 6 — Siap Ujian JLPT N5
| ID Kanonik | Fokus & Can-Do | Aktivitas |
| :--- | :--- | :--- |
| `n5-s6-u01-reading-listening-skills` | Membaca memo/jadwal/pengumuman & menangkap kata kunci audio | Strategi `dokkai` (cari fakta vs jebakan) & `choukai` (waktu, angka, perubahan rencana) |
| `n5-s6-u02-grammar-star-strategy` | Menyusun kalimat bintang `starOrder` dan mengatur waktu ujian | Latihan `starOrder`, jebakan partikel N5, & pengantar `exam-jlpt-n5-mini` |
| `n5-s6-r01-n5-capstone` | **Review Unit (Capstone)**: peta besar seluruh N5 & checklist kesiapan | Transisi langsung ke `exam-jlpt-n5-mini` → `exam-jlpt-n5-full` |

> **Status audit grammar N5:** Pola-pola inti N5 klasik (`〜たり〜たりする`, `〜たことがある`, `〜てみる`, `〜あげる/もらう/くれる`, `〜ましょうか`, `〜けど`, serta ringkasan *counters* inti) telah dimatangkan sehingga JLPT N5 kini mencakup **76 pola grammar** dalam **34 `Unit`**.

---

## 5. Peta Orisinal JLPT N4 (7 `Stage`: `n4-s1`–`n4-s7`)

Dirancang dari prinsip belajar pertama untuk penutur Indonesia yang sudah menuntaskan (atau meninjau ulang) JLPT N5—**tanpa mengulang penuh `Unit` N5** dan **tanpa mengimpor kosakata N4 massal berstatus `draft`** ke bundle produksi ([ADR-0006](../adr/0006-n4-vertical-slice-multitrack-and-beyond-n5.md)):

- **Multi-`Track` & urutan lokal:** Jalur `/${locale}/n4` berjalan paralel dengan `/${locale}/n5`. `unit.order` pada `Track` `jlpt-n4` dimulai kembali dari **`1`** (`N4 · Stage 1 · Unit 1`, bukan "Unit 35") dan seluruh konten N4 bertanda **`tier: "free"`** ([ADR-0004](../adr/0004-free-n5-n4-pro-n3-tier-boundary.md)).
- **Prasyarat & `Bridge Pattern` N5:** Setiap `Stage` menautkan pola jembatan dan fondasi N5 sebagai referensi cepat/ekstensi alih-alih mengajarkannya ulang dari nol.
- **`Scaffolding Decay` aktif:** Seluruh `Stage` N4 memakai `defaultRomaji: false` dan `defaultFuriganaMode: "beyond-n5"` dengan override `preserveFurigana: true` untuk bacaan tidak teratur/*ateji*.
- **Rilis *vertical slice* ketat:** `n4-s1` adalah *slice* aktif pertama yang dirilis tuntas (`reviewed` + audio MP3 + `Mini-Check`). `n4-s2` s.d. `n4-s7` masih berupa blueprint dan belum masuk `CONTENT_BUNDLE`.

### Ringkasan 7 `Stage` JLPT N4

| Stage | Judul | Fokus Utama | Prasyarat / Tautan N5 (Tanpa Mengulang Unit) | Status |
| :--- | :--- | :--- | :--- | :--- |
| **`n4-s1`** | Kemampuan, Persiapan & Perubahan | `可能形`, `他動詞/自動詞` + `〜てある`, `〜ておく`, `〜ようにする/〜ようになる/〜なくなる`, `意向形`, `〜ようと思う/〜予定だ/〜ことにする/〜ことになる` | `n5-s5-u04-ability-advice-plans` (`Bridge Pattern`: `grammar-n5-koto-ga-dekiru`, `grammar-n5-tsumori`); `n5-s4-u03-ongoing-and-states` (`grammar-n5-te-imasu-state`); `n5-s3-u03-compare-and-rank` (`grammar-n5-naru-change`) | *Vertical slice* aktif (`order: 1–5`) |
| **`n4-s2`** | Alasan, Kondisi & Rangkaian | `〜ので`, `〜のに`, `〜し`, `〜たら`, `〜ば`, `〜なら`, `〜と` + `Review Unit` | `n5-s3-u02-past-and-reasons` (`grammar-n5-kara-reason`); `n5-s5-u01-plain-and-tenses` (`grammar-n5-kedo-contrast`); `n5-s5-u02-before-after-when` (`grammar-n5-toki`, `grammar-n5-te-kara`, `Bridge Pattern`: `grammar-n5-nagara`) | Blueprint |
| **`n4-s3`** | Dugaan, Kabar & Pengandaian | `〜そう` (tampakan vs kabar), `〜よう/みたい`, `〜らしい`, `〜はず`, `〜かもしれない` + `Review Unit` | `n5-s5-u03-opinions-quotes` (`grammar-n5-to-omoimasu`, `grammar-n5-to-iimasu`, `grammar-n5-n-desu`) | Blueprint |
| **`n4-s4`** | Perspektif & Dinamika Sosial | `〜てあげる/〜てもらう/〜てくれる`, pasif (`受け身`), kausatif (`使役`), kausatif-pasif (`使役受け身`) + `Review Unit` | `n5-s4-u05-family-health-giving` (`grammar-n5-ageru-morau-kureru`); `n5-s4-u01-te-form-engine` (`grammar-n5-te-form-sequence`) | Blueprint |
| **`n4-s5`** | Ragam Hormat & Konteks Kerja/Kampus | `尊敬語`, `謙譲語`, `丁寧語`, izin & permintaan sangat sopan (*baito*/kampus) + `Review Unit` | `n5-s4-u04-permission-rules` (`grammar-n5-te-mo-ii`, `grammar-n5-nai-de-kudasai`); `n5-s5-u01-plain-and-tenses` (register sopan ↔ kasual); `n5-s5-u04-ability-advice-plans` (`Bridge Pattern`: `grammar-n5-nakereba-narimasen`, `grammar-n5-nakute-mo-ii`) | Blueprint |
| **`n4-s6`** | Nuansa Kompleks & Klausa Lanjutan | `〜てしまう`, `〜すぎる`, `〜やすい/〜にくい`, `〜ばかり`, `〜まま`, `〜かどうか`, pertanyaan tersisip + `Review Unit` | `n5-s3-u03-compare-and-rank` (`grammar-n5-sugiru-too`); `n5-s5-u04-ability-advice-plans` (`Bridge Pattern`: `grammar-n5-te-miru`, `grammar-n5-hou-ga-ii`); `n5-s5-u03-opinions-quotes` (`grammar-n5-tari-tari-suru`, `grammar-n5-ta-koto-ga-aru`) | Blueprint |
| **`n4-s7`** | Siap Ujian JLPT N4 | Stamina `dokkai` panjang, `choukai` tempo N4, `starOrder`, manajemen waktu & Capstone menuju rencana `exam-jlpt-n4-full` | `n5-s6-u01-reading-listening-skills`; `n5-s6-u02-grammar-star-strategy`; `n5-s6-r01-n5-capstone` | Blueprint |

### Detail `Stage 1` (`n4-s1` — *Kemampuan, Persiapan & Perubahan*, `defaultRomaji: false`, `defaultFuriganaMode: "beyond-n5"`)

| ID Kanonik | Order | Fokus & Can-Do | Cakupan Inti & Tautan N5 |
| :--- | :--- | :--- | :--- |
| `n4-s1-u01-potential-form` | 1 | Menyatakan kemampuan secara natural dalam ragam sopan & kasual | `可能形` (`〜られる/〜える`), `見える` vs `聞こえる`, partikel `が` vs `を`; memperluas `Bridge Pattern` N5 `〜ことができます` (`n5-s5-u04-ability-advice-plans`) |
| `n4-s1-u02-transitive-intransitive` | 2 | Membedakan tindakan disengaja vs kondisi hasil pada ruang & *baito* | Pasangan `他動詞/自動詞` inti (`開ける/開く`, `閉める/閉まる`, `つける/つく`, `消す/消える`), `〜てある` vs `〜ている` hasil (`n5-s4-u03-ongoing-and-states`) |
| `n4-s1-u03-prep-and-habits` | 3 | Menjelaskan persiapan lebih awal, upaya kebiasaan, dan perubahan | `〜ておく`, `〜ようにする`, `〜ようになる`, `〜なくなる`; memperluas pengenalan `〜になる` (`n5-s3-u03-compare-and-rank`) |
| `n4-s1-u04-plans-volitional` | 4 | Menyampaikan niat, jadwal pasti, keputusan pribadi, dan keputusan eksternal | `意向形`, `〜ようと思う`, `〜予定だ`, `〜ことにする` vs `〜ことになる`; memperluas `Bridge Pattern` N5 `〜つもりです` (`n5-s5-u04-ability-advice-plans`) |
| `n4-s1-r01-s1-checkpoint` | 5 | **Review Unit**: sintesis kemampuan, transitif/intransitif, persiapan & niat | Peta pola `可能形` vs `意向形`, matriks `他動詞/自動詞`, kontras `〜てある/〜ておく/〜ている` & `〜ようにする/〜ことにする`, serta `10–12` soal campuran (`starOrder` + `choukai`) |

### Rencana Detail Blueprint `n4-s2`–`n4-s7` (Belum Di-author)

- **`n4-s2` — Alasan, Kondisi & Rangkaian:** 4–5 *study unit* + 1 `Review Unit` yang membedakan nuansa alasan (`〜ので` objektif/halus vs `から`, `〜のに` kontras kecewa vs `けど`, `〜し` daftar alasan) serta empat penanda kondisi (`〜たら`, `〜ば`, `〜なら`, `〜と`). Merujuk `n5-s3-u02-past-and-reasons`, `n5-s5-u01-plain-and-tenses`, dan `n5-s5-u02-before-after-when` (`Bridge Pattern` `〜ながら`).
- **`n4-s3` — Dugaan, Kabar & Pengandaian:** Membedah tingkat keyakinan dan sumber informasi (`〜そう` tampakan visual vs kabar/berita, `〜よう/みたい` kemiripan/kesimpulan, `〜らしい` rumor berdasar, `〜はず` ekspektasi logis, `〜かもしれない` kemungkinan) + 1 `Review Unit` perbandingan bukti vs intuisi. Merujuk `n5-s5-u03-opinions-quotes` (`〜と思う`, `〜と言う`, `〜んです`).
- **`n4-s4` — Perspektif & Dinamika Sosial:** Memperluas `〜あげる/もらう/くれる` dasar menjadi pertukaran jasa (`〜てあげる/〜てもらう/〜てくれる`), lalu masuk ke suara kalimat: pasif (`受け身` langsung & tidak langsung/terdampak), kausatif (`使役` menyuruh vs membiarkan), dan kausatif-pasif (`使役受け身`) + 1 `Review Unit` peta sudut pandang pelaku vs penerima. Merujuk `n5-s4-u05-family-health-giving` dan `n5-s4-u01-te-form-engine`.
- **`n4-s5` — Ragam Hormat & Konteks Kerja/Kampus:** Membiasakan Raka di *baito* dan komunikasi formal dengan Kenji/Miki: dasar `尊敬語`, `謙譲語`, `丁寧語`, bentuk hormat/rendah kata kerja frekuensi tinggi, serta permintaan/izin sopan (`〜ていただけませんか`, `〜させていただく`, dll.) + 1 `Review Unit` matriks ragam kasual ↔ `です/ます` ↔ `keigo`. Merujuk `n5-s4-u04-permission-rules`, `n5-s5-u01-plain-and-tenses`, dan `n5-s5-u04-ability-advice-plans`.
- **`n4-s6` — Nuansa Kompleks & Klausa Lanjutan:** Merangkum ekspresi bernuansa penutur alami (`〜てしまう`, `〜すぎる`, `〜やすい/〜にくい`, `〜ばかり`, `〜まま`) dan klausa tersisip (`〜かどうか`, kata tanya dalam kalimat) + 1 `Review Unit` nuansa penyesalan, kebiasaan berulang, dan klausa bertingkat. Merujuk `n5-s3-u03-compare-and-rank`, `n5-s5-u04-ability-advice-plans` (`〜てみる`, `〜ほうがいい`), dan `n5-s5-u03-opinions-quotes`.
- **`n4-s7` — Siap Ujian JLPT N4:** Latihan stamina tanpa menumpuk kosakata baru—`dokkai` pengumuman/email kerja/esai pendek, `choukai` tempo penuh N4, taktik `starOrder` & pembagian waktu, dan *Capstone* `Review Unit` yang menjadi jembatan ke rencana `exam-jlpt-n4-full` (di luar cakupan *slice* `n4-s1`). Merujuk `n5-s6-u01-reading-listening-skills`, `n5-s6-u02-grammar-star-strategy`, dan `n5-s6-r01-n5-capstone`.

---

## 6. Kebijakan Kosakata (`Core` vs `Bonus`)

- **JLPT N5:** Total **702 kosakata** telah dipetakan ke 34 `Unit` (27 *study unit* + 7 `Review Unit`) dengan standar **0 `translationStatus.id = "draft"`** dan **0 contoh template `"Ini adalah ..."`** ([ADR-0003](../adr/0003-curated-overlay-preserving-jmdict-provenance.md)).
- **JLPT N4:** Tidak memakai impor massal `draft`. Setiap *study unit* menargetkan **18–22 `Core Vocabulary`** ditambah `Bonus Vocabulary` bertema yang **100% `reviewed`** sejak hari pertama (sekitar ~80–85 `Core Vocabulary` + `Bonus Vocabulary` pada `n4-s1`). Validator menolak `unmapped_n4_item` dan tabrakan slug lintas level (`duplicate_slug`) pada URL datar `Reference Bank`.
