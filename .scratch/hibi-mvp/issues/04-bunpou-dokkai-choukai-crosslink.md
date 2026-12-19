# 04: Bunpou, Dokkai Pendek, Slot Choukai & Cross-Linking Popover

**What to build:** Pengguna dapat mempelajari **~10 pola *bunpou* N5**, membaca **2–3 teks *dokkai* pendek** lengkap dengan soal pemahaman singkat, mengakses **slot *choukai* jujur** (karena aset audio statis belum tersedia), serta mengklik kanji atau kosakata di dalam kalimat contoh maupun *dokkai* untuk membuka *popover* arti singkat dan langsung melompat ke halaman detail/*stroke order*-nya.

**Blocked by:** 03 (Fondasi Kanji & Kosakata N5 + Konjugasi Otomatis)

**Status:** ready-for-agent

- [ ] Tersedia ~10 pola *bunpou* N5 tervalidasi Zod dengan pola kalimat, penjelasan (`id`/`en`), catatan penggunaan, dan kalimat contoh beranotasi
- [ ] Tersedia 2–3 teks *dokkai* pendek dengan toggle *furigana*/*romaji* dan soal pemahaman pilihan ganda yang langsung memberi umpan balik benar/salah dan pembahasan (`id`/`en`)
- [ ] Kesalahan menjawab soal kuis *dokkai* tercatat pada snapshot `wrongAnswers` di *storage repository* agar dapat dipakai oleh fitur Bank Soal Salah
- [ ] Mengklik kanji atau kosakata yang memiliki `refId` di dalam kalimat contoh *bunpou* atau teks *dokkai* membuka *popover* arti singkat beserta tautan langsung ke halaman detail dan *stroke order* karakter terkait (dapat dibuka & ditutup dengan keyboard)
- [ ] Slot materi *choukai* menampilkan penanda jujur bahwa audio statis belum tersedia dan menyediakan tombol *"Tampilkan transkrip sementara"* tanpa berpura-pura memutar audio
- [ ] Validator konten menolak `refId` *cross-link* yang menunjuk ke ID tidak terdaftar
