import type {
  KanaCategory,
  KanaCol,
  KanaEntry,
  KanaRow,
  KanaScript,
} from "@/lib/content/schema";
import type { BilingualText } from "@/lib/i18n";
import { strokeOrderRefIdForChar } from "./stroke-order-refs";

type RawKanaTuple = readonly [
  slug: string,
  char: string,
  romaji: string,
  category: KanaCategory,
  row: KanaRow,
  col: KanaCol,
  exWord: string,
  exRomaji: string,
  exId: string,
  exEn: string,
  note?: BilingualText,
];

function buildKanaList(
  script: KanaScript,
  items: readonly RawKanaTuple[],
): KanaEntry[] {
  const prefix = script === "hiragana" ? "hira" : "kata";
  return items.map(
    ([slug, char, romaji, category, row, col, exWord, exRomaji, exId, exEn, note]) => ({
      id: `kana-${prefix}-${slug}`,
      script,
      category,
      char,
      romaji,
      row,
      col,
      strokeOrderRefIds: Array.from(char).map((glyph) =>
        strokeOrderRefIdForChar(glyph),
      ),
      examples: [
        {
          word: exWord,
          reading: exWord,
          romaji: exRomaji,
          meaning: { id: exId, en: exEn },
        },
      ],
      ...(note ? { note } : {}),
      audio: {},
      tier: "free" as const,
      sourceType: "original" as const,
    }),
  );
}

const HIRAGANA_RAW: readonly RawKanaTuple[] = [
  // Basic (gojūon + n) — 46
  ["a", "あ", "a", "basic", "a", "a", "あさ", "asa", "pagi", "morning"],
  ["i", "い", "i", "basic", "a", "i", "いぬ", "inu", "anjing", "dog"],
  ["u", "う", "u", "basic", "a", "u", "うみ", "umi", "laut", "sea"],
  ["e", "え", "e", "basic", "a", "e", "えき", "eki", "stasiun", "station"],
  ["o", "お", "o", "basic", "a", "o", "おちゃ", "ocha", "teh", "tea"],

  ["ka", "か", "ka", "basic", "k", "a", "かばん", "kaban", "tas", "bag"],
  ["ki", "き", "ki", "basic", "k", "i", "きた", "kita", "utara", "north"],
  ["ku", "く", "ku", "basic", "k", "u", "くつ", "kutsu", "sepatu", "shoes"],
  ["ke", "け", "ke", "basic", "k", "e", "けさ", "kesa", "tadi pagi", "this morning"],
  ["ko", "こ", "ko", "basic", "k", "o", "こえ", "koe", "suara", "voice"],

  ["sa", "さ", "sa", "basic", "s", "a", "さかな", "sakana", "ikan", "fish"],
  ["shi", "し", "shi", "basic", "s", "i", "しお", "shio", "garam", "salt", { id: "Dibaca lembut seperti 'syi' (bukan 'si' keras).", en: "Pronounced softly like 'she', not a hard 'si'." }],
  ["su", "す", "su", "basic", "s", "u", "すし", "sushi", "sushi", "sushi"],
  ["se", "せ", "se", "basic", "s", "e", "せかい", "sekai", "dunia", "world"],
  ["so", "そ", "so", "basic", "s", "o", "そら", "sora", "langit", "sky"],

  ["ta", "た", "ta", "basic", "t", "a", "たべる", "taberu", "makan", "to eat"],
  ["chi", "ち", "chi", "basic", "t", "i", "ちず", "chizu", "peta", "map", { id: "Dibaca seperti 'ci' pada kata 'cicak'.", en: "Pronounced like 'chi' in 'cheese'." }],
  ["tsu", "つ", "tsu", "basic", "t", "u", "つき", "tsuki", "bulan", "moon", { id: "Gabungan bunyi 't' dan 's' yang cepat.", en: "A crisp affricate sound like 'ts' in 'cats'." }],
  ["te", "て", "te", "basic", "t", "e", "てがみ", "tegami", "surat", "letter"],
  ["to", "と", "to", "basic", "t", "o", "とり", "tori", "burung", "bird"],

  ["na", "な", "na", "basic", "n", "a", "なつ", "natsu", "musim panas", "summer"],
  ["ni", "に", "ni", "basic", "n", "i", "にく", "niku", "daging", "meat"],
  ["nu", "ぬ", "nu", "basic", "n", "u", "ぬの", "nuno", "kain", "cloth"],
  ["ne", "ね", "ne", "basic", "n", "e", "ねこ", "neko", "kucing", "cat"],
  ["no", "の", "no", "basic", "n", "o", "のみもの", "nomimono", "minuman", "drink"],

  ["ha", "は", "ha", "basic", "h", "a", "はな", "hana", "bunga", "flower", { id: "Jika menjadi partikel topik, dibaca 'wa'.", en: "Read as 'wa' when used as the topic particle." }],
  ["hi", "ひ", "hi", "basic", "h", "i", "ひと", "hito", "orang", "person"],
  ["fu", "ふ", "fu", "basic", "h", "u", "ふね", "fune", "kapal", "ship", { id: "Hembuskan udara lembut di antara kedua bibir, tanpa menyentuh gigi.", en: "Pronounced softly by blowing air through slightly pursed lips." }],
  ["he", "へ", "he", "basic", "h", "e", "へや", "heya", "kamar", "room", { id: "Jika menjadi partikel arah, dibaca 'e'.", en: "Read as 'e' when used as the direction particle." }],
  ["ho", "ほ", "ho", "basic", "h", "o", "ほん", "hon", "buku", "book"],

  ["ma", "ま", "ma", "basic", "m", "a", "まど", "mado", "jendela", "window"],
  ["mi", "み", "mi", "basic", "m", "i", "みず", "mizu", "air", "water"],
  ["mu", "む", "mu", "basic", "m", "u", "むし", "mushi", "serangga", "insect"],
  ["me", "め", "me", "basic", "m", "e", "めがね", "megane", "kacamata", "glasses"],
  ["mo", "も", "mo", "basic", "m", "o", "もり", "mori", "hutan", "forest"],

  ["ya", "や", "ya", "basic", "y", "a", "やま", "yama", "gunung", "mountain"],
  ["yu", "ゆ", "yu", "basic", "y", "u", "ゆき", "yuki", "salju", "snow"],
  ["yo", "よ", "yo", "basic", "y", "o", "よる", "yoru", "malam", "night"],

  ["ra", "ら", "ra", "basic", "r", "a", "らいねん", "rainen", "tahun depan", "next year"],
  ["ri", "り", "ri", "basic", "r", "i", "りんご", "ringo", "apel", "apple"],
  ["ru", "る", "ru", "basic", "r", "u", "るす", "rusu", "tidak di rumah", "away from home"],
  ["re", "れ", "re", "basic", "r", "e", "れきし", "rekishi", "sejarah", "history"],
  ["ro", "ろ", "ro", "basic", "r", "o", "ろうそく", "rousoku", "lilin", "candle"],

  ["wa", "わ", "wa", "basic", "w", "a", "わたし", "watashi", "saya", "I / me"],
  ["wo", "を", "o", "basic", "w", "o", "みずをのむ", "mizu o nomu", "minum air", "to drink water", { id: "Umumnya dipakai sebagai partikel objek dan dibaca 'o'. Ketik 'wo' di keyboard.", en: "Used as the object particle and read 'o'. Type 'wo' on a Japanese IME." }],
  ["n", "ん", "n", "basic", "n-single", "single", "でんしゃ", "densha", "kereta", "train", { id: "Satu-satunya kana konsonan penutup suku kata; ketik 'nn' bila diikuti vokal.", en: "The sole nasal mora; its sound shifts slightly depending on the following consonant." }],

  // Dakuten — 20
  ["ga", "が", "ga", "dakuten", "g", "a", "がっこう", "gakkou", "sekolah", "school"],
  ["gi", "ぎ", "gi", "dakuten", "g", "i", "ぎんこう", "ginkou", "bank", "bank"],
  ["gu", "ぐ", "gu", "dakuten", "g", "u", "ぐあい", "guai", "kondisi", "condition"],
  ["ge", "げ", "ge", "dakuten", "g", "e", "げんき", "genki", "sehat / semangat", "healthy / energetic"],
  ["go", "ご", "go", "dakuten", "g", "o", "ごはん", "gohan", "nasi / makan", "rice / meal"],

  ["za", "ざ", "za", "dakuten", "z", "a", "ざっし", "zasshi", "majalah", "magazine"],
  ["ji", "じ", "ji", "dakuten", "z", "i", "じかん", "jikan", "waktu", "time"],
  ["zu", "ず", "zu", "dakuten", "z", "u", "ずぼん", "zubon", "celana", "trousers"],
  ["ze", "ぜ", "ze", "dakuten", "z", "e", "ぜんぶ", "zenbu", "semua", "all"],
  ["zo", "ぞ", "zo", "dakuten", "z", "o", "ぞう", "zou", "gajah", "elephant"],

  ["da", "だ", "da", "dakuten", "d", "a", "だいがく", "daigaku", "universitas", "university"],
  ["di", "ぢ", "ji", "dakuten", "d", "i", "はなぢ", "hanaji", "mimisan", "nosebleed", { id: "Dibaca 'ji' seperti じ; jarang dipakai dan diketik 'di' di keyboard.", en: "Pronounced 'ji' like じ; rare in modern words and typed 'di' on an IME." }],
  ["du", "づ", "zu", "dakuten", "d", "u", "つづく", "tsuzuku", "berlanjut", "to continue", { id: "Dibaca 'zu' seperti ず; muncul karena rendaku dan diketik 'du' di keyboard.", en: "Pronounced 'zu' like ず; appears via sequential voicing and typed 'du' on an IME." }],
  ["de", "で", "de", "dakuten", "d", "e", "でんわ", "denwa", "telepon", "telephone"],
  ["do", "ど", "do", "dakuten", "d", "o", "どようび", "doyoubi", "hari Sabtu", "Saturday"],

  ["ba", "ば", "ba", "dakuten", "b", "a", "ばしょ", "basho", "tempat", "place"],
  ["bi", "び", "bi", "dakuten", "b", "i", "びょういん", "byouin", "rumah sakit", "hospital"],
  ["bu", "ぶ", "bu", "dakuten", "b", "u", "ぶたにく", "butaniku", "daging babi", "pork"],
  ["be", "べ", "be", "dakuten", "b", "e", "べんきょう", "benkyou", "belajar", "study"],
  ["bo", "ぼ", "bo", "dakuten", "b", "o", "ぼうし", "boushi", "topi", "hat"],

  // Handakuten — 5
  ["pa", "ぱ", "pa", "handakuten", "p", "a", "ぱっく", "pakku", "kemasan", "pack"],
  ["pi", "ぴ", "pi", "handakuten", "p", "i", "ぴかぴか", "pikapika", "berkilau", "shiny"],
  ["pu", "ぷ", "pu", "handakuten", "p", "u", "てんぷら", "tenpura", "tempura", "tempura"],
  ["pe", "ぺ", "pe", "handakuten", "p", "e", "ぺらぺら", "perapera", "lancar berbicara", "fluent"],
  ["po", "ぽ", "po", "handakuten", "p", "o", "さんぽ", "sanpo", "jalan-jalan", "stroll"],

  // Yoon — 33 (11 rows × 3)
  ["kya", "きゃ", "kya", "yoon", "ky", "a", "きゃく", "kyaku", "tamu / pelanggan", "guest / customer"],
  ["kyu", "きゅ", "kyu", "yoon", "ky", "u", "きゅうり", "kyuuri", "mentimun", "cucumber"],
  ["kyo", "きょ", "kyo", "yoon", "ky", "o", "きょう", "kyou", "hari ini", "today"],

  ["sha", "しゃ", "sha", "yoon", "sh", "a", "しゃしん", "shashin", "foto", "photo"],
  ["shu", "しゅ", "shu", "yoon", "sh", "u", "しゅみ", "shumi", "hobi", "hobby"],
  ["sho", "しょ", "sho", "yoon", "sh", "o", "しょくどう", "shokudou", "kantin", "cafeteria"],

  ["cha", "ちゃ", "cha", "yoon", "ch", "a", "ちゃいろ", "chairo", "warna cokelat", "brown"],
  ["chu", "ちゅ", "chu", "yoon", "ch", "u", "ちゅうい", "chuui", "peringatan", "caution"],
  ["cho", "ちょ", "cho", "yoon", "ch", "o", "ちょっと", "chotto", "sedikit / sebentar", "a little / a moment"],

  ["nya", "にゃ", "nya", "yoon", "ny", "a", "にゃんこ", "nyanko", "kucing kecil", "kitty"],
  ["nyu", "にゅ", "nyu", "yoon", "ny", "u", "ぎゅうにゅう", "gyuunyuu", "susu sapi", "milk"],
  ["nyo", "にょ", "nyo", "yoon", "ny", "o", "にょうぼう", "nyoubou", "istri (istilah santai)", "wife (colloquial)"],

  ["hya", "ひゃ", "hya", "yoon", "hy", "a", "ひゃく", "hyaku", "seratus", "hundred"],
  ["hyu", "ひゅ", "hyu", "yoon", "hy", "u", "ひゅうっと", "hyuutto", "desing angin", "whistling wind"],
  ["hyo", "ひょ", "hyo", "yoon", "hy", "o", "ひょう", "hyou", "tabel / daftar", "chart / table"],

  ["mya", "みゃ", "mya", "yoon", "my", "a", "みゃく", "myaku", "denyut nadi", "pulse"],
  ["myu", "みゅ", "myu", "yoon", "my", "u", "みゅーず", "myuuzu", "inspirasi", "muse"],
  ["myo", "みょ", "myo", "yoon", "my", "o", "みょうじ", "myouji", "nama keluarga", "surname"],

  ["rya", "りゃ", "rya", "yoon", "ry", "a", "りゃくご", "ryakugo", "singkatan", "abbreviation"],
  ["ryu", "りゅ", "ryu", "yoon", "ry", "u", "りゅう", "ryuu", "naga", "dragon"],
  ["ryo", "りょ", "ryo", "yoon", "ry", "o", "りょこう", "ryokou", "perjalanan / wisata", "travel / trip"],

  ["gya", "ぎゃ", "gya", "yoon", "gy", "a", "ぎゃく", "gyaku", "kebalikan", "reverse / opposite"],
  ["gyu", "ぎゅ", "gyu", "yoon", "gy", "u", "ぎゅうにく", "gyuuniku", "daging sapi", "beef"],
  ["gyo", "ぎょ", "gyo", "yoon", "gy", "o", "ぎょうざ", "gyouza", "pangsit gyoza", "gyoza dumpling"],

  ["ja", "じゃ", "ja", "yoon", "j", "a", "じゃがいも", "jagaimo", "kentang", "potato"],
  ["ju", "じゅ", "ju", "yoon", "j", "u", "じゅうぎょういん", "juugyouin", "karyawan", "employee"],
  ["jo", "じょ", "jo", "yoon", "j", "o", "じょうず", "jouzu", "pandai / mahir", "skillful"],

  ["bya", "びゃ", "bya", "yoon", "by", "a", "さんびゃく", "sanbyaku", "tiga ratus", "three hundred"],
  ["byu", "びゅ", "byu", "yoon", "by", "u", "びゅうっと", "byuutto", "suara angin kencang", "whooshing sound"],
  ["byo", "びょ", "byo", "yoon", "by", "o", "びょうき", "byouki", "sakit", "illness"],

  ["pya", "ぴゃ", "pya", "yoon", "py", "a", "ろっぴゃく", "roppyaku", "enam ratus", "six hundred"],
  ["pyu", "ぴゅ", "pyu", "yoon", "py", "u", "ぴゅっと", "pyutto", "melesat cepat", "darting swiftly"],
  ["pyo", "ぴょ", "pyo", "yoon", "py", "o", "はっぴょう", "happyou", "pengumuman / presentasi", "announcement"],
];

const KATAKANA_RAW: readonly RawKanaTuple[] = [
  // Basic (gojūon + n) — 46
  ["a", "ア", "a", "basic", "a", "a", "アイス", "aisu", "es krim", "ice cream"],
  ["i", "イ", "i", "basic", "a", "i", "インク", "inku", "tinta", "ink"],
  ["u", "ウ", "u", "basic", "a", "u", "ウサギ", "usagi", "kelinci", "rabbit"],
  ["e", "エ", "e", "basic", "a", "e", "エアコン", "eakon", "AC", "air conditioner"],
  ["o", "オ", "o", "basic", "a", "o", "オレンジ", "orenji", "jeruk", "orange"],

  ["ka", "カ", "ka", "basic", "k", "a", "カメラ", "kamera", "kamera", "camera"],
  ["ki", "キ", "ki", "basic", "k", "i", "キロ", "kiro", "kilogram / kilometer", "kilo"],
  ["ku", "ク", "ku", "basic", "k", "u", "クラス", "kurasu", "kelas", "class"],
  ["ke", "ケ", "ke", "basic", "k", "e", "ケーキ", "keeki", "kue", "cake"],
  ["ko", "コ", "ko", "basic", "k", "o", "コーヒー", "koohii", "kopi", "coffee"],

  ["sa", "サ", "sa", "basic", "s", "a", "サラダ", "sarada", "salad", "salad"],
  ["shi", "シ", "shi", "basic", "s", "i", "シフト", "shifuto", "shift kerja", "work shift", { id: "Bandingkan dengan ツ: goresan pendek シ lebih mendatar dari bawah ke atas.", en: "Compare with ツ: シ has flatter short marks and sweeps upward from bottom-left." }],
  ["su", "ス", "su", "basic", "s", "u", "スープ", "suupu", "sup", "soup"],
  ["se", "セ", "se", "basic", "s", "e", "セーター", "seetaa", "sweter", "sweater"],
  ["so", "ソ", "so", "basic", "s", "o", "ソファ", "sofa", "sofa", "sofa", { id: "Bandingkan dengan ン: goresan pendek ソ lebih tegak dari atas ke bawah.", en: "Compare with ン: ソ has a steeper mark and sweeps downward from top-right." }],

  ["ta", "タ", "ta", "basic", "t", "a", "タクシー", "takushii", "taksi", "taxi"],
  ["chi", "チ", "chi", "basic", "t", "i", "チーズ", "chiizu", "keju", "cheese"],
  ["tsu", "ツ", "tsu", "basic", "t", "u", "ツアー", "tsuaa", "tur", "tour", { id: "Bandingkan dengan シ: dua goresan atas ツ sejajar tegak dari atas ke bawah.", en: "Compare with シ: ツ aligns its top marks horizontally and sweeps downward." }],
  ["te", "テ", "te", "basic", "t", "e", "テーブル", "teeburu", "meja", "table"],
  ["to", "ト", "to", "basic", "t", "o", "トマト", "tomato", "tomat", "tomato"],

  ["na", "ナ", "na", "basic", "n", "a", "ナイフ", "naifu", "pisau", "knife"],
  ["ni", "ニ", "ni", "basic", "n", "i", "ニット", "nitto", "rajutan", "knitwear"],
  ["nu", "ヌ", "nu", "basic", "n", "u", "ヌードル", "nuudoru", "mi", "noodles"],
  ["ne", "ネ", "ne", "basic", "n", "e", "ネクタイ", "nekutai", "dasi", "necktie"],
  ["no", "ノ", "no", "basic", "n", "o", "ノート", "nooto", "buku catatan", "notebook"],

  ["ha", "ハ", "ha", "basic", "h", "a", "ハム", "hamu", "ham", "ham"],
  ["hi", "ヒ", "hi", "basic", "h", "i", "ヒント", "hinto", "petunjuk", "hint"],
  ["fu", "フ", "fu", "basic", "h", "u", "フォーク", "fooku", "garpu", "fork"],
  ["he", "ヘ", "he", "basic", "h", "e", "ヘルメット", "herumetto", "helm", "helmet"],
  ["ho", "ホ", "ho", "basic", "h", "o", "ホテル", "hoteru", "hotel", "hotel"],

  ["ma", "マ", "ma", "basic", "m", "a", "マスク", "masuku", "masker", "mask"],
  ["mi", "ミ", "mi", "basic", "m", "i", "ミルク", "miruku", "susu", "milk"],
  ["mu", "ム", "mu", "basic", "m", "u", "ムード", "muudo", "suasana", "mood"],
  ["me", "メ", "me", "basic", "m", "e", "メモ", "memo", "catatan singkat", "memo"],
  ["mo", "モ", "mo", "basic", "m", "o", "モニター", "monitaa", "monitor", "monitor"],

  ["ya", "ヤ", "ya", "basic", "y", "a", "ヤクルト", "yakuruto", "minuman yogurt", "yogurt drink"],
  ["yu", "ユ", "yu", "basic", "y", "u", "ユニフォーム", "yunifoomu", "seragam", "uniform"],
  ["yo", "ヨ", "yo", "basic", "y", "o", "ヨーグルト", "yooguruto", "yogurt", "yogurt"],

  ["ra", "ラ", "ra", "basic", "r", "a", "ラジオ", "rajio", "radio", "radio"],
  ["ri", "リ", "ri", "basic", "r", "i", "リスト", "risuto", "daftar", "list"],
  ["ru", "ル", "ru", "basic", "r", "u", "ルール", "ruuru", "aturan", "rule"],
  ["re", "レ", "re", "basic", "r", "e", "レモン", "remon", "lemon", "lemon"],
  ["ro", "ロ", "ro", "basic", "r", "o", "ロッカー", "rokkaa", "loker", "locker"],

  ["wa", "ワ", "wa", "basic", "w", "a", "ワイン", "wain", "anggur (minuman)", "wine"],
  ["wo", "ヲ", "o", "basic", "w", "o", "ヲタク", "otaku", "penggemar fanatik (penulisan gaya khusus)", "enthusiast / otaku (stylized spelling)", { id: "Sangat jarang dipakai dalam bahasa Jepang modern; umumnya muncul untuk gaya teks.", en: "Very rare in modern Japanese; mostly used for stylistic or historical effect." }],
  ["n", "ン", "n", "basic", "n-single", "single", "パン", "pan", "roti", "bread", { id: "Bandingkan dengan ソ: goresan panjang ン ditarik dari bawah ke atas.", en: "Compare with ソ: the long stroke of ン sweeps upward from bottom-left." }],

  // Dakuten — 20
  ["ga", "ガ", "ga", "dakuten", "g", "a", "ガス", "gasu", "gas", "gas"],
  ["gi", "ギ", "gi", "dakuten", "g", "i", "ギター", "gitaa", "gitar", "guitar"],
  ["gu", "グ", "gu", "dakuten", "g", "u", "グラス", "gurasu", "gelas", "glass"],
  ["ge", "ゲ", "ge", "dakuten", "g", "e", "ゲーム", "geemu", "permainan", "game"],
  ["go", "ゴ", "go", "dakuten", "g", "o", "ゴミ", "gomi", "sampah", "trash"],

  ["za", "ザ", "za", "dakuten", "z", "a", "サイズ", "saizu", "ukuran", "size"],
  ["ji", "ジ", "ji", "dakuten", "z", "i", "ジム", "jimu", "pusat kebugaran", "gym"],
  ["zu", "ズ", "zu", "dakuten", "z", "u", "チーズ", "chiizu", "keju", "cheese"],
  ["ze", "ゼ", "ze", "dakuten", "z", "e", "ゼロ", "zero", "nol", "zero"],
  ["zo", "ゾ", "zo", "dakuten", "z", "o", "ゾーン", "zoon", "zona", "zone"],

  ["da", "ダ", "da", "dakuten", "d", "a", "ダンス", "dansu", "tari", "dance"],
  ["di", "ヂ", "ji", "dakuten", "d", "i", "ハナヂ", "hanaji", "mimisan (jarang ditulis katakana)", "nosebleed (rarely in katakana)", { id: "Sangat jarang dipakai; dibaca 'ji' seperti ジ.", en: "Very rare; pronounced 'ji' like ジ." }],
  ["du", "ヅ", "zu", "dakuten", "d", "u", "ツヅク", "tsuzuku", "berlanjut (jarang ditulis katakana)", "to continue (rarely in katakana)", { id: "Sangat jarang dipakai; dibaca 'zu' seperti ズ.", en: "Very rare; pronounced 'zu' like ズ." }],
  ["de", "デ", "de", "dakuten", "d", "e", "データ", "deeta", "data", "data"],
  ["do", "ド", "do", "dakuten", "d", "o", "ドア", "doa", "pintu", "door"],

  ["ba", "バ", "ba", "dakuten", "b", "a", "バス", "basu", "bus", "bus"],
  ["bi", "ビ", "bi", "dakuten", "b", "i", "ビル", "biru", "gedung", "building"],
  ["bu", "ブ", "bu", "dakuten", "b", "u", "ブーツ", "buutsu", "sepatu bot", "boots"],
  ["be", "ベ", "be", "dakuten", "b", "e", "ベッド", "beddo", "tempat tidur", "bed"],
  ["bo", "ボ", "bo", "dakuten", "b", "o", "ボール", "booru", "bola", "ball"],

  // Handakuten — 5
  ["pa", "パ", "pa", "handakuten", "p", "a", "パン", "pan", "roti", "bread"],
  ["pi", "ピ", "pi", "handakuten", "p", "i", "ピザ", "piza", "piza", "pizza"],
  ["pu", "プ", "pu", "handakuten", "p", "u", "プール", "puuru", "kolam renang", "pool"],
  ["pe", "ペ", "pe", "handakuten", "p", "e", "ペン", "pen", "pulpen", "pen"],
  ["po", "ポ", "po", "handakuten", "p", "o", "ポスト", "posuto", "kotak pos", "mailbox"],

  // Yoon — 33 (11 rows × 3)
  ["kya", "キャ", "kya", "yoon", "ky", "a", "キャンプ", "kyanpu", "berkemah", "camp"],
  ["kyu", "キュ", "kyu", "yoon", "ky", "u", "キュー", "kyuu", "antrean / isyarat", "cue / queue"],
  ["kyo", "キョ", "kyo", "yoon", "ky", "o", "キョリ", "kyori", "jarak (gaya katakana)", "distance (stylized)"],

  ["sha", "シャ", "sha", "yoon", "sh", "a", "シャツ", "shatsu", "kemeja", "shirt"],
  ["shu", "シュ", "shu", "yoon", "sh", "u", "シューズ", "shuuzu", "sepatu", "shoes"],
  ["sho", "ショ", "sho", "yoon", "sh", "o", "ショップ", "shoppu", "toko", "shop"],

  ["cha", "チャ", "cha", "yoon", "ch", "a", "チャンス", "chansu", "kesempatan", "chance"],
  ["chu", "チュ", "chu", "yoon", "ch", "u", "チューリップ", "chuurippu", "bunga tulip", "tulip"],
  ["cho", "チョ", "cho", "yoon", "ch", "o", "チョコ", "choko", "cokelat", "chocolate"],

  ["nya", "ニャ", "nya", "yoon", "ny", "a", "ニャー", "nyaa", "suara kucing", "meow"],
  ["nyu", "ニュ", "nyu", "yoon", "ny", "u", "ニュース", "nyuusu", "berita", "news"],
  ["nyo", "ニョ", "nyo", "yoon", "ny", "o", "ニョッキ", "nyokki", "gnocchi", "gnocchi"],

  ["hya", "ヒャ", "hya", "yoon", "hy", "a", "ヒャクエン", "hyakuen", "100 yen", "100 yen"],
  ["hyu", "ヒュ", "hyu", "yoon", "hy", "u", "ヒューズ", "hyuuzu", "sekering", "fuse"],
  ["hyo", "ヒョ", "hyo", "yoon", "hy", "o", "ヒョウ", "hyou", "macan tutul", "leopard"],

  ["mya", "ミャ", "mya", "yoon", "my", "a", "ミャンマー", "myanmaa", "Myanmar", "Myanmar"],
  ["myu", "ミュ", "myu", "yoon", "my", "u", "ミュージック", "myuujikku", "musik", "music"],
  ["myo", "ミョ", "myo", "yoon", "my", "o", "ミョウガ", "myouga", "jahe Jepang", "Japanese ginger"],

  ["rya", "リャ", "rya", "yoon", "ry", "a", "キャリヤ", "kyariya", "pembawa / karier", "carrier"],
  ["ryu", "リュ", "ryu", "yoon", "ry", "u", "リュック", "ryukku", "ransel", "backpack"],
  ["ryo", "リョ", "ryo", "yoon", "ry", "o", "リョウリ", "ryouri", "masakan", "cooking"],

  ["gya", "ギャ", "gya", "yoon", "gy", "a", "ギャラリー", "gyararii", "galeri", "gallery"],
  ["gyu", "ギュ", "gyu", "yoon", "gy", "u", "ギュッと", "gyutto", "dengan erat", "tightly"],
  ["gyo", "ギョ", "gyo", "yoon", "gy", "o", "ギョーザ", "gyooza", "pangsit gyoza", "gyoza"],

  ["ja", "ジャ", "ja", "yoon", "j", "a", "ジャム", "jamu", "selai", "jam"],
  ["ju", "ジュ", "ju", "yoon", "j", "u", "ジュース", "juusu", "jus", "juice"],
  ["jo", "ジョ", "jo", "yoon", "j", "o", "ジョギング", "jogingu", "lari santai", "jogging"],

  ["bya", "ビャ", "bya", "yoon", "by", "a", "ビャクヤ", "byakuya", "malam terang", "midnight sun"],
  ["byu", "ビュ", "byu", "yoon", "by", "u", "ビュー", "byuu", "pemandangan", "view"],
  ["byo", "ビョ", "byo", "yoon", "by", "o", "ビョウイン", "byouin", "rumah sakit", "hospital"],

  ["pya", "ピャ", "pya", "yoon", "py", "a", "ピャー", "pyaa", "bunyi melengking", "squeal"],
  ["pyu", "ピュ", "pyu", "yoon", "py", "u", "ピューマ", "pyuuma", "puma", "puma"],
  ["pyo", "ピョ", "pyo", "yoon", "py", "o", "ピョン", "pyon", "lompatan kecil", "hop"],
];

export const HIRAGANA_LIST: readonly KanaEntry[] = buildKanaList(
  "hiragana",
  HIRAGANA_RAW,
);
export const KATAKANA_LIST: readonly KanaEntry[] = buildKanaList(
  "katakana",
  KATAKANA_RAW,
);
export const ALL_KANA: readonly KanaEntry[] = [
  ...HIRAGANA_LIST,
  ...KATAKANA_LIST,
];

export {
  KANA_ROWS_BASIC,
  KANA_ROWS_DAKUTEN,
  KANA_ROWS_HANDAKUTEN,
  KANA_ROWS_YOON,
  KANA_VOWEL_COLS,
  KANA_YOON_COLS,
} from "@/lib/kana-layout";

export function getKanaSlug(entry: Pick<KanaEntry, "id">): string {
  return entry.id.replace(/^kana-/, "");
}

export function getKanaBySlug(slug: string): KanaEntry | undefined {
  return ALL_KANA.find((item) => getKanaSlug(item) === slug);
}

export function getKanaByScript(script: KanaScript): readonly KanaEntry[] {
  return script === "hiragana" ? HIRAGANA_LIST : KATAKANA_LIST;
}
