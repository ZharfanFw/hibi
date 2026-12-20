import type { ExamPackage } from "@/lib/content/schema";

export const SSW_FOOD_PROCESSING_MINI_EXAM: ExamPackage = {
  id: "exam-ssw-food-processing-mini",
  examType: "ssw",
  sector: "food-processing",
  title: {
    id: "Simulasi Mini SSW Pengolahan Makanan",
    en: "SSW Food Processing Mini Mock Exam",
  },
  description: {
    id: "Paket simulasi mini orisinal sektor Pengolahan Makanan (Food Processing) mencakup istilah kerja, sanitasi & keselamatan pangan, skenario singkat, serta slot Listening dengan fitur flag CBT.",
    en: "Original SSW Food Processing mini mock covering workplace terms, sanitation & food safety, short workplace scenarios, and a deferred Listening slot with CBT flagging.",
  },
  scaleMax: 100,
  passingScore: 65,
  lockSectionBackNavigation: false,
  tier: "free",
  sourceType: "original",
  sections: [
    {
      id: "exam-ssw-food-sec-terms",
      title: {
        id: "Istilah Kerja & Peralatan",
        en: "Workplace Terms & Tools",
      },
      kind: "workplace",
      timeLimitSec: 420,
      allowFlag: true,
      questions: [
        {
          id: "exam-ssw-food-q1",
          type: "vocab",
          prompt: {
            id: "Dalam pabrik pengolahan makanan, apa arti istilah 冷凍庫 (れいとうこ)?",
            en: "In a food processing plant, what does 冷凍庫 (れいとうこ) mean?",
          },
          segments: [
            { surface: "冷凍庫", reading: "れいとうこ", romaji: "reitouko" },
          ],
          options: [
            { id: "a", label: { id: "freezer / ruang pembeku", en: "freezer / freezing room" } },
            { id: "b", label: { id: "ruang ganti seragam", en: "locker room" } },
            { id: "c", label: { id: "ruang istirahat", en: "break room" } },
            { id: "d", label: { id: "meja pengepakan", en: "packing table" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "冷凍庫 (れいとうこ) berarti freezer atau ruang penyimpanan beku (umumnya di bawah -15°C).",
            en: "冷凍庫 (reitouko) means freezer or cold-storage freezing room.",
          },
        },
        {
          id: "exam-ssw-food-q2",
          type: "vocab",
          prompt: {
            id: "Apa arti istilah 異物混入 (いぶつこんにゅう) dalam kontrol kualitas pangan?",
            en: "What does 異物混入 (いぶつこんにゅう) mean in food quality control?",
          },
          segments: [
            { surface: "異物混入", reading: "いぶつこんにゅう", romaji: "ibutsu konnyuu" },
          ],
          options: [
            { id: "a", label: { id: "kontaminasi benda asing", en: "foreign matter contamination" } },
            { id: "b", label: { id: "penambahan bumbu utama", en: "adding main seasoning" } },
            { id: "c", label: { id: "pencetakan label tanggal", en: "printing date labels" } },
            { id: "d", label: { id: "pengukuran berat bersih", en: "measuring net weight" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "異物混入 berarti masuknya benda asing (seperti rambut, plastik, atau logam) ke dalam produk makanan.",
            en: "異物混入 means foreign matter (such as hair, plastic, or metal) contaminating food products.",
          },
        },
        {
          id: "exam-ssw-food-q3",
          type: "vocab",
          prompt: {
            id: "Apa fungsi 金属探知機 (きんぞくたんちき) di lini pengepakan?",
            en: "What is the purpose of 金属探知機 (きんぞくたんちき) on the packing line?",
          },
          segments: [
            { surface: "金属探知機", reading: "きんぞくたんちき", romaji: "kinzoku tanchiki" },
          ],
          options: [
            { id: "a", label: { id: "mendeteksi fragmen logam", en: "detect metal fragments" } },
            { id: "b", label: { id: "menimbang suhu air cuci", en: "measure wash water temperature" } },
            { id: "c", label: { id: "memotong bahan sayuran", en: "slice vegetables" } },
            { id: "d", label: { id: "mengeringkan wadah plastik", en: "dry plastic trays" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "金属探知機 (metal detector) memeriksa apakah ada serpihan logam di dalam produk sebelum dikirim.",
            en: "金属探知機 is a metal detector used to verify products contain no metal fragments before shipping.",
          },
        },
        {
          id: "exam-ssw-food-q4",
          type: "vocab",
          prompt: {
            id: "Apa perbedaan utama antara 賞味期限 (しょうみきげん) dan 消費期限 (しょうひきげん)?",
            en: "What is the main difference between 賞味期限 and 消費期限?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "賞味期限 = baik dikonsumsi sebelum; 消費期限 = batas aman konsumsi",
                en: "賞味期限 = best-before date; 消費期限 = use-by safety date",
              },
            },
            {
              id: "b",
              label: {
                id: "keduanya adalah tanggal produksi pabrik",
                en: "both indicate the manufacturing date",
              },
            },
            {
              id: "c",
              label: {
                id: "賞味期限 khusus untuk minuman beralkohol",
                en: "賞味期限 only applies to alcohol",
              },
            },
            {
              id: "d",
              label: {
                id: "消費期限 berarti suhu penyimpanan",
                en: "消費期限 means storage temperature",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "賞味期限 dipakai untuk kualitas rasa terbaik (best-before), sedangkan 消費期限 untuk keamanan konsumsi produk cepat rusak (use-by).",
            en: "賞味期限 indicates best quality (best-before), while 消費期限 indicates food safety limit for perishable items (use-by).",
          },
        },
      ],
    },
    {
      id: "exam-ssw-food-sec-safety",
      title: {
        id: "Sanitasi & Keselamatan Pangan",
        en: "Sanitation & Food Safety",
      },
      kind: "workplace",
      timeLimitSec: 420,
      allowFlag: true,
      questions: [
        {
          id: "exam-ssw-food-q5",
          type: "vocab",
          prompt: {
            id: "Apa urutan yang benar saat memasuki ruang produksi makanan bersih?",
            en: "What is the proper hygiene step before entering the clean food production room?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "pakai penutup kepala & seragam → roller debu → cuci tangan & alkohol → air shower",
                en: "hairnet & uniform → lint roller → handwashing & alcohol → air shower",
              },
            },
            {
              id: "b",
              label: {
                id: "masuk langsung lalu cuci tangan setelah bekerja",
                en: "enter directly and wash hands after work",
              },
            },
            {
              id: "c",
              label: {
                id: "buka jam tangan dan taruh di meja produksi",
                en: "remove wristwatch and place it on the production table",
              },
            },
            {
              id: "d",
              label: {
                id: "hanya menyemprot alkohol tanpa sabun",
                en: "spray alcohol only without soap",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Prosedur higiene standar meliputi pakaian kerja lengkap, menghilangkan debu/rambut, cuci tangan dengan sabun & disinfeksi, lalu melewati air shower.",
            en: "Standard hygiene includes proper uniform/hairnet, lint rolling, soap handwashing plus disinfectant, and the air shower.",
          },
        },
        {
          id: "exam-ssw-food-q6",
          type: "vocab",
          prompt: {
            id: "Jika Anda mengalami luka kecil di jari sebelum shift dimulai, apa tindakan yang paling tepat?",
            en: "If you have a small cut on your finger before your shift starts, what should you do?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "laporkan ke atasan, tutup dengan plester berwarna, dan gunakan sarung tangan",
                en: "report to your supervisor, cover with a colored bandage, and wear gloves",
              },
            },
            {
              id: "b",
              label: {
                id: "diam saja supaya cepat mulai bekerja",
                en: "say nothing to start working faster",
              },
            },
            {
              id: "c",
              label: {
                id: "cuci dengan air panas saja tanpa penutup",
                en: "just rinse with hot water and leave it uncovered",
              },
            },
            {
              id: "d",
              label: {
                id: "langsung memegang bahan baku mentah",
                en: "handle raw ingredients directly",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Luka terbuka dapat menjadi sumber bakteri. Selalu lapor ke penanggung jawab, tutup luka dengan plester tahan air/berwarna yang mudah terlihat, dan pakai sarung tangan.",
            en: "Open cuts risk bacterial contamination. Always report to a supervisor, apply a visible waterproof bandage, and wear disposable gloves.",
          },
        },
        {
          id: "exam-ssw-food-q7",
          type: "vocab",
          prompt: {
            id: "Dalam prinsip 先入れ先出し (さきいれさきだし / FIFO), bahan baku mana yang digunakan lebih dulu?",
            en: "Under the 先入れ先出し (FIFO) principle, which ingredients are used first?",
          },
          segments: [
            { surface: "先入れ先出し", reading: "さきいれさきだし", romaji: "saki-ire saki-dashi" },
          ],
          options: [
            { id: "a", label: { id: "yang masuk lebih dulu", en: "items that arrived first" } },
            { id: "b", label: { id: "yang paling baru datang", en: "newest arrivals" } },
            { id: "c", label: { id: "yang bungkusnya paling besar", en: "largest packages" } },
            { id: "d", label: { id: "yang harganya paling murah", en: "cheapest items" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "先入れ先出し (First-In, First-Out) mencegah bahan melewati tanggal kedaluwarsa dengan memakai stok lama terlebih dahulu.",
            en: "First-In, First-Out prevents ingredients from expiring by using older stock before newer deliveries.",
          },
        },
        {
          id: "exam-ssw-food-q8",
          type: "vocab",
          prompt: {
            id: "Mengapa talenan dan pisau untuk bahan mentah dan bahan matang harus dipisahkan?",
            en: "Why must cutting boards and knives for raw and cooked foods be kept separate?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "untuk mencegah kontaminasi silang (交差汚染)",
                en: "to prevent cross-contamination (交差汚染)",
              },
            },
            {
              id: "b",
              label: {
                id: "supaya meja terlihat lebih berwarna",
                en: "to make the table look more colorful",
              },
            },
            {
              id: "c",
              label: {
                id: "agar pisau tidak perlu dicuci",
                en: "so knives never need washing",
              },
            },
            {
              id: "d",
              label: {
                id: "untuk mempercepat pendinginan ruangan",
                en: "to cool the room faster",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Pemisahan alat mencegah bakteri dari bahan mentah berpindah ke makanan siap santap (交差汚染 / cross-contamination).",
            en: "Separating utensils stops bacteria from raw foods from contaminating ready-to-eat items (cross-contamination).",
          },
        },
      ],
    },
    {
      id: "exam-ssw-food-sec-scenarios",
      title: {
        id: "Skenario Kerja Singkat",
        en: "Short Workplace Scenarios",
      },
      kind: "reading",
      timeLimitSec: 360,
      allowFlag: true,
      questions: [
        {
          id: "exam-ssw-food-q9",
          type: "reading",
          prompt: {
            id: "Saat memeriksa konveyor, Anda melihat sekrup kecil terjatuh di dekat produk yang sedang dikemas. Apa langkah pertama yang harus dilakukan?",
            en: "While inspecting the conveyor, you see a small screw fall near products being packed. What is your first action?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "hentikan lini produksi dan segera lapor ke leader/supervisor",
                en: "stop the production line and immediately notify your supervisor",
              },
            },
            {
              id: "b",
              label: {
                id: "biarkan konveyor berjalan sampai jam istirahat",
                en: "let the line keep running until break time",
              },
            },
            {
              id: "c",
              label: {
                id: "tutup sekrup dengan kardus kosong",
                en: "hide the screw under an empty box",
              },
            },
            {
              id: "d",
              label: {
                id: "lanjutkan pengepakan tanpa memeriksa produk sekitar",
                en: "continue packing without checking nearby products",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Hentikan lini segera agar produk tidak terkontaminasi benda asing, lalu laporkan untuk pemeriksaan menyeluruh.",
            en: "Stop the line immediately to prevent foreign-matter contamination and alert your supervisor for inspection.",
          },
        },
        {
          id: "exam-ssw-food-q10",
          type: "reading",
          prompt: {
            id: "Baca catatan shift:\n「Aラインの機械を そうじする ときは、かならず でんげんを きってから してください。」\nApa yang wajib dilakukan sebelum membersihkan mesin lini A?",
            en: "Read the shift note:\n'When cleaning the Line A machine, always turn off the power first.'\nWhat must you do before cleaning the Line A machine?",
          },
          options: [
            { id: "a", label: { id: "mematikan daya listrik mesin", en: "turn off the machine's power" } },
            { id: "b", label: { id: "menaikkan kecepatan konveyor", en: "increase conveyor speed" } },
            { id: "c", label: { id: "menambah bahan baku baru", en: "add fresh raw ingredients" } },
            { id: "d", label: { id: "membuka pintu freezer", en: "open the freezer door" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "でんげんを きってから berarti 'setelah mematikan sumber listrik', untuk keselamatan kerja (mencegah tangan terjepit atau tersengat).",
            en: "でんげんを きってから means 'after turning off the power', preventing injury during cleaning.",
          },
        },
        {
          id: "exam-ssw-food-q11",
          type: "reading",
          prompt: {
            id: "Suhu ruang pendingin tercatat 12°C padahal standar kerja maksimal 5°C. Tindakan yang benar adalah...",
            en: "The chiller thermometer reads 12°C, while the standard limit is 5°C max. What is the correct action?",
          },
          options: [
            {
              id: "a",
              label: {
                id: "catat anomali suhu dan segera laporkan ke atasan untuk pengecekan produk",
                en: "record the temperature deviation and report it immediately for product check",
              },
            },
            {
              id: "b",
              label: {
                id: "ubah angka catatan agar tertulis 5°C",
                en: "alter the log sheet to say 5°C",
              },
            },
            {
              id: "c",
              label: {
                id: "tunggu sampai akhir minggu",
                en: "wait until the end of the week",
              },
            },
            {
              id: "d",
              label: {
                id: "matikan termometer",
                en: "turn off the thermometer",
              },
            },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Penyimpangan suhu dapat merusak keamanan pangan. Catat data asli dan laporkan segera sesuai prinsip 報連相 (Hou-Ren-Sou).",
            en: "Temperature deviations threaten food safety. Record real data and report immediately following Hou-Ren-Sou.",
          },
        },
      ],
    },
    {
      id: "exam-ssw-food-sec-listening",
      title: {
        id: "Listening / Instruksi Kerja (Audio Ditunda)",
        en: "Listening / Workplace Instructions (Audio Deferred)",
      },
      kind: "listening",
      timeLimitSec: 300,
      allowFlag: true,
      questions: [
        {
          id: "exam-ssw-food-q12",
          type: "listening",
          prompt: {
            id: "Menurut instruksi pemimpin tim, apa yang harus dilakukan pekerja setelah selesai mencuci tangan?",
            en: "According to the team leader's instruction, what must workers do after washing their hands?",
          },
          options: [
            { id: "a", label: { id: "menyemprotkan disinfektan alkohol", en: "spray alcohol disinfectant" } },
            { id: "b", label: { id: "keluar dari gedung", en: "leave the building" } },
            { id: "c", label: { id: "makan siang di lini kerja", en: "eat lunch on the work line" } },
            { id: "d", label: { id: "melepas masker", en: "remove their mask" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "リーダー meminta agar setelah cuci tangan menggunakan sabun, pekerja melakukan disinfeksi alkohol (アルコール しょうどく).",
            en: "The leader instructs workers to apply alcohol disinfectant after washing hands with soap.",
          },
          audio: {
            transcript: {
              id: "リーダー: てを せっけんで よく あらった あと、かならず アルコール しょうどくを してください。",
              en: "Leader: After washing your hands thoroughly with soap, be sure to use alcohol disinfectant.",
            },
          },
        },
        {
          id: "exam-ssw-food-q13",
          type: "listening",
          prompt: {
            id: "Ke mana kotak produk yang sudah diberi label tanggal harus dipindahkan?",
            en: "Where should the date-labeled product boxes be moved?",
          },
          options: [
            { id: "a", label: { id: "ke ruang pendingin (れいぞうしつ)", en: "to the chilled room (reizou-shitsu)" } },
            { id: "b", label: { id: "ke ruang ganti", en: "to the locker room" } },
            { id: "c", label: { id: "ke tempat parkir", en: "to the parking lot" } },
            { id: "d", label: { id: "ke meja resepsionis", en: "to the reception desk" } },
          ],
          answerOptionId: "a",
          explanation: {
            id: "Instruksi menyebut kotak berlabel dipindahkan ke れいぞうしつ (ruang pendingin).",
            en: "The instruction asks to move the labeled boxes into れいぞうしつ (the chilled room).",
          },
          audio: {
            transcript: {
              id: "A: ひづけラベルを はった はこは どこに おきますか。\nB: すぐ れいぞうしつ に はこんでください。",
              en: "A: Where should I put the boxes with date labels?\nB: Please carry them to the chilled room right away.",
            },
          },
        },
      ],
    },
  ],
};
