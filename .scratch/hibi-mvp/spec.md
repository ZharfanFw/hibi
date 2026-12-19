Status: ready-for-agent

# Hibi (`日々`) — Spesifikasi MVP

## Problem Statement

Pembelajar bahasa Jepang asal Indonesia (termasuk pelajar mandiri dan calon peserta ujian kerja **JFT-Basic** serta **SSW / *Tokutei Ginou***) kesulitan mendapatkan satu tempat belajar yang tenang, terstruktur, berbahasa pengantar Indonesia sekaligus Inggris, dan bebas dari gangguan iklan atau *gimmick*. Materi biasanya tersebar di banyak platform: situs kamus terpisah dari *stroke order*, *flashcard* terpisah dari tata bahasa, dan simulasi ujian JLPT, JFT-Basic, serta SSW jarang memakai aturan yang konsisten atau tersedia dalam konteks pembelajar Indonesia.

Selain itu, membangun seluruh konten N5–N3 dan aset audio sekaligus membutuhkan waktu sangat lama dan rawan mandek sebelum website pernah dipakai belajar. Dibutuhkan arsitektur MVP yang ringan, cepat dirilis untuk potongan fondasi N5 yang benar-benar bisa langsung dipakai setiap hari, akurat secara data, rapi secara lisensi, dan siap berkembang bertahap ke N4, N3, audio statis, akun *cloud*, hingga monetisasi di masa depan tanpa perlu membongkar ulang sistem.

## Solution

**Hibi** (`日々` — *hari demi hari*) adalah aplikasi web belajar bahasa Jepang berbasis konten terstruktur yang *mobile-first*, cepat, mendukung tema terang & gelap, serta bilingual (**Bahasa Indonesia** dan **Bahasa Inggris**).

Pada rilis MVP, pengguna dapat:
- Mempelajari **Hiragana & Katakana lengkap** (dasar, *dakuten/handakuten*, *yoon*) beserta animasi **stroke order** langkah demi langkah berbasis KanjiVG.
- Mempelajari **paket fondasi N5** (kanji, kosakata, *bunpou*, *dokkai* pendek) dengan toggle *furigana* & *romaji*, *cross-linking* dari kalimat contoh ke detail karakter & *stroke order*, tabel konjugasi otomatis, serta pencarian global.
- Menjaga hafalan setiap hari lewat pelacakan status belajar, *flashcard* ***spaced repetition*** (**SM-2**), dan bank **Soal yang Pernah Salah**, dengan seluruh progres tersimpan lokal di browser serta dapat di-*backup*/*restore* via file JSON.
- Menguji kesiapan dengan **1 simulasi mini** masing-masing untuk **JLPT N5**, **JFT-Basic**, dan **SSW Pengolahan Makanan (*Food Processing*)** dalam 2 mode (**Mode Latihan** dan **Mode Ujian**) — lengkap dengan penanganan anggun (*graceful fallback*) untuk soal *listening* selama aset audio statis belum tersedia.
- Melihat cakupan materi secara jujur (jumlah item nyata serta penanda *"Segera Hadir"* untuk N4, N3, dan sektor SSW lainnya) serta halaman **Sumber & Lisensi** yang memisahkan data terbuka dari konten orisinal.

## User Stories

### Bahasa, Navigasi & Tampilan
1. Sebagai pengunjung berbahasa Indonesia, saya ingin membuka Hibi lewat rute `/id` dengan seluruh antarmuka, penjelasan materi, dan pembahasan soal dalam Bahasa Indonesia, agar saya mudah memahami konsep bahasa Jepang.
2. Sebagai pengunjung berbahasa Inggris, saya ingin membuka Hibi lewat rute `/en` dengan antarmuka dan terjemahan bahasa Inggris yang tersedia, agar saya tetap dapat belajar dalam Bahasa Inggris.
3. Sebagai pengunjung di rute `/en`, saya ingin sistem otomatis menampilkan *fallback* ke Bahasa Indonesia disertai penanda kecil ketika suatu konten belum memiliki terjemahan bahasa Inggris, agar saya tidak menemukan teks kosong atau halaman rusak.
4. Sebagai pengguna, saya ingin berpindah bahasa antara `/id` dan `/en` sambil tetap berada di halaman materi atau fitur yang sama, agar konteks belajar saya tidak hilang.
5. Sebagai pembelajar, saya ingin menyalakan atau mematikan *furigana* di atas kanji secara global maupun di halaman materi, agar saya bisa melatih kemampuan membaca kanji tanpa bantuan secara bertahap.
6. Sebagai pembelajar, saya ingin menyalakan atau mematikan *romaji* (aktif di awal tahap Kana/N5 dan disarankan mati otomatis pada Mode Ujian), agar saya tidak terus-menerus bergantung pada huruf Latin.
7. Sebagai pengguna yang belajar di malam maupun siang hari, saya ingin beralih antara *light mode* dan *dark mode* (serta menghormati preferensi sistem), agar mata saya nyaman saat membaca karakter Jepang dalam waktu lama.
8. Sebagai pengguna ponsel, saya ingin seluruh halaman nyaman dipakai satu tangan dengan tombol interaktif minimal 44px dan tanpa *horizontal overflow*, agar saya bisa belajar di perjalanan.
9. Sebagai pengguna ponsel, saya ingin dapat memasang Hibi ke layar utama (*installable PWA*), agar akses belajar harian terasa seperti aplikasi ringan.
10. Sebagai pengguna yang sensitif terhadap gerakan animasi, saya ingin sistem menghormati pengaturan `prefers-reduced-motion` pada transisi antarmuka, agar pengalaman belajar tetap nyaman.
11. Sebagai pengunjung baru, saya ingin melihat cakupan konten yang jujur (jumlah item nyata untuk Kana dan N5 serta penanda *"Segera Hadir"* untuk N4, N3, dan sektor SSW lain) tanpa tautan ke halaman kosong yang buntu, agar ekspektasi saya realistis.
12. Sebagai pengguna desktop, saya ingin memakai *shortcut* keyboard dasar (`Space` untuk membalik *flashcard*, `1–4` untuk memilih jawaban kuis atau menilai *review* SRS, dan `←/→` untuk navigasi langkah *stroke order*), agar sesi belajar lebih cepat dan nyaman.
13. Sebagai pengguna, saya ingin melihat status *loading*, *empty*, *error*, dan *data* yang jelas pada setiap tampilan berbasis data, agar saya selalu paham apa yang sedang terjadi.

### Kana, Kanji & Animasi Stroke Order
14. Sebagai pemula, saya ingin melihat tabel Hiragana lengkap (dasar, *dakuten/handakuten*, *yoon*) dengan cara baca dan tombol *play* audio opsional yang tidak rusak bila audio belum tersedia, agar saya menguasai sistem tulis dasar.
15. Sebagai pemula, saya ingin melihat tabel Katakana lengkap (dasar, *dakuten/handakuten*, *yoon*) beserta contoh penggunaannya, agar saya bisa membedakan dan menghafal keduanya.
16. Sebagai pembelajar, saya ingin membuka halaman detail karakter untuk setiap Hiragana, Katakana, dan kanji N5 yang tersedia, agar saya dapat mempelajari bacaan, arti, dan contoh kata dalam satu tempat.
17. Sebagai pembelajar, saya ingin menonton animasi *stroke order* SVG langkah demi langkah untuk setiap Hiragana, Katakana, dan kanji yang tersedia, agar saya tahu urutan dan arah goresan yang benar.
18. Sebagai pembelajar, saya ingin mengendalikan pemutaran animasi *stroke order* (*play/pause*, langkah maju, langkah mundur, ulangi, atur kecepatan, dan toggle nomor goresan), agar saya dapat mempelajari goresan yang rumit sesuai kecepatan saya.
19. Sebagai pembelajar yang membuka halaman karakter, saya ingin file animasi goresan dimuat hanya untuk karakter yang sedang dilihat (*lazy-load*), agar halaman tetap cepat dibuka di koneksi ponsel.

### Materi Fondasi N5, Konjugasi & Cross-Linking
20. Sebagai pembelajar N5, saya ingin mempelajari paket fondasi kanji N5 (~20 karakter) lengkap dengan *onyomi*, *kunyomi*, arti (`id`/`en`), jumlah goresan, tautan *stroke order*, dan contoh kosakata, agar saya memahami pemakaian nyata setiap kanji.
21. Sebagai pembelajar N5, saya ingin mempelajari paket fondasi kosakata N5 (~50–100 entri) lengkap dengan bacaan kana, arti (`id`/`en`), kelas kata, dan kalimat contoh, agar saya bisa langsung memakai kosakata dalam konteks kalimat.
22. Sebagai pembelajar N5, saya ingin mempelajari paket fondasi tata bahasa/*bunpou* N5 (~10 pola) lengkap dengan pola kalimat, penjelasan (`id`/`en`), catatan penggunaan, dan kalimat contoh, agar saya menguasai struktur dasar bahasa Jepang.
23. Sebagai pembelajar N5, saya ingin membaca 2–3 teks *dokkai* pendek dengan dukungan toggle *furigana*/*romaji* dan pertanyaan pemahaman singkat, agar saya mulai terbiasa membaca paragraf pendek.
24. Sebagai pembelajar, saya ingin melihat tabel konjugasi otomatis untuk kata kerja (*godan*, *ichidan*, *irregular*) dan kata sifat (*i-adjective*, *na-adjective*) meliputi bentuk kamus, *masu*, *te*, *nai*, dan *ta* pada halaman kosakata terkait, agar saya tidak perlu menghafal perubahan bentuk secara terpisah.
25. Sebagai pembelajar yang sedang membaca kalimat contoh di *bunpou* atau *dokkai*, saya ingin mengklik kanji atau kosakata yang tertaut untuk melihat *popover* arti singkat beserta tautan langsung ke halaman detail/*stroke order*-nya, agar alur membaca saya tidak terputus.
26. Sebagai pembelajar, saya ingin membuka modul materi *listening* (*choukai*) yang menandai secara jujur bahwa aset audio statis belum tersedia sambil tetap menawarkan opsi melihat transkrip sementara, agar alur belajar tetap jelas tanpa berpura-pura memiliki audio.

### Pencarian Global
27. Sebagai pembelajar, saya ingin mencari kanji, kana, kosakata, atau pola *bunpou* melalui pencarian global dengan kata kunci kanji, kana, *romaji*, arti Bahasa Indonesia, atau arti Bahasa Inggris, agar saya cepat menemukan materi yang dibutuhkan.
28. Sebagai pengunjung, saya ingin indeks pencarian hanya diunduh saat fitur pencarian dibuka, agar pemuatan halaman awal tetap ringan.

### Progres Belajar, SRS & Bank Soal Salah
29. Sebagai pembelajar harian, saya ingin menandai status belajar (*Belum*, *Belajar*, *Hafal*) pada setiap item Kana, Kanji, Kosakata, dan *Bunpou*, agar saya dapat melihat progres nyata saya per kategori.
30. Sebagai pembelajar harian, saya ingin mengikuti sesi *flashcard* **review hari ini** berbasis algoritma **SM-2** untuk item yang sudah masuk antrean belajar, agar hafalan saya bertahan jangka panjang.
31. Sebagai pembelajar, saya ingin menilai kemudahan mengingat kartu (*Again / Hard / Good / Easy*) dan melihat jadwal *review* berikutnya otomatis terhitung dan tersimpan di browser, agar beban *review* harian terkelola.
32. Sebagai pembelajar, saya ingin melihat dan membuka kembali daftar **Soal yang Pernah Salah** yang terisi otomatis dari kesalahan pada kuis *dokkai* dan simulasi ujian, agar saya bisa fokus memperbaiki titik lemah.
33. Sebagai pengguna tanpa akun, saya ingin seluruh progres, status belajar, jadwal SRS, riwayat simulasi, bookmark, dan preferensi tersimpan otomatis di penyimpanan lokal browser, agar saya bisa langsung memakai Hibi tanpa mendaftar.
34. Sebagai pengguna, saya ingin mengekspor seluruh progres belajar saya ke file JSON dan mengimpornya kembali (dengan validasi struktur dan konfirmasi sebelum menimpa data), agar progres saya aman saat berpindah perangkat atau membersihkan browser.

### Simulasi Ujian (JLPT N5, JFT-Basic, SSW Pengolahan Makanan)
35. Sebagai calon peserta ujian, saya ingin mengakses 1 paket simulasi mini orisinal untuk masing-masing **JLPT N5**, **JFT-Basic**, dan **SSW Pengolahan Makanan (*Food Processing*)**, agar saya mengenal bentuk dan alur ketiga ujian tersebut.
36. Sebagai pembelajar yang masih berlatih, saya ingin menjalankan simulasi dalam **Mode Latihan** tanpa batas waktu ketat dan langsung melihat jawaban benar serta pembahasan (`id`/`en`) setelah menjawab setiap soal, agar saya belajar dari tiap kesalahan.
37. Sebagai calon peserta ujian, saya ingin menjalankan simulasi dalam **Mode Ujian** dengan *timer* per sesi, navigasi antar soal sesuai aturan ujian, dan tanpa pembocoran pembahasan sebelum ujian selesai, agar saya terbiasa dengan tekanan waktu.
38. Sebagai calon peserta **JLPT**, saya ingin **Mode Ujian** mengunci navigasi sehingga saya tidak dapat kembali ke sesi sebelumnya setelah berpindah sesi, agar pengalaman meniru aturan JLPT asli.
39. Sebagai calon peserta **JFT-Basic** atau **SSW**, saya ingin dapat menandai (*flag*) soal dalam sesi aktif untuk ditinjau ulang sebelum sesi berakhir, agar strategi pengerjaan saya menyerupai ujian CBT.
40. Sebagai pengguna **Mode Ujian** selama aset audio belum tersedia, saya ingin soal atau seksi *listening* otomatis dikecualikan dari perhitungan skor dan diberi label jelas **"Mode Tanpa Listening"**, agar skor estimasi tetap adil.
41. Sebagai pengguna **Mode Latihan** selama aset audio belum tersedia, saya ingin soal *listening* tetap dapat dibuka dengan tombol **"Tampilkan transkrip sementara"**, agar saya tetap bisa memahami pola soal dan menguji alur latihan.
42. Sebagai pengguna yang selesai mengerjakan **Mode Ujian**, saya ingin melihat hasil berisi skor mentah benar/total per seksi, skor estimasi berbobot, indikator estimasi lulus/belum per seksi dan total, disclaimer eksplisit bahwa skor adalah *estimasi lokal bukan skor resmi*, serta pembahasan tiap soal.
43. Sebagai pengguna, saya ingin melihat riwayat percobaan simulasi sebelumnya di halaman progres lokal, agar saya bisa memantau peningkatan skor dari waktu ke waktu.
44. Sebagai pengguna yang memilih ujian, saya ingin soal dan pembahasan pada simulasi tetap jelas bahwa semuanya adalah soal orisinal buatan Hibi (bukan salinan soal resmi berhak cipta).

### Pengelolaan Konten, Lisensi, SEO & Kesiapan Masa Depan
45. Sebagai pengelola proyek, saya ingin seluruh materi dan bank soal disimpan sebagai file terstruktur di repositori dan divalidasi secara otomatis sebelum build, agar penambahan materi bertahap dari N5 ke N3 aman dari ID duplikat, kunci jawaban tidak valid, referensi *stroke order* rusak, dan teks wajib `id` kosong.
46. Sebagai pengelola proyek, saya ingin validator memberi *warning* (tanpa menggagalkan build) untuk terjemahan `en` yang belum lengkap dan file audio yang belum tersedia, agar pengembangan bertahap tidak terhambat namun kekurangan tetap terlihat.
47. Sebagai pengunjung atau auditor lisensi, saya ingin membuka halaman **Sumber & Lisensi** yang mencantumkan atribusi lengkap untuk dataset pihak ketiga (**KanjiVG** CC BY-SA 3.0 serta **JMdict/KANJIDIC2** CC BY-SA 4.0 jika dipakai) dan memisahkannya dengan tegas dari konten orisinal Hibi, agar kepatuhan lisensi terjaga sejak awal.
48. Sebagai pemilik produk, saya ingin sistem memiliki *storage interface* terpisah dan *entitlement interface* tipis dengan field `tier` opsional (seluruh item `"free"` di MVP), agar migrasi ke akun *cloud* dan monetisasi di masa depan tidak menuntut penulisan ulang logika belajar.
49. Sebagai pengelola situs publik, saya ingin metadata Open Graph bilingual, `sitemap.xml`, `robots.txt`, serta slot analitik opsional yang *privacy-friendly* (mati bila konfigurasi env kosong), agar Hibi ramah SEO tanpa membebani pengguna dengan *cookie banner*.

## Implementation Decisions

### Arsitektur & Tech Stack
- **Framework**: **Next.js (App Router) + TypeScript + Tailwind CSS**, mengutamakan *React Server Components* dan *Static Site Generation* (SSG) untuk halaman materi agar muatan JavaScript ke browser minimal.
- **Disiplin Performa**:
  - Tidak membundel seluruh data kosakata, kanji, soal, atau SVG *stroke order* ke dalam *client bundle* awal.
  - Aset SVG KanjiVG dimuat *lazy* per karakter hanya saat halaman atau *viewer* karakter tersebut dibuka.
  - Indeks pencarian dibangun terpisah dan hanya diambil saat fitur pencarian dibuka.
  - Font Jepang dimuat dengan strategi *unicode-range subsetting* dan *fallback* font sistem Jepang (`Hiragino Kaku Gothic ProN`, `Yu Gothic`, `Noto Sans CJK JP`) agar tidak mengunduh file font CJK utuh sekaligus.
  - Aset audio statis di masa depan akan disajikan dari URL eksternal/CDN (bukan dibundel ke JS maupun menumpuk di repositori).
- **Internationalization (i18n)**: Prefix rute `/id/...` dan `/en/...`. Semua teks antarmuka dikelola melalui kamus i18n terpusat. Untuk data konten, Bahasa Indonesia (`id`) wajib ada; Bahasa Inggris (`en`) opsional. *Resolver* bilingual selalu mengembalikan `{ text, isFallback }` sehingga UI dapat menampilkan penanda halus bila teks sedang jatuh kembali ke `id`.
- **Branding & Konfigurasi Terpusat**: Nama produk **Hibi** (`日々`), metadata SEO, konfigurasi PWA manifest, dan daftar status cakupan level dikelola dari satu modul konfigurasi aplikasi.
- **UI & Aksesibilitas**: *Mobile-first* dengan target sentuh ≥44px, tema terang & gelap berbasis variabel warna semantik (kontras ≥4.5:1), *line-height* lega untuk *furigana*, menghormati `prefers-reduced-motion`, *shortcut* keyboard (`Space`, `1–4`, `←/→`), dan penanganan penuh 4 status tampilan (`loading`, `empty`, `error`, `data`).

### Modul Utama & Antarmuka (Contracts)

1. **Content Schema & Validator Module** (berbasis **Zod**, dijalankan saat build/CI & pengujian):
   - Tipe konten: `kana`, `kanji`, `vocab`, `grammar`, `dokkai`, `examPackage` (JLPT, JFT-Basic, SSW per `sector`), `strokeOrderRef`, dan `coverageRoadmap`.
   - Kontrak teks bilingual: `{ id: string; en?: string }`.
   - Kontrak kesiapan audio opsional: `audio?: { url?: string; transcript?: BilingualText; durationSec?: number }`.
   - Kontrak kesiapan masa depan: `tier?: "free" | "pro"` (default `"free"`), `pitchAccent?: string` (opsional, belum ditampilkan di UI MVP), `sourceType: "original" | "kanjivg" | "jmdict" | "kanjidic2"`.
   - Kontrak sektor SSW modular: `examType: "jlpt" | "jft" | "ssw"`, `sector?: string` (nilai awal `"food-processing"`).
   - Aturan error (gagal validasi): ID duplikat lintas/dalam koleksi, kunci jawaban tidak cocok dengan ID opsi, referensi *cross-link* ke kanji/kosakata tidak ditemukan, karakter kanji tanpa referensi SVG *stroke order*, teks `id` kosong, dan nilai enum/skema tidak valid.
   - Aturan warning (tidak menggagalkan build): teks `en` belum diisi, aset `audio.url` belum tersedia pada item *listening*/pelafalan.

2. **Bilingual Resolver Module**:
   - Menerima `BilingualText` dan `locale: "id" | "en"`.
   - Mengembalikan teks terlokalisasi beserta flag `isFallback` ketika `locale === "en"` dan nilai `en` kosong.

3. **Stroke Order Viewer Module**:
   - Memuat data SVG KanjiVG per karakter secara *lazy*, mengekstrak daftar path goresan & koordinat nomor goresan dari struktur SVG KanjiVG.
   - State kontrol: `idle | playing | paused | completed`, indeks goresan aktif, kecepatan putar (mis. `0.5x`, `1x`, `1.5x`, `2x`), toggle nomor goresan, tombol langkah maju/mundur & reset.
   - Menghormati `prefers-reduced-motion` (memungkinkan navigasi langkah manual tanpa memaksa auto-play).
   - Wajib menyertakan metadata atribusi KanjiVG CC BY-SA 3.0 dan memisahkan aset SVG pihak ketiga dari konten orisinal.

4. **Japanese Morphology & Cross-Linking Module**:
   - Generator konjugasi deterministik untuk kata kerja (`godan`, `ichidan`, `suru`, `kuru`, pengecualian umum seperti `iku` bentuk *te*/*ta*) dan kata sifat (`i-adjective`, `na-adjective`, pengecualian `ii`/`yoi`) menghasilkan bentuk kamus, *masu*, *te*, *nai*, dan *ta*.
   - Data kalimat contoh & *dokkai* mendukung token/segmen beranotasi (*surface*, *reading/furigana*, *romaji*, opsional `refId` ke kanji/kosakata) sehingga tampilan UI dapat menyalakan/mematikan *furigana* & *romaji* secara presisi serta menampilkan *popover* arti + tautan ke *stroke order*.

5. **Search Index Module**:
   - Indeks ringan hasil *build-time* terpisah dari bundle utama, di-*fetch* hanya saat panel pencarian dibuka.
   - Mencari berdasarkan kanji, kana (hiragana/katakana), *romaji*, arti `id`, arti `en`, dan pola *bunpou*, mengembalikan hasil berperingkat dengan tautan langsung ke detail materi.

6. **SRS & Learning State Module (SM-2)**:
   - Status belajar per item: `"new" | "learning" | "mastered"` (*Belum / Belajar / Hafal*).
   - State SM-2 per kartu: `repetitions`, `intervalDays`, `easeFactor` (floor `1.3`), `dueAt`, `lastReviewedAt`, `lapses`.
   - Rating 4 tingkat (`again`, `hard`, `good`, `easy`) memutakhirkan jadwal secara deterministik dan menyimpan riwayat ke *storage repository*.
   - Mengelola *wrong-answer bank* (item soal yang dijawab salah saat kuis/simulasi, beserta jumlah kesalahan & waktu terakhir salah; otomatis ditandai selesai bila dijawab benar dalam sesi latihan ulang atau dihapus manual oleh pengguna).

7. **Exam Engine & Scoring Module**:
   - Mendukung dua mode: `practice` (Mode Latihan) dan `exam` (Mode Ujian).
   - Pada `exam`:
     - Menjalankan *timer* mundur per seksi (state machine sesi: `intro → in-section → section-review → submitted`).
     - Untuk `jlpt`: melarang kembali ke seksi sebelumnya setelah masuk seksi berikutnya.
     - Untuk `jft` dan `ssw`: mengizinkan *flag* soal untuk ditinjau ulang dalam seksi aktif.
     - Untuk soal/seksi bertipe *listening* tanpa `audio.url`: otomatis mengecualikannya dari Mode Ujian dan menandai hasil ujian dengan flag `withoutListening: true` (*"Mode Tanpa Listening"*).
     - Menghitung skor mentah per seksi (`correct / total`), skor estimasi berbobot (`scaleMax`, mis. 180 untuk JLPT, 250 untuk JFT-Basic, 100 untuk SSW mini), indikator ambang lulus estimasi per seksi & total, dan selalu melampirkan flag disclaimer estimasi bukan skor resmi.
   - Pada `practice`:
     - Tanpa *timer* wajib, menampilkan pembahasan (`id`/`en`) langsung setelah jawaban dipilih.
     - Soal *listening* tanpa `audio.url` tetap muncul dengan kontrol `"Tampilkan transkrip sementara"`.
   - *Timer* menggunakan *timestamp* akhir (`endsAt`) agar akurat walau tab sempat di-minimize atau di-refresh.

8. **Storage Repository Interface & Backup Module**:
   - Antarmuka tunggal untuk membaca/menulis: `learningStates`, `srsCards`, `wrongAnswers`, `examAttempts`, `bookmarks`, dan `preferences` (`locale`, `theme`, `showFurigana`, `showRomaji`).
   - Implementasi MVP: penyimpanan lokal browser (`IndexedDB` atau `localStorage` dengan versi skema) agar mudah diganti implementasi *cloud database* ketika fitur akun ditambahkan.
   - Fitur *Export/Import JSON*: menyertakan `schemaVersion`, `exportedAt`, validasi ketat via Zod saat impor, deteksi file rusak/tidak kompatibel dengan pesan error jelas, dan konfirmasi pengguna sebelum menimpa/menggabungkan data lokal.

9. **Entitlement Interface Module (Hook Monetisasi Tipis)**:
   - Antarmuka sederhana `canAccess(itemTier)` yang menerima `tier?: "free" | "pro"` (default `"free"`).
   - Implementasi MVP selalu mengembalikan akses terbuka (`true`) untuk semua item tanpa UI *paywall*, harga, maupun *checkout*.

10. **SEO & Optional Analytics Module**:
    - Metadata halaman bilingual (`title`, `description`, `alternates` `id`/`en`, Open Graph), `sitemap.xml`, `robots.txt`.
    - Slot analitik opsional *privacy-friendly* yang hanya aktif jika variabel lingkungan penyedia analitik disetel; tidak memuat skrip pelacakan eksternal secara default dan tidak memerlukan *cookie banner*.

### Cakupan Konten MVP
- **Hiragana**: lengkap (dasar, *dakuten/handakuten*, *yoon*) + *stroke order* KanjiVG.
- **Katakana**: lengkap (dasar, *dakuten/handakuten*, *yoon*) + *stroke order* KanjiVG.
- **Kanji N5 (fondasi)**: ~20 karakter + *stroke order* KanjiVG.
- **Kosakata N5 (fondasi)**: ~50–100 entri dengan tokenisasi kalimat contoh dan konjugasi otomatis untuk kata kerja/sifat.
- **Bunpou N5 (fondasi)**: ~10 pola dasar.
- **Dokkai N5 (fondasi)**: 2–3 teks pendek + soal pemahaman singkat.
- **Simulasi Mini (orisinal)**:
  - 1 paket mini **JLPT N5** (struktur seksi: Kosakata/Kanji, Tata Bahasa/Membaca, serta *slot* Listening dengan *graceful fallback*).
  - 1 paket mini **JFT-Basic** (struktur 4 bagian: *Script & Vocab*, *Conversation & Expression*, *Listening* dengan *graceful fallback*, *Reading*; skala estimasi 0–250 dengan ambang referensi ≥200).
  - 1 paket mini **SSW Pengolahan Makanan (*Food Processing*)** (istilah kerja, sanitasi/keselamatan pangan, skenario singkat, serta *slot* Listening dengan *graceful fallback*).
- **Roadmap Jujur**: N4, N3, serta sektor SSW lain hanya tampil sebagai kartu status *"Segera Hadir"* dengan angka cakupan nyata (tanpa tautan buntu ke halaman kosong).

### Keputusan Lisensi & Pemisahan Data
- Data referensi pihak ketiga (**KanjiVG** CC BY-SA 3.0; **JMdict/KANJIDIC2** CC BY-SA 4.0 bila diimpor untuk data referensi) dipisahkan secara tegas dari konten orisinal Hibi (penjelasan `id`/`en`, *bunpou*, *dokkai*, soal & pembahasan simulasi, kode aplikasi).
- Setiap entri/aset pihak ketiga ditandai sumber lisensinya agar mudah diaudit.
- Halaman **Sumber & Lisensi** wajib tersedia di kedua bahasa (`/id` dan `/en`) dari footer aplikasi.

## Testing Decisions

Pengujian hanya memverifikasi **perilaku eksternal** (masukan → keluaran / interaksi pengguna nyata), bukan detail implementasi internal komponen React atau nama kelas CSS. Karena repositori saat ini belum memiliki kode maupun test *prior art*, kita menetapkan **3 *seam* pengujian tertinggi** (sesedikit mungkin):

1. **Content Validation Pipeline Seam**
   - Menguji validator skema konten menggunakan paket data valid dan tidak valid: menolak ID duplikat, kunci jawaban di luar daftar opsi, referensi *cross-link* hilang, karakter kanji tanpa SVG *stroke order*, dan teks `id` kosong; serta memastikan teks `en` kosong dan `audio.url` hilang menghasilkan *warning* tanpa menggagalkan proses.
2. **Core Learning & Exam Engine Seam (Domain Boundary murni tanpa DOM)**
   - **Bilingual Resolver**: pemilihan `id`/`en`, *fallback* `en → id` lengkap dengan flag `isFallback`.
   - **Conjugation Engine**: output bentuk kamus, *masu*, *te*, *nai*, *ta* untuk seluruh kelompok kata kerja (*godan*, *ichidan*, *irregular* termasuk pengecualian *iku*) dan kata sifat (`i-adj`, `na-adj`, pengecualian *ii*).
   - **SRS SM-2 Scheduler & Wrong-Answer Bank**: transisi interval, `easeFactor` floor `1.3`, *due queue*, reset saat `again`, pencatatan & pembersihan soal salah.
   - **Exam Engine & Scorer**: perbedaan perilaku `practice` vs `exam`, kunci navigasi antar seksi khusus JLPT, fitur *flag* di JFT/SSW, pengecualian seksi tanpa audio dengan flag *"Mode Tanpa Listening"*, perhitungan skor mentah + estimasi berbobot + ambang lulus + disclaimer, serta akurasi *timer* berbasis *timestamp*.
   - **Storage Repository, Backup & Entitlement**: *round-trip* simpan → baca → export JSON → validasi → import JSON, penolakan file backup korup/salah versi, serta *entitlement interface* selalu mengizinkan akses untuk `"free"` maupun `"pro"` di MVP.
3. **End-to-End User Flow Seam (Browser / Playwright pada aplikasi ter-build)**
   - Menguji alur utama di viewport ponsel dan desktop:
     - Perpindahan locale `/id` ↔ `/en` (+ *fallback indicator*), toggle *light/dark mode*, toggle *furigana*/*romaji*
     - Navigasi Kana/Kanji, kontrol animasi *stroke order* (play/pause, langkah `←/→`, toggle nomor goresan), dan *cross-linking popover* dari *dokkai*/*bunpou*
     - Pencarian global (kanji, kana, *romaji*, `id`, `en`)
     - Sesi *flashcard* SRS dengan *shortcut* keyboard (`Space`, `1–4`) dan persistensi progres setelah *reload*
     - Export/import backup JSON progres
     - Menyelesaikan simulasi mini JLPT (verifikasi kunci navigasi antar seksi & pengecualian listening di Mode Ujian) dan JFT/SSW (verifikasi Mode Latihan dengan pembahasan langsung & *"Tampilkan transkrip sementara"*)
     - Verifikasi tampilan jujur N4/N3 (*"Segera Hadir"*) tanpa halaman buntu serta keberadaan halaman **Sumber & Lisensi**

*Prior art*: Tidak ada test sebelumnya (proyek *greenfield*).

## Out of Scope

- Pembuatan atau perekaman file audio statis MP3/OGG untuk *listening* dan pelafalan (ditunda hingga pengguna siap menyiapkannya; MVP hanya menyediakan skema, *player* opsional, dan *graceful fallback*).
- Fitur latihan menulis / *canvas handwriting recognition* dan penilaian akurasi goresan otomatis.
- Penulisan penuh seluruh ~650 kanji, ~3.500 kosakata N5–N3, seluruh materi N4 & N3, serta sektor SSW selain Pengolahan Makanan (*Food Processing*).
- Sistem autentikasi, login akun, database *cloud*, sinkronisasi lintas perangkat, leaderboard, dan *dashboard* admin/CMS.
- Payment gateway, halaman *pricing*, *checkout*, maupun kunci *paywall* pada fitur MVP.
- *Offline caching/sync* penuh di luar konfigurasi dasar PWA *installable* (manifest & ikon).
- Tampilan UI *pitch accent* (hanya slot opsional di skema data).
- Penyalinan soal resmi berhak cipta dari JLPT, JFT-Basic, atau SSW.

## Further Notes

- **Lingkungan lokal terdeteksi**: Node `v22.23.5`, `npm 10.9.9`, `bun 1.4.5`, `git 2.56.1` (`pnpm` belum terpasang). Pilihan *package manager* (`npm` atau `bun`) perlu dikunci saat tiket inisialisasi proyek pertama.
- **Status Git**: Repositori belum diinisialisasi (`git init` belum dijalankan); disarankan diinisialisasi sebelum eksekusi tiket pertama agar setiap *vertical slice* rapi di-commit.
- **Kepatuhan CC BY-SA**: Saat mendistribusikan ulang aset turunan KanjiVG (CC BY-SA 3.0) atau JMdict/KANJIDIC2 (CC BY-SA 4.0) — termasuk saat nanti dimonetisasi — atribusi wajib ditampilkan dan dataset turunan tetap mengikuti ketentuan *share-alike*; konten orisinal Hibi (penjelasan bahasa Indonesia/Inggris, *bunpou*, soal simulasi) serta kode aplikasi tetap terpisah.
- **Pengelolaan audio nanti**: Ketika aset MP3/OGG sudah siap, arahkan `audio.url` ke penyimpanan objek/CDN (mis. Cloudflare R2) agar repositori git dan ukuran deploy tetap kecil.
- **Tahap berikutnya**: Setelah *testing seams* di atas dikonfirmasi, lanjutkan ke `/to-tickets` untuk memecah spec ini menjadi tiket-tiket implementasi bertahap.
