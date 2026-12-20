import type { ExamPackage } from "@/lib/content/schema";

export const JFT_BASIC_MINI_EXAM: ExamPackage = {
  id: "exam-jft-basic-mini",
  examType: "jft",
  title: {
    id: "Simulasi Mini JFT-Basic",
    en: "JFT-Basic Mini Mock Exam",
  },
  description: {
    id: "Paket simulasi mini orisinal JFT-Basic format CBT 4 bagian (Aksara & Kosakata, Percakapan & Ungkapan, Listening (Audio Ditunda), Pemahaman Bacaan) dengan fitur flag soal dan estimasi skor 0–250 (ambang referensi ≥200).",
    en: "Original 4-section JFT-Basic CBT mini mock (Script & Vocab, Conversation & Expression, Listening, Reading) with question flagging and estimated 0–250 scoring (reference pass ≥200).",
  },
  scaleMax: 250,
  passingScore: 200,
  lockSectionBackNavigation: false,
  tier: "free",
  sourceType: "original",
  sections: [
    {
      id: "exam-jft-basic-mini-sec-script",
      title: {
        id: "Aksara & Kosakata",
        en: "Script & Vocab",
      },
      kind: "script-vocab",
      timeLimitSec: 480,
      allowFlag: true,
      questions: [
        {
          id: "exam-jft-basic-mini-q1",
          type: "vocab",
          prompt: {
            id: "Pilih arti dari kata 駅 (えき) yang sering dilihat saat bepergian.",
            en: "Choose the meaning of 駅 (えき) commonly seen while commuting.",
          },
          segments: [
            { surface: "駅", reading: "えき", romaji: "eki" },
            { surface: "は", romaji: "wa" },
            { surface: "どこですか。", romaji: "doko desu ka." },
          ],
          options: [
            { id: "a", label: { id: "stasiun", en: "station" } },
            { id: "b", label: { id: "bank", en: "bank" } },
            { id: "c", label: { id: "kantor pos", en: "post office" } },
            { id: "d", label: { id: "rumah sakit", en: "hospital" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "駅 (えき) berarti stasiun kereta.",
            en: "駅 (eki) means train station.",
          },
        },
        {
          id: "exam-jft-basic-mini-q2",
          type: "vocab",
          prompt: {
            id: "Pilih cara baca yang benar untuk kata kerja berikut.",
            en: "Choose the correct reading for the verb below.",
          },
          segments: [
            { surface: "毎週", reading: "まいしゅう", romaji: "maishuu" },
            { surface: "、", romaji: "," },
            { surface: "スーパー", romaji: "suupaa" },
            { surface: "で", romaji: "de" },
            { surface: "買", romaji: "ka" },
            { surface: "います。", romaji: "imasu." },
          ],
          options: [
            { id: "a", label: { id: "かいます (membeli)", en: "かいます (buy)" } },
            { id: "b", label: { id: "あいます (bertemu)", en: "あいます (meet)" } },
            { id: "c", label: { id: "かきます (menulis)", en: "かきます (write)" } },
            { id: "d", label: { id: "ききます (mendengar)", en: "ききます (listen)" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "買います dibaca かいます (kaimasu), yang berarti membeli.",
            en: "買います is read かいます (kaimasu), meaning to buy.",
          },
        },
        {
          id: "exam-jft-basic-mini-q3",
          type: "vocab",
          prompt: {
            id: "Apa arti tanda 入口 (いりぐち) di gedung atau toko?",
            en: "What does the sign 入口 (いりぐち) mean at a building or store?",
          },
          segments: [
            { surface: "入口", reading: "いりぐち", romaji: "iriguchi" },
          ],
          options: [
            { id: "a", label: { id: "pintu keluar", en: "exit" } },
            { id: "b", label: { id: "pintu masuk", en: "entrance" } },
            { id: "c", label: { id: "dilarang masuk", en: "no entry" } },
            { id: "d", label: { id: "toilet", en: "restroom" } },
          ],
          answerOptionId: "b",
          explanation: {
            id: "入口 (いりぐち) berarti pintu masuk, sedangkan 出口 (でぐち) berarti pintu keluar.",
            en: "入口 (iriguchi) means entrance, while 出口 (deguchi) means exit.",
          },
        },
        {
          id: "exam-jft-basic-mini-q4",
          type: "vocab",
          prompt: {
            id: "Pilih kata yang tepat untuk melengkapi informasi harga di bawah ini.",
            en: "Choose the correct word to complete the price information below.",
          },
          segments: [
            { surface: "この", romaji: "kono" },
            { surface: "シャツ", romaji: "shatsu" },
            { surface: "は", romaji: "wa" },
            { surface: "1,500", romaji: "1,500" },
            { surface: "（　）です。", romaji: "( ) desu." },
          ],
          options: [
            { id: "a", label: { id: "えん (yen)", en: "えん (yen)" } },
            { id: "b", label: { id: "じ (jam)", en: "じ (o'clock)" } },
            { id: "c", label: { id: "かい (lantai/kali)", en: "かい (floor/times)" } },
            { id: "d", label: { id: "にん (orang)", en: "にん (people)" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Satuan mata uang Jepang adalah 円 (えん / yen).",
            en: "The unit for Japanese currency is 円 (en / yen).",
          },
        },
      ],
    },
    {
      id: "exam-jft-basic-mini-sec-conversation",
      title: {
        id: "Percakapan & Ungkapan",
        en: "Conversation & Expression",
      },
      kind: "conversation",
      timeLimitSec: 480,
      allowFlag: true,
      questions: [
        {
          id: "exam-jft-basic-mini-q5",
          type: "grammar",
          prompt: {
            id: "Anda ingin meminta tolong rekan kerja berbicara sedikit lebih pelan. Ungkapan mana yang paling sopan dan tepat?",
            en: "You want to ask a coworker to speak a bit more slowly. Which expression is most polite and appropriate?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "もういちど ゆっくり おねがいします。",
                en: "もういちど ゆっくり おねがいします。",
              },
            },
            {
              id: "b",
              label: {
                id: "しつれいですが、いま なんじですか。",
                en: "しつれいですが、いま なんじですか。",
              },
            },
            {
              id: "c",
              label: {
                id: "ごちそうさまでした。",
                en: "ごちそうさまでした。",
              },
            },
            {
              id: "d",
              label: {
                id: "ただいま かえりました。",
                en: "ただいま かえりました。",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "もういちど ゆっくり おねがいします berarti 'tolong ulangi sekali lagi dengan pelan'.",
            en: "もういちど ゆっくり おねがいします means 'please say that once more slowly'.",
          },
        },
        {
          id: "exam-jft-basic-mini-q6",
          type: "grammar",
          prompt: {
            id: "Lengkapi percakapan saat memesan di restoran.\nA: すみません、トイレは どこですか。\nB: あそこです。階段の（　）です。",
            en: "Complete the conversation.\nA: Excuse me, where is the restroom?\nB: It's over there, ( ) the stairs.",
          },
          options: [
            { id: "a", label: { id: "となり (sebelah)", en: "となり (next to)" } },
            { id: "b", label: { id: "あした (besok)", en: "あした (tomorrow)" } },
            { id: "c", label: { id: "たかい (mahal)", en: "たかい (expensive)" } },
            { id: "d", label: { id: "おいしい (enak)", en: "おいしい (delicious)" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "となり menunjukkan posisi di sebelah. 階段の となり です = berada di sebelah tangga.",
            en: "となり indicates 'next to'. 階段の となり です means 'it is next to the stairs'.",
          },
        },
        {
          id: "exam-jft-basic-mini-q7",
          type: "grammar",
          prompt: {
            id: "Saat pulang lebih dulu dari tempat kerja sementara rekan masih bekerja, ucapan apa yang biasa digunakan?",
            en: "When leaving work while coworkers are still working, which phrase is commonly used?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "おさきに しつれいします。",
                en: "おさきに しつれいします。",
              },
            },
            {
              id: "b",
              label: {
                id: "いただきます。",
                en: "いただきます。",
              },
            },
            {
              id: "c",
              label: {
                id: "いらっしゃいませ。",
                en: "いらっしゃいませ。",
              },
            },
            {
              id: "d",
              label: {
                id: "おやすみなさい。",
                en: "おやすみなさい。",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "おさきに しつれいします digunakan ketika pamit pulang lebih dulu di tempat kerja.",
            en: "おさきに しつれいします is used when excusing yourself to leave work ahead of others.",
          },
        },
        {
          id: "exam-jft-basic-mini-q8",
          type: "grammar",
          prompt: {
            id: "Pilih respon yang alami untuk ajakan berikut.\nA: どようび、いっしょに えいがを みませんか。\nB: いいですね。（　）。",
            en: "Choose the natural response to this invitation.\nA: Would you like to watch a movie together on Saturday?\nB: Sounds good. ( ).",
          },
          options: [
            { id: "a", label: { id: "いきましょう", en: "いきましょう" } },
            { id: "b", label: { id: "いきませんでした", en: "いきませんでした" } },
            { id: "c", label: { id: "かいました", en: "かいました" } },
            { id: "d", label: { id: "ねます", en: "ねます" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "いきましょう berarti 'ayo pergi' untuk menyetujui ajakan.",
            en: "いきましょう means 'let's go' to accept the invitation.",
          },
        },
      ],
    },
    {
      id: "exam-jft-basic-mini-sec-listening",
      title: {
        id: "Listening (Audio Ditunda)",
        en: "Listening (Audio Deferred)",
      },
      kind: "listening",
      timeLimitSec: 360,
      allowFlag: true,
      questions: [
        {
          id: "exam-jft-basic-mini-q9",
          type: "listening",
          prompt: {
            id: "Kapan rapat tim akan dimulai menurut percakapan?",
            en: "When will the team meeting start according to the conversation?",
          },
          options: [
            { id: "a", label: { id: "pukul 09.30", en: "9:30 AM" } },
            { id: "b", label: { id: "pukul 10.00", en: "10:00 AM" } },
            { id: "c", label: { id: "pukul 10.30", en: "10:30 AM" } },
            { id: "d", label: { id: "pukul 11.00", en: "11:00 AM" } },
          ],
          answerOptionId: "c",
          explanation: {
            id: "Pembicara B menyampaikan rapat dimulai pukul 10.30 (じゅうじ はん から).",
            en: "Speaker B states the meeting starts at 10:30 (juuji han kara).",
          },
          audio: {
            transcript: {
              id: "A: 今日のミーティングは じゅうじ からですか。\nB: いいえ、じゅうじ はん からです。かいぎしつ B に あつまってください。",
              en: "A: Is today's meeting from 10:00?\nB: No, it starts at 10:30. Please gather in meeting room B.",
            },
          },
        },
        {
          id: "exam-jft-basic-mini-q10",
          type: "listening",
          prompt: {
            id: "Apa yang diminta pegawai toko kepada pembeli?",
            en: "What does the store clerk ask the customer?",
          },
          options: [
            { id: "a", label: { id: "memakai kantong plastik", en: "whether they need a bag" } },
            { id: "b", label: { id: "menunjukkan kartu pelajar", en: "to show a student ID" } },
            { id: "c", label: { id: "menunggu di luar toko", en: "to wait outside" } },
            { id: "d", label: { id: "menulis alamat rumah", en: "to write a home address" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "ふくろは いりますか berarti 'apakah Anda memerlukan kantong?'",
            en: "ふくろは いりますか means 'would you like a bag?'",
          },
          audio: {
            transcript: {
              id: "店員: おかいあげ ありがとうございます。ふくろは いりますか。\n客: はい、いちまい おねがいします。",
              en: "Clerk: Thank you for your purchase. Would you like a bag?\nCustomer: Yes, one please.",
            },
          },
        },
      ],
    },
    {
      id: "exam-jft-basic-mini-sec-reading",
      title: {
        id: "Pemahaman Bacaan",
        en: "Reading",
      },
      kind: "reading",
      timeLimitSec: 480,
      allowFlag: true,
      questions: [
        {
          id: "exam-jft-basic-mini-q11",
          type: "reading",
          prompt: {
            id: "Baca pengumuman berikut:\n「図書館（としょかん）：月曜日（げつようび）は やすみです。火曜日〜日曜日は 9:00〜19:00 まで あいています。」\nHari apa perpustakaan tutup?",
            en: "Read the notice:\n'Library: Closed on Mondays. Open Tuesday–Sunday from 9:00 to 19:00.'\nWhich day is the library closed?",
          },
          options: [
            { id: "a", label: { id: "Senin", en: "Monday" } },
            { id: "b", label: { id: "Selasa", en: "Tuesday" } },
            { id: "c", label: { id: "Sabtu", en: "Saturday" } },
            { id: "d", label: { id: "Minggu", en: "Sunday" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "月曜日は やすみです berarti tutup setiap hari Senin.",
            en: "月曜日は やすみです means it is closed on Mondays.",
          },
        },
        {
          id: "exam-jft-basic-mini-q12",
          type: "reading",
          prompt: {
            id: "Baca pesan singkat:\n「アリさん、あしたは あめですから、じてんしゃ じゃなくて バスで きてください。りょうの まえから 8じに バスが でます。」\nMengapa Ari diminta naik bus besok?",
            en: "Read the short message:\n'Ari, it will rain tomorrow, so please come by bus instead of bicycle. The bus leaves in front of the dorm at 8:00.'\nWhy is Ari asked to take the bus tomorrow?",
          },
          options: [
            { id: "a", label: { id: "karena besok akan hujan", en: "because it will rain tomorrow" } },
            { id: "b", label: { id: "karena bus gratis", en: "because the bus is free" } },
            { id: "c", label: { id: "karena asrama tutup", en: "because the dorm is closed" } },
            { id: "d", label: { id: "karena tidak ada pelajaran", en: "because there is no class" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "あしたは あめですから berarti 'karena besok hujan'.",
            en: "あしたは あめですから means 'because it will rain tomorrow'.",
          },
        },
        {
          id: "exam-jft-basic-mini-q13",
          type: "reading",
          prompt: {
            id: "Baca label jadwal klinik:\n「午前の受付（うけつけ）：8:30〜11:30。午後は 14:00 からです。」\nJika Anda datang pukul 12.15, apa yang sebaiknya dilakukan?",
            en: "Read the clinic schedule:\n'Morning reception: 8:30–11:30. Afternoon starts at 14:00.'\nIf you arrive at 12:15, what should you do?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "kembali saat pendaftaran sore buka pukul 14.00",
                en: "return when afternoon reception opens at 14:00",
              },
            },
            {
              id: "b",
              label: {
                id: "langsung mendaftar di loket pagi",
                en: "register immediately at the morning desk",
              },
            },
            {
              id: "c",
              label: {
                id: "datang lagi besok karena tutup penuh",
                en: "come back tomorrow because it is closed all day",
              },
            },
            {
              id: "d",
              label: {
                id: "membayar di pukul 08.30 malam",
                en: "pay at 8:30 PM",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Pendaftaran pagi berakhir pukul 11.30 dan sesi sore dibuka pukul 14.00.",
            en: "Morning reception ends at 11:30 and afternoon reception opens at 14:00.",
          },
        },
      ],
    },
  ],
};
