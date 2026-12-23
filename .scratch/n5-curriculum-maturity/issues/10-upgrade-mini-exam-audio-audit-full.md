# 10: Upgrade Audio exam-jlpt-n5-mini & Audit Konsistensi exam-jlpt-n5-full

**What to build:** Melengkapi seksi listening `exam-jlpt-n5-mini` (yang saat ini hanya berisi 2 soal bisu tanpa audio/TTS) menjadi 4–6 soal orisinal ber-audio MP3 `edge-tts` multi-voice agar simulasi singkat benar-benar melatih pendengaran, sekaligus mengaudit keselarasan seluruh `refIds`, penjelasan, dan struktur `exam-jlpt-n5-full` terhadap konten N5 yang dimatangkan.

**Blocked by:** 01

**Status:** done

- [x] Seksi listening `exam-jlpt-n5-mini` memiliki 4–6 soal orisinal (`Story Cast`/konteks harian), masing-masing dilengkapi `audio.url` MP3 `edge-tts` valid di disk, `ttsScript` fallback, transkrip dan penjelasan dwibahasa (`id` kaya + `en` ringkas), serta `refIds` valid.
- [x] Paket `exam-jlpt-n5-mini` dan `exam-jlpt-n5-full` sama-sama bertanda `tier: "free"`.
- [x] Audit `exam-jlpt-n5-full` memastikan tidak ada perubahan pada jumlah soal/timer/pembobotan resmi (120 + 60 = 180) maupun kunci mode ujian ketat, serta seluruh `refIds` menunjuk entri `kanji`/`vocab`/`grammar`/`dokkai` yang valid.
- [x] Test integritas dan skor ujian (`validateExamPackage`, `scoreExamSession`) lulus penuh, termasuk pengecekan audio MP3 di disk.
