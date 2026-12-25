import type { DokkaiEntry, TokenSegment } from "@/lib/content/schema";

const s = (
  surface: string,
  romaji?: string,
  reading?: string,
  preserveFurigana?: boolean,
): TokenSegment => ({
  surface,
  ...(reading ? { reading } : {}),
  ...(romaji ? { romaji } : {}),
  ...(preserveFurigana ? { preserveFurigana: true } : {}),
});

/** Marks irregular/ateji readings so beyond-n5 preserves furigana. */
const sf = (surface: string, romaji: string, reading: string): TokenSegment =>
  s(surface, romaji, reading, true);

/**
 * Original JLPT N4 Stage 1 Unit 1 mini dokkai starring Raka, Miki, and Kenji.
 * Scenario: Miki's first-shift memo at the cafe near the station.
 */
export const DOKKAI_N4_S1_U01: readonly DokkaiEntry[] = [
  {
    id: "dokkai-n4-s1-u01-baito-memo",
    title: {
      id: "Memo Shift Pertama Raka dari Miki & Kenji",
      en: "Raka's First-Shift Memo from Miki & Kenji",
    },
    segments: [
      s("ラカさんへ\n", "Raka-san e\n"),
      sf("今日", "Kyou", "きょう"),
      s("から", "kara"),
      s("カフェの", "kafe no"),
      s("アルバイト", "arubaito", "あるばいと"),
      s("を", "o"),
      s("よろしく", "yoroshiku"),
      s("お願いします。", "onegai shimasu.", "おねがいします"),
      sf("昨日", "Kinou", "きのう"),
      s("、", ","),
      s("店長", "tenchou", "てんちょう"),
      s("の", "no"),
      s("ミキさんと", "Miki-san to"),
      s("ケンジさんで", "Kenji-san de"),
      s("シフト", "shifuto", "しふと"),
      s("を", "o"),
      s("話しました。", "hanashimashita.", "はなしました"),
      s("お店", "Omise", "おみせ"),
      s("の", "no"),
      s("窓", "mado", "まど"),
      s("から", "kara"),
      s("駅", "eki", "えき"),
      s("の", "no"),
      s("入口", "iriguchi", "いりぐち"),
      s("が", "ga"),
      s("見えます。", "miemasu.", "みえます"),
      s("奥", "Oku", "おく"),
      s("に", "ni"),
      s("いても、", "ite mo,"),
      s("ドアの", "doa no"),
      s("音", "oto", "おと"),
      s("が", "ga"),
      s("聞こえます。", "kikoemasu.", "きこえます"),
      s("ラカさんは", "Raka-san wa"),
      s("英語", "eigo", "えいご"),
      s("が", "ga"),
      s("話せる", "hanaseru", "はなせる"),
      s("ので、", "node,"),
      s("お客さん", "okyakusan", "おきゃくさん"),
      s("の", "no"),
      s("案内", "annai", "あんない"),
      s("と", "to"),
      s("メニューの", "menyuu no"),
      s("翻訳", "honyaku", "ほんやく"),
      s("を", "o"),
      s("手伝って", "tetsudatte", "てつだって"),
      s("ください。", "kudasai."),
      s("重たい", "Omotai", "おもたい"),
      s("箱", "hako", "はこ"),
      s("は", "wa"),
      sf("二人", "futari", "ふたり"),
      s("で", "de"),
      s("運びましょう。", "hakobimashou.", "はこびましょう"),
      s("レジは", "Reji wa", "れじは"),
      s("まだ", "mada"),
      sf("一人", "hitori", "ひとり"),
      s("では", "de wa"),
      s("むずかしい", "muzukashii"),
      s("と思うので、", "to omou node,", "とおもうので"),
      sf("明日", "ashita", "あした"),
      s("は", "wa"),
      s("ケンジさんが", "Kenji-san ga"),
      s("横", "yoko", "よこ"),
      s("で", "de"),
      s("教えます。", "oshiemasu.", "おしえます"),
      s("それから、", "Sorekara,"),
      s("大人", "otona", "おとな", true),
      s("二名", "nimei", "にめい"),
      s("の", "no"),
      s("予約", "yoyaku", "よやく"),
      s("の", "no"),
      s("メモが", "memo ga"),
      s("まだ", "mada"),
      s("見つかりません。", "mitsukarimasen.", "みつかりません"),
      s("レジの", "Reji no", "れじの"),
      s("近く", "chikaku", "ちかく"),
      s("を", "o"),
      s("探して", "sagashite", "さがして"),
      s("ください。", "kudasai."),
      s("まちがいが", "Machigai ga"),
      s("あったら、", "attara,"),
      s("ケンジさんに", "Kenji-san ni"),
      s("聞いて", "kiite", "きいて"),
      s("直して", "naoshite", "なおして"),
      s("くださいね。", "kudasai ne."),
      s(" — ミキ・ケンジ", " — Miki & Kenji"),
    ],
    translation: {
      id: "Kepada Raka, mulai hari ini mohon kerja samanya untuk baito di kafe. Kemarin, manajer Miki dan Kenji sudah membahas jadwal shift. Dari jendela toko, pintu masuk stasiun terlihat. Meski di bagian belakang, bunyi pintu tetap terdengar. Karena Raka bisa berbahasa Inggris, tolong bantu memandu pelanggan dan menerjemahkan menu. Kotak yang berat mari kita angkut berdua. Soal kasir mungkin masih sulit jika sendirian, jadi besok Kenji akan mengajari di sebelahmu. Lalu, catatan reservasi untuk dua orang dewasa belum ditemukan. Tolong cari di dekat meja kasir. Jika ada kesalahan, tanyakan pada Kenji lalu betulkan ya. — Miki & Kenji",
      en: "To Raka, thank you for starting your cafe part-time job today. Yesterday, manager Miki and Kenji talked over the shifts. The station entrance is visible from the cafe window, and the door sound can be heard even from the back. Since you can speak English, please help guide customers and translate the menu. Let us carry the heavy boxes together. Since the register is probably still tough alone, Kenji will teach you beside it tomorrow. Also, a reservation note for two adults still has not been found—please look near the register. If there is a mistake, check with Kenji and fix it. — Miki & Kenji",
    },
    questions: [
      {
        id: "dokkai-n4-s1-u01-baito-memo-q1",
        type: "reading",
        prompt: {
          id: "Berdasarkan memo tersebut, tugas apa yang diminta langsung kepada Raka karena kemampuannya berbahasa Inggris?",
          en: "According to the memo, which tasks is Raka asked to help with because he can speak English?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Mengoperasikan mesin kasir sendirian mulai hari ini",
              en: "Running the cash register alone starting today",
            },
          },
          {
            id: "b",
            label: {
              id: "Memandu pelanggan dan membantu menerjemahkan menu",
              en: "Guiding customers and helping translate the menu",
            },
          },
          {
            id: "c",
            label: {
              id: "Membuat jadwal shift baru menggantikan manajer Miki",
              en: "Making a new shift schedule in place of manager Miki",
            },
          },
          {
            id: "d",
            label: {
              id: "Mengangkat seluruh kotak berat seorang diri",
              en: "Carrying all the heavy boxes by himself",
            },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Memo menyebut 「英語が話せるので、お客さんの案内とメニューの翻訳を手伝ってください」. Kasir (a) justru ditemani Kenji besok, jadwal shift (c) sudah dibahas Miki dan Kenji kemarin, dan kotak berat (d) diangkut berdua (二人で運びましょう).",
          en: "The memo explicitly links English ability to guiding customers and translating the menu. Kenji helps at the register tomorrow, the shift was set yesterday, and heavy boxes are carried by two people.",
        },
        refIds: [
          "grammar-n4-potential-form",
          "grammar-n4-potential-ga-wo",
          "vocab-n4-annai-suru",
          "vocab-n4-honyaku-suru",
        ],
      },
      {
        id: "dokkai-n4-s1-u01-baito-memo-q2",
        type: "reading",
        prompt: {
          id: "Benda apa yang diminta untuk dicari oleh Raka di dekat mesin kasir?",
          en: "What item is Raka asked to look for near the cash register?",
        },
        options: [
          {
            id: "a",
            label: {
              id: "Kunci pintu masuk stasiun",
              en: "The key to the station entrance",
            },
          },
          {
            id: "b",
            label: {
              id: "Catatan reservasi untuk dua orang dewasa",
              en: "The reservation note for two adults",
            },
          },
          {
            id: "c",
            label: {
              id: "Buku catatan bahasa Inggris milik Haruka",
              en: "Haruka's English notebook",
            },
          },
          {
            id: "d",
            label: {
              id: "Surat kontrak shift milik Kenji",
              en: "Kenji's shift contract letter",
            },
          },
        ],
        answerOptionId: "b",
        explanation: {
          id: "Di akhir memo tertulis 「大人二名の予約のメモがまだ見つかりません。レジの近くを探してください。」 yang berarti catatan reservasi dua orang dewasa belum ditemukan.",
          en: "The memo says the reservation memo for two adults has not been found yet and asks Raka to check near the register.",
        },
        refIds: ["vocab-n4-yoyaku-suru", "vocab-n4-mitsukaru", "vocab-n4-sagasu"],
      },
    ],
    jlptLevel: "N4",
    tier: "free",
    sourceType: "original",
    translationStatus: { id: "reviewed", en: "reviewed" },
  },
];
