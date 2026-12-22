import type { ChoukaiEntry, TokenSegment } from "@/lib/content/schema";

const seg = (
  surface: string,
  romaji?: string,
  reading?: string,
  refId?: string,
): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
  ...(refId ? { refId } : {}),
});

/**
 * Bundled Stage 0 (n5-s0) listening clips backed by multi-voice edge-tts MP3s
 * generated via `scripts/generate-stage0-audio.py`.
 */
export const CHOUKAI_N5_S0: readonly ChoukaiEntry[] = [
  {
    id: "choukai-n5-s0-u01-rhythm-greetings",
    title: {
      id: "Ritme Vokal Panjang & Salam Hari Pertama",
      en: "Long Vowels & Day-One Greetings",
    },
    context: {
      id: "Siti memperkenalkan cara menyapa nenek dan bibi di sekitar asrama, lalu Raka menirukan salam dan bunyi panjangnya.",
      en: "Siti introduces greeting an aunt and grandmother near the dorm, and Raka practices the greetings and long vowels.",
    },
    jlptLevel: "N5",
    segments: [
      seg("シティ: "),
      seg("こんにちは。", "konnichiwa."),
      seg("ラカさん、", "Raka-san,"),
      seg("おばあさん", "obaasan", undefined, "vocab-n5-obaasan"),
      seg("と", "to"),
      seg("おばさん", "obasan", undefined, "vocab-n5-obasan"),
      seg("は", "wa"),
      seg("おと", "oto"),
      seg("が", "ga"),
      seg("ちがいます。", "chigaimasu."),
      seg(" ラカ: "),
      seg("すみません、", "sumimasen,"),
      seg("もう", "mou"),
      seg("いちど", "ichido"),
      seg("おねがいします。", "onegaishimasu.", undefined, "vocab-n5-onegaishimasu"),
      seg(" シティ: "),
      seg("おばあさん", "obaasan", undefined, "vocab-n5-obaasan"),
      seg("は", "wa"),
      seg("ながい", "nagai"),
      seg("「あ」", "a"),
      seg("です。", "desu."),
      seg("はい、", "hai,"),
      seg("よく", "yoku"),
      seg("できました。", "dekimashita."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s0-u01-rhythm-greetings.mp3",
      durationSec: 16,
      transcript: {
        id: "Siti: Selamat siang. Raka, obaasan (nenek) dan obasan (bibi) bunyinya berbeda. Raka: Maaf, boleh diulangi sekali lagi? Siti: Obaasan memakai bunyi 'a' yang panjang. Ya, bagus sekali!",
        en: "Siti: Hello. Raka, obaasan (grandmother) and obasan (aunt) sound different. Raka: Excuse me, once more please? Siti: Obaasan has a long 'a'. Yes, well done!",
      },
    },
    ttsScript: {
      text: "こんにちは。ラカさん、おばあさんとおばさんはおとがちがいます。すみません、もういちどおねがいします。おばあさんはながい「あ」です。はい、よくできました。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s0-u01-q1",
        type: "listening",
        prompt: {
          id: "Dalam audio, kata mana yang dijelaskan Siti memiliki vokal 'a' panjang?",
          en: "In the audio, which word does Siti explain has a long 'a' vowel?",
        },
        options: [
          { id: "a", label: { id: "おばさん (bibi)", en: "おばさん (aunt)" } },
          { id: "b", label: { id: "おばあさん (nenek)", en: "おばあさん (grandmother)" } },
          { id: "c", label: { id: "おじさん (paman)", en: "おじさん (uncle)" } },
          { id: "d", label: { id: "きっぷ (tiket)", en: "きっぷ (ticket)" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Siti menegaskan bahwa おばあさん (obaasan) memakai bunyi 'a' panjang yang berarti 'nenek', berbeda dengan おばさん (obasan) yang berarti 'bibi'.",
          en: "Siti emphasizes that おばあさん (obaasan) has a long 'a' and means 'grandmother', unlike おばさん (obasan) which means 'aunt'.",
        },
        refIds: ["vocab-n5-obaasan", "vocab-n5-obasan"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s0-u02-hiragana-words",
    title: {
      id: "Dengar & Pilih Kata Hiragana Dasar",
      en: "Listen & Catch Basic Hiragana Words",
    },
    context: {
      id: "Haruka bercerita tentang cuaca sore ini dan barang yang dibawanya pulang ke rumah.",
      en: "Haruka talks about this afternoon's weather and what she is carrying home.",
    },
    jlptLevel: "N5",
    segments: [
      seg("はるか: "),
      seg("きょう", "kyou"),
      seg("は", "wa"),
      seg("あめ", "ame", undefined, "vocab-n5-ame"),
      seg("です。", "desu."),
      seg("だから、", "dakara,"),
      seg("かさ", "kasa", undefined, "vocab-n5-kasa"),
      seg("を", "o"),
      seg("もちます。", "mochimasu."),
      seg("スーパー", "suupaa"),
      seg("で", "de"),
      seg("りんご", "ringo", undefined, "vocab-n5-ringo"),
      seg("と", "to"),
      seg("おちゃ", "ocha", undefined, "vocab-n5-ocha"),
      seg("を", "o"),
      seg("かいました。", "kaimashita."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s0-u02-hiragana-words.mp3",
      durationSec: 12,
      transcript: {
        id: "Haruka: Hari ini hujan. Jadi saya membawa payung. Di supermarket saya membeli apel dan teh.",
        en: "Haruka: It's raining today. So I'm carrying an umbrella. I bought apples and tea at the supermarket.",
      },
    },
    ttsScript: {
      text: "きょうはあめです。だから、かさをもちます。スーパーでりんごとおちゃをかいました。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s0-u02-q1",
        type: "listening",
        prompt: {
          id: "Apa saja dua barang yang dibeli Haruka di supermarket?",
          en: "Which two items did Haruka buy at the supermarket?",
        },
        options: [
          { id: "a", label: { id: "いぬ dan ねこ", en: "いぬ and ねこ" } },
          { id: "b", label: { id: "りんご dan おちゃ", en: "りんご and おちゃ" } },
          { id: "c", label: { id: "さかな dan にく", en: "さかな and にく" } },
          { id: "d", label: { id: "やさい dan たまご", en: "やさい and たまご" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Haruka menyebut スーパーで りんご と おちゃ を かいました (membeli apel dan teh di supermarket). Kata あめ (hujan) dan かさ (payung) adalah alasan membawa payung, bukan barang belanjaan.",
          en: "Haruka says she bought りんご (apples) and おちゃ (tea) at the supermarket.",
        },
        refIds: ["vocab-n5-ringo", "vocab-n5-ocha"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s0-u03-combos-particles",
    title: {
      id: "Bunyi Gabungan & Partikel は・へ・を",
      en: "Combo Sounds & Particles は・へ・を",
    },
    context: {
      id: "Kenji memberi tahu rencana perjalanan singkat dari stasiun naik kereta listrik.",
      en: "Kenji describes a short trip from the station by train.",
    },
    jlptLevel: "N5",
    segments: [
      seg("ケンジ: "),
      seg("ラカさん、", "Raka-san,"),
      seg("わたしは", "watashi wa"),
      seg("でんしゃ", "densha", undefined, "vocab-n5-densha"),
      seg("で", "de"),
      seg("としょかん", "toshokan", undefined, "vocab-n5-toshokan"),
      seg("へ", "e"),
      seg("いきます。", "ikimasu."),
      seg("かばん", "kaban", undefined, "vocab-n5-kaban"),
      seg("に", "ni"),
      seg("じしょ", "jisho", undefined, "vocab-n5-jisho"),
      seg("と", "to"),
      seg("しゃしん", "shashin", undefined, "vocab-n5-shashin"),
      seg("を", "o"),
      seg("いれました。", "iremashita."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s0-u03-combos-particles.mp3",
      durationSec: 13,
      transcript: {
        id: "Kenji: Raka, saya pergi ke perpustakaan naik kereta. Di dalam tas saya masukkan kamus dan foto.",
        en: "Kenji: Raka, I'm going to the library by train. I put a dictionary and a photo in my bag.",
      },
    },
    ttsScript: {
      text: "ラカさん、わたしはでんしゃでとしょかんへいきます。かばんにじしょとしゃしんをいれました。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s0-u03-q1",
        type: "listening",
        prompt: {
          id: "Bagaimana partikel arah pada kalimat 「としょかんへ いきます」 diucapkan dalam audio?",
          en: "How is the direction particle in 「としょかんへ いきます」 pronounced in the audio?",
        },
        options: [
          { id: "a", label: { id: "he", en: "he" } },
          { id: "b", label: { id: "e", en: "e" } },
          { id: "c", label: { id: "wa", en: "wa" } },
          { id: "d", label: { id: "o", en: "o" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Saat berfungsi sebagai partikel arah, へ selalu dibaca 'e' (bukan 'he'). Sementara は dibaca 'wa' dan を dibaca 'o'.",
          en: "As a direction particle, へ is always pronounced 'e' (not 'he'). は is 'wa' and を is 'o'.",
        },
        refIds: ["vocab-n5-toshokan", "vocab-n5-densha"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s0-u04-konbini-loanwords",
    title: {
      id: "Pesan Kata Serapan di Kedai Miki",
      en: "Ordering Loanword Items at Miki's Shop",
    },
    context: {
      id: "Raka memesan sarapan cepat berupa roti, kopi, dan pisang di kedai milik Miki.",
      en: "Raka orders a quick breakfast of bread, coffee, and a banana at Miki's shop.",
    },
    jlptLevel: "N5",
    segments: [
      seg("ミキ: "),
      seg("いらっしゃいませ。", "irasshaimase.", undefined, "vocab-n5-irasshaimase"),
      seg(" ラカ: "),
      seg("すみません、", "sumimasen,", undefined, "vocab-n5-sumimasen"),
      seg("コーヒー", "koohii", undefined, "vocab-n5-koohii"),
      seg("と", "to"),
      seg("パン", "pan", undefined, "vocab-n5-pan"),
      seg("と", "to"),
      seg("バナナ", "banana", undefined, "vocab-n5-banana"),
      seg("を", "o"),
      seg("ください。", "kudasai."),
      seg(" ミキ: "),
      seg("はい、", "hai,", undefined, "vocab-n5-hai"),
      seg("ありがとうございます。", "arigatou gozaimasu."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s0-u04-konbini-loanwords.mp3",
      durationSec: 12,
      transcript: {
        id: "Miki: Selamat datang. Raka: Permisi, minta kopi, roti, dan pisang. Miki: Baik, terima kasih banyak.",
        en: "Miki: Welcome. Raka: Excuse me, coffee, bread, and a banana please. Miki: Sure, thank you very much.",
      },
    },
    ttsScript: {
      text: "いらっしゃいませ。すみません、コーヒーとパンとバナナをください。はい、ありがとうございます。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s0-u04-q1",
        type: "listening",
        prompt: {
          id: "Mana urutan pesanan Raka yang benar?",
          en: "Which matches Raka's order?",
        },
        options: [
          { id: "a", label: { id: "ジュース, ラーメン, バナナ", en: "ジュース, ラーメン, バナナ" } },
          { id: "b", label: { id: "コーヒー, パン, バナナ", en: "コーヒー, パン, バナナ" } },
          { id: "c", label: { id: "コーヒー, ノート, ペン", en: "コーヒー, ノート, ペン" } },
          { id: "d", label: { id: "パン, ジュース, タオル", en: "パン, ジュース, タオル" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Raka memesan コーヒー (kopi), パン (roti), dan バナナ (pisang). Perhatikan tanda panjang ー pada コーヒー (koohii) yang memanjangkan bunyi 'o' dan 'i'.",
          en: "Raka orders コーヒー (coffee), パン (bread), and バナナ (banana).",
        },
        refIds: ["vocab-n5-koohii", "vocab-n5-pan", "vocab-n5-banana"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
  {
    id: "choukai-n5-s0-r01-script-check",
    title: {
      id: "Cek Dengar Cepat Stage 0",
      en: "Stage 0 Quick Listening Check",
    },
    context: {
      id: "Latihan gabungan: dengarkan perbedaan きっぷ (tiket) vs きって (prangko) dan satu lokasi katakana.",
      en: "Mixed check: catch the difference between きっぷ (ticket) vs きって (stamp) and one katakana place.",
    },
    jlptLevel: "N5",
    segments: [
      seg("シティ: "),
      seg("ラカさん、", "Raka-san,"),
      seg("コンビニ", "konbini", undefined, "vocab-n5-konbini"),
      seg("で", "de"),
      seg("きって", "kitte", undefined, "vocab-n5-kitte"),
      seg("を", "o"),
      seg("かいましたか。", "kaimashita ka."),
      seg(" ラカ: "),
      seg("いいえ、", "iie,", undefined, "vocab-n5-iie"),
      seg("きって", "kitte", undefined, "vocab-n5-kitte"),
      seg("じゃないです。", "ja nai desu."),
      seg("えき", "eki"),
      seg("で", "de"),
      seg("きっぷ", "kippu", undefined, "vocab-n5-kippu"),
      seg("を", "o"),
      seg("かいました。", "kaimashita."),
    ],
    audio: {
      url: "/audio/choukai-n5/choukai-n5-s0-r01-script-check.mp3",
      durationSec: 12,
      transcript: {
        id: "Siti: Raka, apakah kamu membeli prangko di konbini? Raka: Tidak, bukan prangko. Saya membeli tiket di stasiun.",
        en: "Siti: Raka, did you buy a stamp at the convenience store? Raka: No, not a stamp. I bought a ticket at the station.",
      },
    },
    ttsScript: {
      text: "ラカさん、コンビニできってをかいましたか。いいえ、きってじゃないです。えきできっぷをかいました。",
      rate: 0.9,
    },
    questions: [
      {
        id: "choukai-n5-s0-r01-q1",
        type: "listening",
        prompt: {
          id: "Apa yang sebenarnya dibeli Raka menurut audio?",
          en: "What did Raka actually buy according to the audio?",
        },
        options: [
          { id: "a", label: { id: "きって (prangko) di konbini", en: "きって (stamp) at the konbini" } },
          { id: "b", label: { id: "きっぷ (tiket) di stasiun", en: "きっぷ (ticket) at the station" } },
          { id: "c", label: { id: "コーヒー (kopi) di konbini", en: "コーヒー (coffee) at the konbini" } },
          { id: "d", label: { id: "ざっし (majalah) di stasiun", en: "ざっし (magazine) at the station" } },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Raka menolak きって (prangko) dan mengatakan えきで きっぷを かいました (membeli tiket di stasiun). Keduanya memakai sokuon っ, perbedaannya ada pada konsonan akhir て vs ぷ.",
          en: "Raka says he did not buy きって (stamp); he bought きっぷ (ticket) at the station.",
        },
        refIds: ["vocab-n5-kitte", "vocab-n5-kippu", "vocab-n5-konbini"],
      },
    ],
    tier: "free",
    sourceType: "original",
  },
];
