# 01: Skema Progres v2, Migrasi Otomatis & Engine Streak/Badge

**What to build:** Menaikkan penyimpanan progres pengguna lokal ke skema `v2` secara kompatibel ke belakang (data `v1` termigrasi otomatis tanpa kehilangan progres), menambahkan dukungan sumber `"unit"` pada *wrong-answer bank*, target harian ringan (5/10/20 menit atau 10/20/30 kartu), serta engine murni *streak* harian berbasis *timezone* lokal lengkap dengan *streak freeze* mingguan dan *badge* penyelesaian Kana/Unit. Seluruh perubahan langsung bisa dicoba lewat kartu ringkas *streak*, *progress ring* target harian, dan pilihan target pada tampilan progres yang sudah ada, sekaligus memperluas seam `mergeProgressSnapshots` agar siap dipakai ulang oleh backup JSON maupun *auto-merge* akun nanti.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Snapshot progres mendukung `schemaVersion: 2` dengan field `unitProgress`, `streak`, `dailyActivity`, `badges`, `onboarding`, dan `preferences.dailyGoal` (serta `source: "unit"` pada `wrongAnswers`)
- [x] Data `v1` yang sudah tersimpan di browser otomatis dimigrasi ke `v2` saat dimuat tanpa menghilangkan status belajar, kartu SRS, bank salah, riwayat ujian, *bookmark*, maupun preferensi
- [x] Data korup atau `schemaVersion` tidak kompatibel tetap ditangani aman tanpa menimpa penyimpanan pengguna
- [x] Engine murni *streak* menerima jam (`now`) dan *timezone* IANA lokal; 1 aktivitas bermakna pada tanggal lokal sudah cukup menyalakan *streak*
- [x] Target harian (`minutes: 5|10|20` atau `cards: 10|20|30`) dihitung terpisah sebagai `{ current, target, ratio, isMet }` untuk *progress ring* dan tidak memutus *streak* jika belum penuh
- [x] *Streak freeze* (default 2 token per minggu ISO) otomatis menutup celah hari terlewat selama token tersedia, memutus *streak* bila celah melebihi sisa token, dan otomatis reset pada minggu ISO baru
- [x] Aturan *badge* deklaratif mengevaluasi penyelesaian Hiragana dasar, Katakana dasar, seluruh Kana, Unit N5, dan tonggak *streak* (7/30 hari) tanpa duplikasi *unlock*
- [x] `mergeProgressSnapshots` dan ekspor/impor backup JSON diperluas untuk seluruh field `v2` secara deterministik dan non-destruktif (termasuk *union* tanggal aktif/*freeze*/badge, skor terbaik Unit, dan nilai maksimum aktivitas harian)
- [x] Tampilan progres yang ada menampilkan ringkasan *streak*, sisa *streak freeze*, *progress ring* target harian, pilihan ubah target harian, dan daftar *badge* yang sudah terbuka
- [x] Pengujian unit Vitest lulus untuk migrasi `v1 → v2`, merge `v2`, dan logika *streak*/*freeze*/target harian lintas *timezone* (`Asia/Jakarta`, `Asia/Tokyo`, `UTC`)
