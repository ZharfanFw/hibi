import type { VocabOverlayMap } from "@/lib/content/vocab-overlay";

/**
 * Curated Indonesian/English overlay for Stage 0 (n5-s0) vocabulary.
 * Covers mora/long-vowel/sokuon contrasts, greetings, pure hiragana,
 * dakuten/handakuten/yoon combos, and katakana loanwords.
 * Original JMdict provenance is preserved by `applyVocabOverlay`.
 */
export const VOCAB_N5_OVERLAY_S0: VocabOverlayMap = {
  // ── n5-s0-u01-sounds-rhythm (17 core) ──────────────────────────────────
  "vocab-n5-obasan": {
    meaning: { id: "bibi, tante", en: "aunt, middle-aged woman" },
    examples: [
      {
        segments: [
          { surface: "おばさん", romaji: "obasan" },
          { surface: "に", romaji: "ni" },
          { surface: "あいさつ", romaji: "aisatsu" },
          { surface: "します。", romaji: "shimasu." },
        ],
        translation: {
          id: "Saya menyapa bibi.",
          en: "I greet my aunt.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-obaasan": {
    meaning: { id: "nenek", en: "grandmother, elderly woman" },
    examples: [
      {
        segments: [
          { surface: "はるかさんの", romaji: "Haruka-san no" },
          { surface: "おばあさん", romaji: "obaasan" },
          { surface: "は", romaji: "wa" },
          { surface: "元気", reading: "げんき", romaji: "genki" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Neneknya Haruka sehat.",
          en: "Haruka's grandmother is healthy.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ojisan": {
    meaning: { id: "paman, om", en: "uncle, middle-aged man" },
    examples: [
      {
        segments: [
          { surface: "おじさん", romaji: "ojisan" },
          { surface: "は", romaji: "wa" },
          { surface: "東京", reading: "とうきょう", romaji: "Toukyou" },
          { surface: "に", romaji: "ni" },
          { surface: "住んでいます。", reading: "すんでいます。", romaji: "sunde imasu." },
        ],
        translation: {
          id: "Paman tinggal di Tokyo.",
          en: "My uncle lives in Tokyo.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ojiisan": {
    meaning: { id: "kakek", en: "grandfather, elderly man" },
    examples: [
      {
        segments: [
          { surface: "おじいさん", romaji: "ojiisan" },
          { surface: "は", romaji: "wa" },
          { surface: "毎朝", reading: "まいあさ", romaji: "maiasa" },
          { surface: "公園", reading: "こうえん", romaji: "kouen" },
          { surface: "を", romaji: "o" },
          { surface: "歩きます。", reading: "あるきます。", romaji: "arukimasu." },
        ],
        translation: {
          id: "Kakek berjalan kaki di taman setiap pagi.",
          en: "Grandfather walks in the park every morning.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kippu": {
    meaning: { id: "tiket (kereta/bus)", en: "ticket (transit)" },
    examples: [
      {
        segments: [
          { surface: "ラカさんは", romaji: "Raka-san wa" },
          { surface: "駅", reading: "えき", romaji: "eki" },
          { surface: "で", romaji: "de" },
          { surface: "切符", reading: "きっぷ", romaji: "kippu" },
          { surface: "を", romaji: "o" },
          { surface: "買いました。", reading: "かいました。", romaji: "kaimashita." },
        ],
        translation: {
          id: "Raka membeli tiket di stasiun.",
          en: "Raka bought a ticket at the station.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kitte": {
    meaning: { id: "prangko", en: "postage stamp" },
    examples: [
      {
        segments: [
          { surface: "手紙", reading: "てがみ", romaji: "tegami" },
          { surface: "に", romaji: "ni" },
          { surface: "切手", reading: "きって", romaji: "kitte" },
          { surface: "を", romaji: "o" },
          { surface: "はります。", romaji: "harimasu." },
        ],
        translation: {
          id: "Saya menempel prangko di surat.",
          en: "I put a stamp on the letter.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-konnichiwa": {
    meaning: { id: "selamat siang, halo", en: "hello, good afternoon" },
    examples: [
      {
        segments: [
          { surface: "こんにちは、", romaji: "konnichiwa," },
          { surface: "シティさん。", romaji: "Siti-san." },
          { surface: "元気", reading: "げんき", romaji: "genki" },
          { surface: "ですか。", romaji: "desu ka." },
        ],
        translation: {
          id: "Halo, Siti. Apa kabar?",
          en: "Hello, Siti. How are you?",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-konbanwa": {
    meaning: { id: "selamat malam (sapaan)", en: "good evening" },
    examples: [
      {
        segments: [
          { surface: "こんばんは、", romaji: "konbanwa," },
          { surface: "ミキさん。", romaji: "Miki-san." },
          { surface: "今日", reading: "きょう", romaji: "kyou" },
          { surface: "は", romaji: "wa" },
          { surface: "涼しい", reading: "すずしい", romaji: "suzushii" },
          { surface: "ですね。", romaji: "desu ne." },
        ],
        translation: {
          id: "Selamat malam, Miki. Hari ini sejuk, ya.",
          en: "Good evening, Miki. It's cool today, isn't it.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-sayounara": {
    meaning: { id: "selamat tinggal, sampai jumpa", en: "goodbye" },
    examples: [
      {
        segments: [
          { surface: "ケンジさん、", romaji: "Kenji-san," },
          { surface: "さようなら。", romaji: "sayounara." },
          { surface: "また", romaji: "mata" },
          { surface: "来週。", reading: "らいしゅう。", romaji: "raishuu." },
        ],
        translation: {
          id: "Sampai jumpa, Kenji. Ketemu lagi minggu depan.",
          en: "Goodbye, Kenji. See you next week.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-oyasuminasai": {
    meaning: { id: "selamat tidur", en: "good night" },
    examples: [
      {
        segments: [
          { surface: "もう", romaji: "mou" },
          { surface: "遅い", reading: "おそい", romaji: "osoi" },
          { surface: "ですね。", romaji: "desu ne." },
          { surface: "おやすみなさい。", romaji: "oyasuminasai." },
        ],
        translation: {
          id: "Sudah larut, ya. Selamat tidur.",
          en: "It's late already. Good night.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-sumimasen": {
    meaning: { id: "permisi, maaf", en: "excuse me, sorry" },
    examples: [
      {
        segments: [
          { surface: "すみません、", romaji: "sumimasen," },
          { surface: "メニューを", romaji: "menyuu o" },
          { surface: "見せて", reading: "みせて", romaji: "misete" },
          { surface: "ください。", romaji: "kudasai." },
        ],
        translation: {
          id: "Permisi, boleh lihat menunya?",
          en: "Excuse me, could I see the menu?",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-onegaishimasu": {
    meaning: { id: "tolong, mohon bantuannya", en: "please" },
    examples: [
      {
        segments: [
          { surface: "お水", reading: "おみず", romaji: "omizu" },
          { surface: "を", romaji: "o" },
          { surface: "お願いします。", reading: "おねがいします。", romaji: "onegaishimasu." },
        ],
        translation: {
          id: "Tolong minta air putih.",
          en: "Water, please.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-hai": {
    meaning: { id: "ya, baik", en: "yes" },
    examples: [
      {
        segments: [
          { surface: "はい、", romaji: "hai," },
          { surface: "分かりました。", reading: "わかりました。", romaji: "wakarimashita." },
        ],
        translation: {
          id: "Baik, saya mengerti.",
          en: "Yes, I understand.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-iie": {
    meaning: { id: "tidak, bukan", en: "no" },
    examples: [
      {
        segments: [
          { surface: "いいえ、", romaji: "iie," },
          { surface: "まだ", romaji: "mada" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Tidak, belum.",
          en: "No, not yet.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-itadakimasu": {
    meaning: { id: "selamat makan (sebelum makan)", en: "thank you for the meal (before eating)" },
    examples: [
      {
        segments: [
          { surface: "いただきます。", romaji: "itadakimasu." },
          { surface: "あたたかくて", romaji: "atatakakute" },
          { surface: "おいしい", romaji: "oishii" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Selamat makan. Hangat dan enak sekali.",
          en: "Let's eat. It's warm and delicious.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-gochisousama": {
    meaning: { id: "terima kasih atas makanannya (sesudah makan)", en: "thank you for the meal (after eating)" },
    examples: [
      {
        segments: [
          { surface: "ごちそうさま", romaji: "gochisousama" },
          { surface: "でした。", romaji: "deshita." },
          { surface: "とても", romaji: "totemo" },
          { surface: "おいしかったです。", romaji: "oishikatta desu." },
        ],
        translation: {
          id: "Terima kasih atas hidangannya. Enak sekali.",
          en: "Thank you for the meal. It was delicious.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-irasshaimase": {
    meaning: { id: "selamat datang (sapaan staf toko)", en: "welcome (to a shop)" },
    examples: [
      {
        segments: [
          { surface: "いらっしゃいませ。", romaji: "irasshaimase." },
          { surface: "何名様", reading: "なんめいさま", romaji: "nanmeisama" },
          { surface: "ですか。", romaji: "desu ka." },
        ],
        translation: {
          id: "Selamat datang. Untuk berapa orang?",
          en: "Welcome. How many people in your party?",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },

  // ── n5-s0-u02-hiragana-core (19 core) ──────────────────────────────────
  "vocab-n5-inu": {
    meaning: { id: "anjing", en: "dog" },
    examples: [
      {
        segments: [
          { surface: "公園", reading: "こうえん", romaji: "kouen" },
          { surface: "に", romaji: "ni" },
          { surface: "小さい", reading: "ちいさい", romaji: "chiisai" },
          { surface: "いぬ", romaji: "inu" },
          { surface: "が", romaji: "ga" },
          { surface: "います。", romaji: "imasu." },
        ],
        translation: {
          id: "Ada anjing kecil di taman.",
          en: "There is a small dog in the park.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-neko": {
    meaning: { id: "kucing", en: "cat" },
    examples: [
      {
        segments: [
          { surface: "ミキさんの", romaji: "Miki-san no" },
          { surface: "みせ", romaji: "mise" },
          { surface: "の", romaji: "no" },
          { surface: "まえ", romaji: "mae" },
          { surface: "に", romaji: "ni" },
          { surface: "ねこ", romaji: "neko" },
          { surface: "が", romaji: "ga" },
          { surface: "ねています。", romaji: "nete imasu." },
        ],
        translation: {
          id: "Ada kucing sedang tidur di depan kedai Miki.",
          en: "A cat is sleeping in front of Miki's shop.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-yama": {
    meaning: { id: "gunung", en: "mountain" },
    examples: [
      {
        segments: [
          { surface: "まどから", romaji: "mado kara" },
          { surface: "たかい", romaji: "takai" },
          { surface: "やま", romaji: "yama" },
          { surface: "が", romaji: "ga" },
          { surface: "みえます。", romaji: "miemasu." },
        ],
        translation: {
          id: "Dari jendela terlihat gunung yang tinggi.",
          en: "A tall mountain is visible from the window.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kawa": {
    meaning: { id: "sungai", en: "river" },
    examples: [
      {
        segments: [
          { surface: "この", romaji: "kono" },
          { surface: "まち", romaji: "machi" },
          { surface: "に", romaji: "ni" },
          { surface: "きれいな", romaji: "kirei na" },
          { surface: "かわ", romaji: "kawa" },
          { surface: "が", romaji: "ga" },
          { surface: "あります。", romaji: "arimasu." },
        ],
        translation: {
          id: "Di kota ini ada sungai yang bersih.",
          en: "There is a clean river in this town.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-sora": {
    meaning: { id: "langit", en: "sky" },
    examples: [
      {
        segments: [
          { surface: "きょう", romaji: "kyou" },
          { surface: "の", romaji: "no" },
          { surface: "そら", romaji: "sora" },
          { surface: "は", romaji: "wa" },
          { surface: "あおい", romaji: "aoi" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Langit hari ini biru cerah.",
          en: "The sky is blue today.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ame": {
    meaning: { id: "hujan", en: "rain" },
    examples: [
      {
        segments: [
          { surface: "あした", romaji: "ashita" },
          { surface: "は", romaji: "wa" },
          { surface: "あめ", romaji: "ame" },
          { surface: "が", romaji: "ga" },
          { surface: "ふります。", romaji: "furimasu." },
        ],
        translation: {
          id: "Besok akan turun hujan.",
          en: "It will rain tomorrow.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-yuki": {
    meaning: { id: "salju", en: "snow" },
    examples: [
      {
        segments: [
          { surface: "ラカさんは", romaji: "Raka-san wa" },
          { surface: "はじめて", romaji: "hajimete" },
          { surface: "ゆき", romaji: "yuki" },
          { surface: "を", romaji: "o" },
          { surface: "みました。", romaji: "mimashita." },
        ],
        translation: {
          id: "Raka melihat salju untuk pertama kalinya.",
          en: "Raka saw snow for the first time.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kasa": {
    meaning: { id: "payung", en: "umbrella" },
    examples: [
      {
        segments: [
          { surface: "あめ", romaji: "ame" },
          { surface: "ですから、", romaji: "desu kara," },
          { surface: "かさ", romaji: "kasa" },
          { surface: "を", romaji: "o" },
          { surface: "もちます。", romaji: "mochimasu." },
        ],
        translation: {
          id: "Karena hujan, saya membawa payung.",
          en: "Since it's raining, I'll bring an umbrella.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kutsu": {
    meaning: { id: "sepatu", en: "shoes" },
    examples: [
      {
        segments: [
          { surface: "げんかん", romaji: "genkan" },
          { surface: "で", romaji: "de" },
          { surface: "くつ", romaji: "kutsu" },
          { surface: "を", romaji: "o" },
          { surface: "ぬぎます。", romaji: "nugimasu." },
        ],
        translation: {
          id: "Di teras masuk rumah, saya melepas sepatu.",
          en: "I take off my shoes at the entryway.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-sakana": {
    meaning: { id: "ikan", en: "fish" },
    examples: [
      {
        segments: [
          { surface: "シティさんは", romaji: "Siti-san wa" },
          { surface: "さかな", romaji: "sakana" },
          { surface: "が", romaji: "ga" },
          { surface: "すき", romaji: "suki" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Siti suka ikan.",
          en: "Siti likes fish.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-tori": {
    meaning: { id: "burung", en: "bird" },
    examples: [
      {
        segments: [
          { surface: "そら", romaji: "sora" },
          { surface: "に", romaji: "ni" },
          { surface: "しろい", romaji: "shiroi" },
          { surface: "とり", romaji: "tori" },
          { surface: "が", romaji: "ga" },
          { surface: "います。", romaji: "imasu." },
        ],
        translation: {
          id: "Ada burung putih di langit.",
          en: "There is a white bird in the sky.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-niku": {
    meaning: { id: "daging", en: "meat" },
    examples: [
      {
        segments: [
          { surface: "スーパー", romaji: "suupaa" },
          { surface: "で", romaji: "de" },
          { surface: "にく", romaji: "niku" },
          { surface: "と", romaji: "to" },
          { surface: "やさい", romaji: "yasai" },
          { surface: "を", romaji: "o" },
          { surface: "かいました。", romaji: "kaimashita." },
        ],
        translation: {
          id: "Saya membeli daging dan sayur di supermarket.",
          en: "I bought meat and vegetables at the supermarket.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-tamago": {
    meaning: { id: "telur", en: "egg" },
    examples: [
      {
        segments: [
          { surface: "あさ", romaji: "asa" },
          { surface: "、", romaji: "," },
          { surface: "たまご", romaji: "tamago" },
          { surface: "を", romaji: "o" },
          { surface: "たべました。", romaji: "tabemashita." },
        ],
        translation: {
          id: "Pagi ini saya makan telur.",
          en: "I ate eggs this morning.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-yasai": {
    meaning: { id: "sayuran", en: "vegetables" },
    examples: [
      {
        segments: [
          { surface: "まいにち", romaji: "mainichi" },
          { surface: "やさい", romaji: "yasai" },
          { surface: "を", romaji: "o" },
          { surface: "たべます。", romaji: "tabemasu." },
        ],
        translation: {
          id: "Saya makan sayuran setiap hari.",
          en: "I eat vegetables every day.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kudamono": {
    meaning: { id: "buah-buahan", en: "fruit" },
    examples: [
      {
        segments: [
          { surface: "くだもの", romaji: "kudamono" },
          { surface: "は", romaji: "wa" },
          { surface: "あまくて", romaji: "amakute" },
          { surface: "おいしい", romaji: "oishii" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Buah-buahan itu manis dan enak.",
          en: "The fruit is sweet and delicious.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ringo": {
    meaning: { id: "apel", en: "apple" },
    examples: [
      {
        segments: [
          { surface: "あかい", romaji: "akai" },
          { surface: "りんご", romaji: "ringo" },
          { surface: "を", romaji: "o" },
          { surface: "ふたつ", romaji: "futatsu" },
          { surface: "ください。", romaji: "kudasai." },
        ],
        translation: {
          id: "Tolong dua buah apel merah.",
          en: "Two red apples, please.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ocha": {
    meaning: { id: "teh (hijau)", en: "tea, green tea" },
    examples: [
      {
        segments: [
          { surface: "ケンジさんと", romaji: "Kenji-san to" },
          { surface: "おちゃ", romaji: "ocha" },
          { surface: "を", romaji: "o" },
          { surface: "のみます。", romaji: "nomimasu." },
        ],
        translation: {
          id: "Saya minum teh bersama Kenji.",
          en: "I drink tea with Kenji.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ie": {
    meaning: { id: "rumah", en: "house, home" },
    examples: [
      {
        segments: [
          { surface: "えき", romaji: "eki" },
          { surface: "から", romaji: "kara" },
          { surface: "いえ", romaji: "ie" },
          { surface: "まで", romaji: "made" },
          { surface: "ちかい", romaji: "chikai" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Dari stasiun ke rumah dekat.",
          en: "It's close from the station to home.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-hana": {
    meaning: { id: "hidung", en: "nose" },
    examples: [
      {
        segments: [
          { surface: "その", romaji: "sono" },
          { surface: "いぬ", romaji: "inu" },
          { surface: "の", romaji: "no" },
          { surface: "はな", romaji: "hana" },
          { surface: "は", romaji: "wa" },
          { surface: "くろい", romaji: "kuroi" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Hidung anjing itu berwarna hitam.",
          en: "That dog's nose is black.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },

  // ── n5-s0-u03-hiragana-combos (19 core + 3 bonus) ──────────────────────
  "vocab-n5-kaban": {
    meaning: { id: "tas", en: "bag" },
    examples: [
      {
        segments: [
          { surface: "つくえ", romaji: "tsukue" },
          { surface: "の", romaji: "no" },
          { surface: "した", romaji: "shita" },
          { surface: "に", romaji: "ni" },
          { surface: "かばん", romaji: "kaban" },
          { surface: "が", romaji: "ga" },
          { surface: "あります。", romaji: "arimasu." },
        ],
        translation: {
          id: "Ada tas di bawah meja.",
          en: "There is a bag under the desk.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-enpitsu": {
    meaning: { id: "pensil", en: "pencil" },
    examples: [
      {
        segments: [
          { surface: "えんぴつ", romaji: "enpitsu" },
          { surface: "で", romaji: "de" },
          { surface: "なまえ", romaji: "namae" },
          { surface: "を", romaji: "o" },
          { surface: "かいて", romaji: "kaite" },
          { surface: "ください。", romaji: "kudasai." },
        ],
        translation: {
          id: "Tolong tulis nama Anda dengan pensil.",
          en: "Please write your name with a pencil.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-tegami": {
    meaning: { id: "surat", en: "letter" },
    examples: [
      {
        segments: [
          { surface: "インドネシア", romaji: "Indoneshia" },
          { surface: "の", romaji: "no" },
          { surface: "かぞく", romaji: "kazoku" },
          { surface: "へ", romaji: "e" },
          { surface: "てがみ", romaji: "tegami" },
          { surface: "を", romaji: "o" },
          { surface: "かきます。", romaji: "kakimasu." },
        ],
        translation: {
          id: "Saya menulis surat untuk keluarga di Indonesia.",
          en: "I write a letter to my family in Indonesia.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-denwa": {
    meaning: { id: "telepon", en: "telephone" },
    examples: [
      {
        segments: [
          { surface: "よる", romaji: "yoru" },
          { surface: "、", romaji: "," },
          { surface: "はるかさん", romaji: "Haruka-san" },
          { surface: "に", romaji: "ni" },
          { surface: "でんわ", romaji: "denwa" },
          { surface: "を", romaji: "o" },
          { surface: "かけます。", romaji: "kakemasu." },
        ],
        translation: {
          id: "Malam nanti saya menelepon Haruka.",
          en: "I will call Haruka tonight.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-zasshi": {
    meaning: { id: "majalah", en: "magazine" },
    examples: [
      {
        segments: [
          { surface: "でんしゃ", romaji: "densha" },
          { surface: "で", romaji: "de" },
          { surface: "ざっし", romaji: "zasshi" },
          { surface: "を", romaji: "o" },
          { surface: "よみました。", romaji: "yomimashita." },
        ],
        translation: {
          id: "Saya membaca majalah di kereta.",
          en: "I read a magazine on the train.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-chizu": {
    meaning: { id: "peta", en: "map" },
    examples: [
      {
        segments: [
          { surface: "ちず", romaji: "chizu" },
          { surface: "を", romaji: "o" },
          { surface: "みながら", romaji: "minagara" },
          { surface: "えき", romaji: "eki" },
          { surface: "へ", romaji: "e" },
          { surface: "いきます。", romaji: "ikimasu." },
        ],
        translation: {
          id: "Saya pergi ke stasiun sambil melihat peta.",
          en: "I go to the station while looking at the map.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kagi": {
    meaning: { id: "kunci", en: "key" },
    examples: [
      {
        segments: [
          { surface: "へや", romaji: "heya" },
          { surface: "の", romaji: "no" },
          { surface: "かぎ", romaji: "kagi" },
          { surface: "は", romaji: "wa" },
          { surface: "かばん", romaji: "kaban" },
          { surface: "の", romaji: "no" },
          { surface: "なか", romaji: "naka" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Kunci kamar ada di dalam tas.",
          en: "The room key is inside the bag.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-shinbun": {
    meaning: { id: "koran", en: "newspaper" },
    examples: [
      {
        segments: [
          { surface: "ケンジさんは", romaji: "Kenji-san wa" },
          { surface: "まいあさ", romaji: "maiasa" },
          { surface: "しんぶん", romaji: "shinbun" },
          { surface: "を", romaji: "o" },
          { surface: "よみます。", romaji: "yomimasu." },
        ],
        translation: {
          id: "Kenji membaca koran setiap pagi.",
          en: "Kenji reads the newspaper every morning.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-densha": {
    meaning: { id: "kereta listrik", en: "train" },
    examples: [
      {
        segments: [
          { surface: "でんしゃ", romaji: "densha" },
          { surface: "で", romaji: "de" },
          { surface: "だいがく", romaji: "daigaku" },
          { surface: "へ", romaji: "e" },
          { surface: "いきます。", romaji: "ikimasu." },
        ],
        translation: {
          id: "Saya pergi ke kampus naik kereta.",
          en: "I go to university by train.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-chikatetsu": {
    meaning: { id: "kereta bawah tanah", en: "subway" },
    examples: [
      {
        segments: [
          { surface: "ちかてつ", romaji: "chikatetsu" },
          { surface: "は", romaji: "wa" },
          { surface: "はやくて", romaji: "hayakute" },
          { surface: "べんり", romaji: "benri" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Kereta bawah tanah cepat dan praktis.",
          en: "The subway is fast and convenient.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-jisho": {
    meaning: { id: "kamus", en: "dictionary" },
    examples: [
      {
        segments: [
          { surface: "じしょ", romaji: "jisho" },
          { surface: "で", romaji: "de" },
          { surface: "あたらしい", romaji: "atarashii" },
          { surface: "ことば", romaji: "kotoba" },
          { surface: "を", romaji: "o" },
          { surface: "しらべます。", romaji: "shirabemasu." },
        ],
        translation: {
          id: "Saya mencari kosakata baru di kamus.",
          en: "I look up new words in the dictionary.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-shashin": {
    meaning: { id: "foto", en: "photograph" },
    examples: [
      {
        segments: [
          { surface: "ここで", romaji: "koko de" },
          { surface: "しゃしん", romaji: "shashin" },
          { surface: "を", romaji: "o" },
          { surface: "とっても", romaji: "tottemo" },
          { surface: "いいですか。", romaji: "ii desu ka." },
        ],
        translation: {
          id: "Bolehkah saya mengambil foto di sini?",
          en: "May I take a photo here?",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ryouri": {
    meaning: { id: "masakan", en: "cooking, dish" },
    examples: [
      {
        segments: [
          { surface: "シティさんは", romaji: "Siti-san wa" },
          { surface: "りょうり", romaji: "ryouri" },
          { surface: "が", romaji: "ga" },
          { surface: "じょうず", romaji: "jouzu" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Siti pandai memasak.",
          en: "Siti is good at cooking.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-shukudai": {
    meaning: { id: "PR, tugas rumah", en: "homework" },
    examples: [
      {
        segments: [
          { surface: "ラカさんは", romaji: "Raka-san wa" },
          { surface: "もう", romaji: "mou" },
          { surface: "しゅくだい", romaji: "shukudai" },
          { surface: "を", romaji: "o" },
          { surface: "しました。", romaji: "shimashita." },
        ],
        translation: {
          id: "Raka sudah mengerjakan PR.",
          en: "Raka has already finished his homework.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-gyuunyuu": {
    meaning: { id: "susu sapi", en: "milk" },
    examples: [
      {
        segments: [
          { surface: "あさごはん", romaji: "asagohan" },
          { surface: "に", romaji: "ni" },
          { surface: "ぎゅうにゅう", romaji: "gyuunyuu" },
          { surface: "を", romaji: "o" },
          { surface: "のみます。", romaji: "nomimasu." },
        ],
        translation: {
          id: "Saat sarapan saya minum susu.",
          en: "I drink milk for breakfast.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-koucha": {
    meaning: { id: "teh hitam", en: "black tea" },
    examples: [
      {
        segments: [
          { surface: "ミキさんの", romaji: "Miki-san no" },
          { surface: "みせ", romaji: "mise" },
          { surface: "の", romaji: "no" },
          { surface: "こうちゃ", romaji: "koucha" },
          { surface: "は", romaji: "wa" },
          { surface: "いい", romaji: "ii" },
          { surface: "かおり", romaji: "kaori" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Teh hitam di kedai Miki beraroma harum.",
          en: "The black tea at Miki's shop smells great.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-byouin": {
    meaning: { id: "rumah sakit", en: "hospital" },
    examples: [
      {
        segments: [
          { surface: "えき", romaji: "eki" },
          { surface: "の", romaji: "no" },
          { surface: "ちかく", romaji: "chikaku" },
          { surface: "に", romaji: "ni" },
          { surface: "びょういん", romaji: "byouin" },
          { surface: "が", romaji: "ga" },
          { surface: "あります。", romaji: "arimasu." },
        ],
        translation: {
          id: "Ada rumah sakit di dekat stasiun.",
          en: "There is a hospital near the station.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-byouki": {
    meaning: { id: "sakit (penyakit)", en: "illness, sickness" },
    examples: [
      {
        segments: [
          { surface: "びょうき", romaji: "byouki" },
          { surface: "ですから、", romaji: "desu kara," },
          { surface: "きょう", romaji: "kyou" },
          { surface: "は", romaji: "wa" },
          { surface: "やすみます。", romaji: "yasumimasu." },
        ],
        translation: {
          id: "Karena sakit, hari ini saya izin istirahat.",
          en: "Since I'm sick, I'll take today off.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-ryokou": {
    meaning: { id: "perjalanan, wisata", en: "travel, trip" },
    examples: [
      {
        segments: [
          { surface: "らいげつ", romaji: "raigetsu" },
          { surface: "、", romaji: "," },
          { surface: "きょうと", romaji: "Kyouto" },
          { surface: "へ", romaji: "e" },
          { surface: "りょこう", romaji: "ryokou" },
          { surface: "します。", romaji: "shimasu." },
        ],
        translation: {
          id: "Bulan depan saya berwisata ke Kyoto.",
          en: "Next month I'll travel to Kyoto.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-toshokan": {
    meaning: { id: "perpustakaan", en: "library" },
    examples: [
      {
        segments: [
          { surface: "としょかん", romaji: "toshokan" },
          { surface: "は", romaji: "wa" },
          { surface: "しずか", romaji: "shizuka" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Perpustakaan suasananya tenang.",
          en: "The library is quiet.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-shokudou": {
    meaning: { id: "kantin, ruang makan", en: "cafeteria, dining hall" },
    examples: [
      {
        segments: [
          { surface: "しょくどう", romaji: "shokudou" },
          { surface: "で", romaji: "de" },
          { surface: "ひるごはん", romaji: "hirugohan" },
          { surface: "を", romaji: "o" },
          { surface: "たべました。", romaji: "tabemashita." },
        ],
        translation: {
          id: "Saya makan siang di kantin.",
          en: "I ate lunch at the cafeteria.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kyoushitsu": {
    meaning: { id: "ruang kelas", en: "classroom" },
    examples: [
      {
        segments: [
          { surface: "きょうしつ", romaji: "kyoushitsu" },
          { surface: "に", romaji: "ni" },
          { surface: "がくせい", romaji: "gakusei" },
          { surface: "が", romaji: "ga" },
          { surface: "います。", romaji: "imasu." },
        ],
        translation: {
          id: "Ada mahasiswa di ruang kelas.",
          en: "There are students in the classroom.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },

  // ── n5-s0-u04-katakana-loanwords (20 core + 8 bonus) ───────────────────
  "vocab-n5-koohii": {
    meaning: { id: "kopi", en: "coffee" },
    examples: [
      {
        segments: [
          { surface: "ミキさんの", romaji: "Miki-san no" },
          { surface: "みせ", romaji: "mise" },
          { surface: "で", romaji: "de" },
          { surface: "あつい", romaji: "atsui" },
          { surface: "コーヒー", romaji: "koohii" },
          { surface: "を", romaji: "o" },
          { surface: "のみました。", romaji: "nomimashita." },
        ],
        translation: {
          id: "Saya minum kopi panas di kedai Miki.",
          en: "I drank hot coffee at Miki's shop.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-konbini": {
    meaning: { id: "minimarket (konbini)", en: "convenience store" },
    examples: [
      {
        segments: [
          { surface: "コンビニ", romaji: "konbini" },
          { surface: "で", romaji: "de" },
          { surface: "パン", romaji: "pan" },
          { surface: "を", romaji: "o" },
          { surface: "かいます。", romaji: "kaimasu." },
        ],
        translation: {
          id: "Saya membeli roti di minimarket.",
          en: "I buy bread at the convenience store.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-pan": {
    meaning: { id: "roti", en: "bread" },
    examples: [
      {
        segments: [
          { surface: "あさごはん", romaji: "asagohan" },
          { surface: "は", romaji: "wa" },
          { surface: "パン", romaji: "pan" },
          { surface: "と", romaji: "to" },
          { surface: "コーヒー", romaji: "koohii" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Sarapannya roti dan kopi.",
          en: "Breakfast is bread and coffee.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-terebi": {
    meaning: { id: "televisi", en: "television" },
    examples: [
      {
        segments: [
          { surface: "よる", romaji: "yoru" },
          { surface: "、", romaji: "," },
          { surface: "テレビ", romaji: "terebi" },
          { surface: "で", romaji: "de" },
          { surface: "ニュース", romaji: "nyuusu" },
          { surface: "を", romaji: "o" },
          { surface: "みます。", romaji: "mimasu." },
        ],
        translation: {
          id: "Malam hari saya menonton berita di televisi.",
          en: "At night I watch the news on TV.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-nooto": {
    meaning: { id: "buku catatan", en: "notebook" },
    examples: [
      {
        segments: [
          { surface: "ノート", romaji: "nooto" },
          { surface: "に", romaji: "ni" },
          { surface: "ひらがな", romaji: "hiragana" },
          { surface: "を", romaji: "o" },
          { surface: "かきます。", romaji: "kakimasu." },
        ],
        translation: {
          id: "Saya menulis hiragana di buku catatan.",
          en: "I write hiragana in my notebook.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-tesuto": {
    meaning: { id: "ujian, tes", en: "test, exam" },
    examples: [
      {
        segments: [
          { surface: "あした", romaji: "ashita" },
          { surface: "、", romaji: "," },
          { surface: "カタカナ", romaji: "katakana" },
          { surface: "の", romaji: "no" },
          { surface: "テスト", romaji: "tesuto" },
          { surface: "が", romaji: "ga" },
          { surface: "あります。", romaji: "arimasu." },
        ],
        translation: {
          id: "Besok ada tes katakana.",
          en: "There is a katakana test tomorrow.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-basu": {
    meaning: { id: "bus", en: "bus" },
    examples: [
      {
        segments: [
          { surface: "バス", romaji: "basu" },
          { surface: "で", romaji: "de" },
          { surface: "えき", romaji: "eki" },
          { surface: "へ", romaji: "e" },
          { surface: "いきます。", romaji: "ikimasu." },
        ],
        translation: {
          id: "Saya pergi ke stasiun naik bus.",
          en: "I go to the station by bus.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-takushii": {
    meaning: { id: "taksi", en: "taxi" },
    examples: [
      {
        segments: [
          { surface: "にもつ", romaji: "nimotsu" },
          { surface: "が", romaji: "ga" },
          { surface: "おもい", romaji: "omoi" },
          { surface: "ので、", romaji: "node," },
          { surface: "タクシー", romaji: "takushii" },
          { surface: "に", romaji: "ni" },
          { surface: "のります。", romaji: "norimasu." },
        ],
        translation: {
          id: "Karena barang bawaannya berat, saya naik taksi.",
          en: "Because the luggage is heavy, I'm taking a taxi.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-hoteru": {
    meaning: { id: "hotel", en: "hotel" },
    examples: [
      {
        segments: [
          { surface: "えき", romaji: "eki" },
          { surface: "の", romaji: "no" },
          { surface: "となり", romaji: "tonari" },
          { surface: "に", romaji: "ni" },
          { surface: "ホテル", romaji: "hoteru" },
          { surface: "が", romaji: "ga" },
          { surface: "あります。", romaji: "arimasu." },
        ],
        translation: {
          id: "Di sebelah stasiun ada hotel.",
          en: "There is a hotel next to the station.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-resutoran": {
    meaning: { id: "restoran", en: "restaurant" },
    examples: [
      {
        segments: [
          { surface: "しゅうまつ", romaji: "shuumatsu" },
          { surface: "、", romaji: "," },
          { surface: "レストラン", romaji: "resutoran" },
          { surface: "で", romaji: "de" },
          { surface: "たべます。", romaji: "tabemasu." },
        ],
        translation: {
          id: "Akhir pekan saya makan di restoran.",
          en: "I eat at a restaurant on weekends.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-depaato": {
    meaning: { id: "department store, mal", en: "department store" },
    examples: [
      {
        segments: [
          { surface: "デパート", romaji: "depaato" },
          { surface: "で", romaji: "de" },
          { surface: "くつ", romaji: "kutsu" },
          { surface: "を", romaji: "o" },
          { surface: "かいました。", romaji: "kaimashita." },
        ],
        translation: {
          id: "Saya membeli sepatu di department store.",
          en: "I bought shoes at the department store.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-suupaa": {
    meaning: { id: "supermarket", en: "supermarket" },
    examples: [
      {
        segments: [
          { surface: "ゆうがた", romaji: "yuugata" },
          { surface: "、", romaji: "," },
          { surface: "スーパー", romaji: "suupaa" },
          { surface: "は", romaji: "wa" },
          { surface: "にぎやか", romaji: "nigiyaka" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Saat sore hari, supermarket ramai.",
          en: "The supermarket is busy in the evening.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-kamera": {
    meaning: { id: "kamera", en: "camera" },
    examples: [
      {
        segments: [
          { surface: "ラカさんは", romaji: "Raka-san wa" },
          { surface: "あたらしい", romaji: "atarashii" },
          { surface: "カメラ", romaji: "kamera" },
          { surface: "が", romaji: "ga" },
          { surface: "ほしい", romaji: "hoshii" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Raka ingin kamera baru.",
          en: "Raka wants a new camera.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-pen": {
    meaning: { id: "pulpen, pena", en: "pen" },
    examples: [
      {
        segments: [
          { surface: "くろい", romaji: "kuroi" },
          { surface: "ペン", romaji: "pen" },
          { surface: "を", romaji: "o" },
          { surface: "かして", romaji: "kashite" },
          { surface: "ください。", romaji: "kudasai." },
        ],
        translation: {
          id: "Tolong pinjami saya pulpen hitam.",
          en: "Please lend me a black pen.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-doa": {
    meaning: { id: "pintu", en: "door" },
    examples: [
      {
        segments: [
          { surface: "ドア", romaji: "doa" },
          { surface: "を", romaji: "o" },
          { surface: "しめて", romaji: "shimete" },
          { surface: "ください。", romaji: "kudasai." },
        ],
        translation: {
          id: "Tolong tutup pintunya.",
          en: "Please close the door.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-banana": {
    meaning: { id: "pisang", en: "banana" },
    examples: [
      {
        segments: [
          { surface: "スーパー", romaji: "suupaa" },
          { surface: "で", romaji: "de" },
          { surface: "バナナ", romaji: "banana" },
          { surface: "を", romaji: "o" },
          { surface: "かいました。", romaji: "kaimashita." },
        ],
        translation: {
          id: "Saya membeli pisang di supermarket.",
          en: "I bought bananas at the supermarket.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-teeburu": {
    meaning: { id: "meja (makan/tamu)", en: "table" },
    examples: [
      {
        segments: [
          { surface: "テーブル", romaji: "teeburu" },
          { surface: "の", romaji: "no" },
          { surface: "うえ", romaji: "ue" },
          { surface: "に", romaji: "ni" },
          { surface: "カップ", romaji: "kappu" },
          { surface: "が", romaji: "ga" },
          { surface: "あります。", romaji: "arimasu." },
        ],
        translation: {
          id: "Ada cangkir di atas meja.",
          en: "There is a cup on the table.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-beddo": {
    meaning: { id: "tempat tidur, kasur", en: "bed" },
    examples: [
      {
        segments: [
          { surface: "へや", romaji: "heya" },
          { surface: "に", romaji: "ni" },
          { surface: "ベッド", romaji: "beddo" },
          { surface: "と", romaji: "to" },
          { surface: "つくえ", romaji: "tsukue" },
          { surface: "が", romaji: "ga" },
          { surface: "あります。", romaji: "arimasu." },
        ],
        translation: {
          id: "Di kamar ada tempat tidur dan meja belajar.",
          en: "There is a bed and a desk in the room.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-raamen": {
    meaning: { id: "ramen (mi Jepang)", en: "ramen" },
    examples: [
      {
        segments: [
          { surface: "さむい", romaji: "samui" },
          { surface: "ひ", romaji: "hi" },
          { surface: "に", romaji: "ni" },
          { surface: "ラーメン", romaji: "raamen" },
          { surface: "を", romaji: "o" },
          { surface: "たべます。", romaji: "tabemasu." },
        ],
        translation: {
          id: "Di hari yang dingin, saya makan ramen.",
          en: "I eat ramen on cold days.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-juusu": {
    meaning: { id: "jus", en: "juice" },
    examples: [
      {
        segments: [
          { surface: "つめたい", romaji: "tsumetai" },
          { surface: "ジュース", romaji: "juusu" },
          { surface: "を", romaji: "o" },
          { surface: "ください。", romaji: "kudasai." },
        ],
        translation: {
          id: "Tolong satu jus dingin.",
          en: "One cold juice, please.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-puuru": {
    meaning: { id: "kolam renang", en: "swimming pool" },
    examples: [
      {
        segments: [
          { surface: "なつ", romaji: "natsu" },
          { surface: "は", romaji: "wa" },
          { surface: "プール", romaji: "puuru" },
          { surface: "で", romaji: "de" },
          { surface: "およぎます。", romaji: "oyogimasu." },
        ],
        translation: {
          id: "Saat musim panas saya berenang di kolam renang.",
          en: "In summer I swim in the pool.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-boorupen": {
    meaning: { id: "bolpoin", en: "ballpoint pen" },
    examples: [
      {
        segments: [
          { surface: "ボールペン", romaji: "boorupen" },
          { surface: "で", romaji: "de" },
          { surface: "かいて", romaji: "kaite" },
          { surface: "ください。", romaji: "kudasai." },
        ],
        translation: {
          id: "Tolong tulis dengan bolpoin.",
          en: "Please write with a ballpoint pen.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-toire": {
    meaning: { id: "toilet, kamar kecil", en: "toilet, restroom" },
    examples: [
      {
        segments: [
          { surface: "すみません、", romaji: "sumimasen," },
          { surface: "トイレ", romaji: "toire" },
          { surface: "は", romaji: "wa" },
          { surface: "どこですか。", romaji: "doko desu ka." },
        ],
        translation: {
          id: "Permisi, di mana toiletnya?",
          en: "Excuse me, where is the restroom?",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-erebeetaa": {
    meaning: { id: "lift (elevator)", en: "elevator" },
    examples: [
      {
        segments: [
          { surface: "エレベーター", romaji: "erebeetaa" },
          { surface: "で", romaji: "de" },
          { surface: "さんかい", romaji: "sankai" },
          { surface: "へ", romaji: "e" },
          { surface: "いきます。", romaji: "ikimasu." },
        ],
        translation: {
          id: "Saya naik lift ke lantai tiga.",
          en: "I take the elevator to the third floor.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-apaato": {
    meaning: { id: "apartemen", en: "apartment" },
    examples: [
      {
        segments: [
          { surface: "ラカさんの", romaji: "Raka-san no" },
          { surface: "アパート", romaji: "apaato" },
          { surface: "は", romaji: "wa" },
          { surface: "えき", romaji: "eki" },
          { surface: "から", romaji: "kara" },
          { surface: "ちかい", romaji: "chikai" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Apartemen Raka dekat dari stasiun.",
          en: "Raka's apartment is close to the station.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-taoru": {
    meaning: { id: "handuk", en: "towel" },
    examples: [
      {
        segments: [
          { surface: "しろい", romaji: "shiroi" },
          { surface: "タオル", romaji: "taoru" },
          { surface: "を", romaji: "o" },
          { surface: "かいました。", romaji: "kaimashita." },
        ],
        translation: {
          id: "Saya membeli handuk putih.",
          en: "I bought a white towel.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-shatsu": {
    meaning: { id: "kemeja", en: "shirt" },
    examples: [
      {
        segments: [
          { surface: "あおい", romaji: "aoi" },
          { surface: "シャツ", romaji: "shatsu" },
          { surface: "を", romaji: "o" },
          { surface: "きています。", romaji: "kite imasu." },
        ],
        translation: {
          id: "Saya sedang memakai kemeja biru.",
          en: "I am wearing a blue shirt.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
  "vocab-n5-supootsu": {
    meaning: { id: "olahraga", en: "sports" },
    examples: [
      {
        segments: [
          { surface: "はるかさんは", romaji: "Haruka-san wa" },
          { surface: "スポーツ", romaji: "supootsu" },
          { surface: "が", romaji: "ga" },
          { surface: "すき", romaji: "suki" },
          { surface: "です。", romaji: "desu." },
        ],
        translation: {
          id: "Haruka suka olahraga.",
          en: "Haruka likes sports.",
        },
      },
    ],
    translationStatus: { id: "reviewed", en: "reviewed" },
    tier: "free",
  },
};
