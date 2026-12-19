# 06: Status Belajar, Flashcard SRS (SM-2) & Backup Progres JSON

**What to build:** Pengguna dapat melacak status belajar (*Belum / Belajar / Hafal*) pada item Kana, Kanji, Kosakata, dan *Bunpou*, menjalankan sesi *flashcard* **review hari ini** berbasis algoritma **SM-2**, serta mengekspor dan mengimpor seluruh progres belajar dalam format JSON untuk *backup* atau pindah perangkat tanpa akun.

**Blocked by:** 04 (Bunpou, Dokkai Pendek, Slot Choukai & Cross-Linking Popover)

**Status:** ready-for-agent

- [ ] Setiap halaman detail Kana, Kanji, Kosakata, dan *Bunpou* memungkinkan pengguna mengubah status belajar (*Belum / Belajar / Hafal*) serta *bookmark* dan melihat ringkasan progres nyata di halaman progres
- [ ] Antrean **Review hari ini** berbasis **SM-2** menampilkan kartu yang jatuh tempo, menghitung ulang `repetitions`, `intervalDays`, `easeFactor` (batas bawah `1.3`), `dueAt`, dan `lapses` untuk penilaian `Again`, `Hard`, `Good`, `Easy`
- [ ] Sesi *flashcard* mendukung *shortcut* keyboard (`Space` membalik kartu, `1–4` memberi penilaian SRS) serta tombol sentuh ≥44px di layar ponsel, dan tetap tersimpan setelah browser di-*reload*
- [ ] Fitur **Export JSON** menghasilkan file backup berisi `schemaVersion`, `exportedAt`, dan seluruh snapshot progres dari *storage repository* (`learningStates`, `srsCards`, `wrongAnswers`, `examAttempts`, `bookmarks`, `preferences`)
- [ ] Fitur **Import JSON** memvalidasi struktur file secara ketat, menolak file korup atau versi tidak kompatibel dengan pesan error jelas, serta meminta konfirmasi pengguna sebelum menimpa atau menggabungkan data lokal
- [ ] Pengujian domain lulus untuk transisi jadwal SM-2 (termasuk reset saat `again` dan `easeFactor` floor `1.3`) serta *round-trip* export → validasi → import backup JSON (termasuk penolakan file rusak)
