import { describe, expect, it } from "vitest";
import { VOCAB_N5 } from "@/data/vocab-n5";
import { conjugateVocab, isConjugatablePartOfSpeech } from "./conjugation";

function formsByKey(
  result: ReturnType<typeof conjugateVocab>,
): Record<string, { surface: string; reading: string; romaji: string }> {
  if (!result) {
    throw new Error("Expected conjugation table, received null.");
  }
  return Object.fromEntries(
    result.forms.map((form) => [
      form.key,
      { surface: form.surface, reading: form.reading, romaji: form.romaji },
    ]),
  );
}

describe("conjugateVocab", () => {
  it("returns null for non-conjugatable parts of speech", () => {
    expect(
      conjugateVocab({
        word: "本",
        reading: "ほん",
        romaji: "hon",
        partOfSpeech: "noun",
      }),
    ).toBeNull();
    expect(
      conjugateVocab({
        word: "毎日",
        reading: "まいにち",
        romaji: "mainichi",
        partOfSpeech: "adverb",
      }),
    ).toBeNull();
  });

  it("conjugates godan verbs across all consonant endings", () => {
    const cases = [
      {
        input: { word: "買う", reading: "かう", romaji: "kau", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "買う", reading: "かう", romaji: "kau" },
          masu: { surface: "買います", reading: "かいます", romaji: "kaimasu" },
          te: { surface: "買って", reading: "かって", romaji: "katte" },
          nai: { surface: "買わない", reading: "かわない", romaji: "kawanai" },
          ta: { surface: "買った", reading: "かった", romaji: "katta" },
          potential: { surface: "買える", reading: "かえる", romaji: "kaeru" },
          volitional: { surface: "買おう", reading: "かおう", romaji: "kaou" },
        },
      },
      {
        input: { word: "待つ", reading: "まつ", romaji: "matsu", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "待つ", reading: "まつ", romaji: "matsu" },
          masu: { surface: "待ちます", reading: "まちます", romaji: "machimasu" },
          te: { surface: "待って", reading: "まって", romaji: "matte" },
          nai: { surface: "待たない", reading: "またない", romaji: "matanai" },
          ta: { surface: "待った", reading: "まった", romaji: "matta" },
          potential: { surface: "待てる", reading: "まてる", romaji: "materu" },
          volitional: { surface: "待とう", reading: "まとう", romaji: "matou" },
        },
      },
      {
        input: { word: "帰る", reading: "かえる", romaji: "kaeru", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "帰る", reading: "かえる", romaji: "kaeru" },
          masu: { surface: "帰ります", reading: "かえります", romaji: "kaerimasu" },
          te: { surface: "帰って", reading: "かえって", romaji: "kaette" },
          nai: { surface: "帰らない", reading: "かえらない", romaji: "kaeranai" },
          ta: { surface: "帰った", reading: "かえった", romaji: "kaetta" },
          potential: { surface: "帰れる", reading: "かえれる", romaji: "kaereru" },
          volitional: { surface: "帰ろう", reading: "かえろう", romaji: "kaerou" },
        },
      },
      {
        input: { word: "飲む", reading: "のむ", romaji: "nomu", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "飲む", reading: "のむ", romaji: "nomu" },
          masu: { surface: "飲みます", reading: "のみます", romaji: "nomimasu" },
          te: { surface: "飲んで", reading: "のんで", romaji: "nonde" },
          nai: { surface: "飲まない", reading: "のまない", romaji: "nomanai" },
          ta: { surface: "飲んだ", reading: "のんだ", romaji: "nonda" },
          potential: { surface: "飲める", reading: "のめる", romaji: "nomeru" },
          volitional: { surface: "飲もう", reading: "のもう", romaji: "nomou" },
        },
      },
      {
        input: { word: "遊ぶ", reading: "あそぶ", romaji: "asobu", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "遊ぶ", reading: "あそぶ", romaji: "asobu" },
          masu: { surface: "遊びます", reading: "あそびます", romaji: "asobimasu" },
          te: { surface: "遊んで", reading: "あそんで", romaji: "asonde" },
          nai: { surface: "遊ばない", reading: "あそばない", romaji: "asobanai" },
          ta: { surface: "遊んだ", reading: "あそんだ", romaji: "asonda" },
          potential: { surface: "遊べる", reading: "あそべる", romaji: "asoberu" },
          volitional: { surface: "遊ぼう", reading: "あそぼう", romaji: "asobou" },
        },
      },
      {
        input: { word: "死ぬ", reading: "しぬ", romaji: "shinu", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "死ぬ", reading: "しぬ", romaji: "shinu" },
          masu: { surface: "死にます", reading: "しにます", romaji: "shinimasu" },
          te: { surface: "死んで", reading: "しんで", romaji: "shinde" },
          nai: { surface: "死なない", reading: "しなない", romaji: "shinanai" },
          ta: { surface: "死んだ", reading: "しんだ", romaji: "shinda" },
          potential: { surface: "死ねる", reading: "しねる", romaji: "shineru" },
          volitional: { surface: "死のう", reading: "しのう", romaji: "shinou" },
        },
      },
      {
        input: { word: "書く", reading: "かく", romaji: "kaku", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "書く", reading: "かく", romaji: "kaku" },
          masu: { surface: "書きます", reading: "かきます", romaji: "kakimasu" },
          te: { surface: "書いて", reading: "かいて", romaji: "kaite" },
          nai: { surface: "書かない", reading: "かかない", romaji: "kakanai" },
          ta: { surface: "書いた", reading: "かいた", romaji: "kaita" },
          potential: { surface: "書ける", reading: "かける", romaji: "kakeru" },
          volitional: { surface: "書こう", reading: "かこう", romaji: "kakou" },
        },
      },
      {
        input: { word: "泳ぐ", reading: "およぐ", romaji: "oyogu", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "泳ぐ", reading: "およぐ", romaji: "oyogu" },
          masu: { surface: "泳ぎます", reading: "およぎます", romaji: "oyogimasu" },
          te: { surface: "泳いで", reading: "およいで", romaji: "oyoide" },
          nai: { surface: "泳がない", reading: "およがない", romaji: "oyoganai" },
          ta: { surface: "泳いだ", reading: "およいだ", romaji: "oyoida" },
          potential: { surface: "泳げる", reading: "およげる", romaji: "oyogeru" },
          volitional: { surface: "泳ごう", reading: "およごう", romaji: "oyogou" },
        },
      },
      {
        input: { word: "話す", reading: "はなす", romaji: "hanasu", partOfSpeech: "godan-verb" as const },
        expected: {
          dictionary: { surface: "話す", reading: "はなす", romaji: "hanasu" },
          masu: { surface: "話します", reading: "はなします", romaji: "hanashimasu" },
          te: { surface: "話して", reading: "はなして", romaji: "hanashite" },
          nai: { surface: "話さない", reading: "はなさない", romaji: "hanasanai" },
          ta: { surface: "話した", reading: "はなした", romaji: "hanashita" },
          potential: { surface: "話せる", reading: "はなせる", romaji: "hanaseru" },
          volitional: { surface: "話そう", reading: "はなそう", romaji: "hanasou" },
        },
      },
    ];

    for (const { input, expected } of cases) {
      const result = conjugateVocab(input);
      expect(result?.isException).toBe(false);
      expect(formsByKey(result)).toEqual(expected);
    }
  });

  it("handles the godan exceptions 行く (iku) and ある (aru), plus compound ていく/てくる", () => {
    const result = conjugateVocab({
      word: "行く",
      reading: "いく",
      romaji: "iku",
      partOfSpeech: "godan-verb",
    });

    expect(result?.isException).toBe(true);
    expect(formsByKey(result)).toEqual({
      dictionary: { surface: "行く", reading: "いく", romaji: "iku" },
      masu: { surface: "行きます", reading: "いきます", romaji: "ikimasu" },
      te: { surface: "行って", reading: "いって", romaji: "itte" },
      nai: { surface: "行かない", reading: "いかない", romaji: "ikanai" },
      ta: { surface: "行った", reading: "いった", romaji: "itta" },
      potential: { surface: "行ける", reading: "いける", romaji: "ikeru" },
      volitional: { surface: "行こう", reading: "いこう", romaji: "ikou" },
    });

    const aru = conjugateVocab({
      word: "ある",
      reading: "ある",
      romaji: "aru",
      partOfSpeech: "godan-verb",
    });
    expect(aru?.isException).toBe(true);
    expect(formsByKey(aru).nai).toEqual({
      surface: "ない",
      reading: "ない",
      romaji: "nai",
    });
    expect(formsByKey(aru).potential).toEqual({
      surface: "ありえる",
      reading: "ありえる",
      romaji: "arieru",
    });
    expect(formsByKey(aru).volitional).toBeUndefined();

    const motteiku = conjugateVocab({
      word: "もっていく",
      reading: "もっていく",
      romaji: "motteiku",
      partOfSpeech: "godan-verb",
    });
    expect(motteiku?.isException).toBe(true);
    expect(formsByKey(motteiku).te.surface).toBe("もっていって");

    const mottekuru = conjugateVocab({
      word: "もってくる",
      reading: "もってくる",
      romaji: "mottekuru",
      partOfSpeech: "irregular-verb",
    });
    expect(mottekuru?.isException).toBe(true);
    expect(formsByKey(mottekuru).nai.surface).toBe("もってこない");
  });

  it("returns null when romaji ending does not match part of speech suffix", () => {
    expect(
      conjugateVocab({
        word: "飲む",
        reading: "のむ",
        romaji: "nom",
        partOfSpeech: "godan-verb",
      }),
    ).toBeNull();
    expect(
      conjugateVocab({
        word: "食べる",
        reading: "たべる",
        romaji: "tabe",
        partOfSpeech: "ichidan-verb",
      }),
    ).toBeNull();
    expect(
      conjugateVocab({
        word: "大きい",
        reading: "おおきい",
        romaji: "ook",
        partOfSpeech: "i-adjective",
      }),
    ).toBeNull();
  });

  it("conjugates ichidan verbs", () => {
    const eat = conjugateVocab({
      word: "食べる",
      reading: "たべる",
      romaji: "taberu",
      partOfSpeech: "ichidan-verb",
    });
    expect(eat?.isException).toBe(false);
    expect(formsByKey(eat)).toEqual({
      dictionary: { surface: "食べる", reading: "たべる", romaji: "taberu" },
      masu: { surface: "食べます", reading: "たべます", romaji: "tabemasu" },
      te: { surface: "食べて", reading: "たべて", romaji: "tabete" },
      nai: { surface: "食べない", reading: "たべない", romaji: "tabenai" },
      ta: { surface: "食べた", reading: "たべた", romaji: "tabeta" },
      potential: { surface: "食べられる", reading: "たべられる", romaji: "taberareru" },
      volitional: { surface: "食べよう", reading: "たべよう", romaji: "tabeyou" },
    });

    const see = conjugateVocab({
      word: "見る",
      reading: "みる",
      romaji: "miru",
      partOfSpeech: "ichidan-verb",
    });
    expect(formsByKey(see)).toEqual({
      dictionary: { surface: "見る", reading: "みる", romaji: "miru" },
      masu: { surface: "見ます", reading: "みます", romaji: "mimasu" },
      te: { surface: "見て", reading: "みて", romaji: "mite" },
      nai: { surface: "見ない", reading: "みない", romaji: "minai" },
      ta: { surface: "見た", reading: "みた", romaji: "mita" },
      potential: { surface: "見られる", reading: "みられる", romaji: "mirareru" },
      volitional: { surface: "見よう", reading: "みよう", romaji: "miyou" },
    });
  });

  it("conjugates irregular verbs する, compound する verbs, and 来る", () => {
    const suru = conjugateVocab({
      word: "する",
      reading: "する",
      romaji: "suru",
      partOfSpeech: "irregular-verb",
    });
    expect(suru?.isException).toBe(true);
    expect(formsByKey(suru)).toEqual({
      dictionary: { surface: "する", reading: "する", romaji: "suru" },
      masu: { surface: "します", reading: "します", romaji: "shimasu" },
      te: { surface: "して", reading: "して", romaji: "shite" },
      nai: { surface: "しない", reading: "しない", romaji: "shinai" },
      ta: { surface: "した", reading: "した", romaji: "shita" },
      potential: { surface: "できる", reading: "できる", romaji: "dekiru" },
      volitional: { surface: "しよう", reading: "しよう", romaji: "shiyou" },
    });

    const study = conjugateVocab({
      word: "勉強する",
      reading: "べんきょうする",
      romaji: "benkyou suru",
      partOfSpeech: "irregular-verb",
    });
    expect(study?.isException).toBe(true);
    expect(formsByKey(study)).toEqual({
      dictionary: { surface: "勉強する", reading: "べんきょうする", romaji: "benkyou suru" },
      masu: { surface: "勉強します", reading: "べんきょうします", romaji: "benkyou shimasu" },
      te: { surface: "勉強して", reading: "べんきょうして", romaji: "benkyou shite" },
      nai: { surface: "勉強しない", reading: "べんきょうしない", romaji: "benkyou shinai" },
      ta: { surface: "勉強した", reading: "べんきょうした", romaji: "benkyou shita" },
      potential: { surface: "勉強できる", reading: "べんきょうできる", romaji: "benkyou dekiru" },
      volitional: { surface: "勉強しよう", reading: "べんきょうしよう", romaji: "benkyou shiyou" },
    });

    const kuru = conjugateVocab({
      word: "来る",
      reading: "くる",
      romaji: "kuru",
      partOfSpeech: "irregular-verb",
    });
    expect(kuru?.isException).toBe(true);
    expect(formsByKey(kuru)).toEqual({
      dictionary: { surface: "来る", reading: "くる", romaji: "kuru" },
      masu: { surface: "来ます", reading: "きます", romaji: "kimasu" },
      te: { surface: "来て", reading: "きて", romaji: "kite" },
      nai: { surface: "来ない", reading: "こない", romaji: "konai" },
      ta: { surface: "来た", reading: "きた", romaji: "kita" },
      potential: { surface: "来られる", reading: "こられる", romaji: "korareru" },
      volitional: { surface: "来よう", reading: "こよう", romaji: "koyou" },
    });

    const kuruKana = conjugateVocab({
      word: "くる",
      reading: "くる",
      romaji: "kuru",
      partOfSpeech: "irregular-verb",
    });
    expect(formsByKey(kuruKana).potential).toEqual({
      surface: "こられる",
      reading: "こられる",
      romaji: "korareru",
    });
    expect(formsByKey(kuruKana).volitional).toEqual({
      surface: "こよう",
      reading: "こよう",
      romaji: "koyou",
    });
  });

  it("conjugates i-adjectives including the いい/よい exception", () => {
    const big = conjugateVocab({
      word: "大きい",
      reading: "おおきい",
      romaji: "ookii",
      partOfSpeech: "i-adjective",
    });
    expect(big?.isException).toBe(false);
    expect(formsByKey(big)).toEqual({
      dictionary: { surface: "大きい", reading: "おおきい", romaji: "ookii" },
      masu: { surface: "大きいです", reading: "おおきいです", romaji: "ookii desu" },
      te: { surface: "大きくて", reading: "おおきくて", romaji: "ookikute" },
      nai: { surface: "大きくない", reading: "おおきくない", romaji: "ookikunai" },
      ta: { surface: "大きかった", reading: "おおきかった", romaji: "ookikatta" },
    });

    const good = conjugateVocab({
      word: "いい",
      reading: "いい",
      romaji: "ii",
      partOfSpeech: "i-adjective",
    });
    expect(good?.isException).toBe(true);
    expect(formsByKey(good)).toEqual({
      dictionary: { surface: "いい", reading: "いい", romaji: "ii" },
      masu: { surface: "いいです", reading: "いいです", romaji: "ii desu" },
      te: { surface: "よくて", reading: "よくて", romaji: "yokute" },
      nai: { surface: "よくない", reading: "よくない", romaji: "yokunai" },
      ta: { surface: "よかった", reading: "よかった", romaji: "yokatta" },
    });

    const goodKanji = conjugateVocab({
      word: "良い",
      reading: "よい",
      romaji: "yoi",
      partOfSpeech: "i-adjective",
    });
    expect(goodKanji?.isException).toBe(true);
    expect(formsByKey(goodKanji)).toEqual({
      dictionary: { surface: "良い", reading: "よい", romaji: "yoi" },
      masu: { surface: "良いです", reading: "よいです", romaji: "yoi desu" },
      te: { surface: "良くて", reading: "よくて", romaji: "yokute" },
      nai: { surface: "良くない", reading: "よくない", romaji: "yokunai" },
      ta: { surface: "良かった", reading: "よかった", romaji: "yokatta" },
    });
  });

  it("conjugates na-adjectives including those ending in い like きれい", () => {
    const clean = conjugateVocab({
      word: "きれい",
      reading: "きれい",
      romaji: "kirei",
      partOfSpeech: "na-adjective",
    });
    expect(clean?.isException).toBe(false);
    expect(formsByKey(clean)).toEqual({
      dictionary: { surface: "きれいだ", reading: "きれいだ", romaji: "kirei da" },
      masu: { surface: "きれいです", reading: "きれいです", romaji: "kirei desu" },
      te: { surface: "きれいで", reading: "きれいで", romaji: "kirei de" },
      nai: { surface: "きれいじゃない", reading: "きれいじゃない", romaji: "kirei janai" },
      ta: { surface: "きれいだった", reading: "きれいだった", romaji: "kirei datta" },
    });
  });

  it("generates expected conjugation forms for every conjugatable N5 vocab entry", () => {
    const conjugatable = VOCAB_N5.filter((entry) =>
      isConjugatablePartOfSpeech(entry.partOfSpeech),
    );
    expect(conjugatable.length).toBeGreaterThan(0);

    for (const entry of conjugatable) {
      const table = conjugateVocab(entry);
      expect(table, `Missing conjugation table for ${entry.id}`).not.toBeNull();
      const isAru = (entry.word === "ある" || entry.word === "有る") && entry.reading === "ある";
      const isVerb =
        entry.partOfSpeech === "godan-verb" ||
        entry.partOfSpeech === "ichidan-verb" ||
        entry.partOfSpeech === "irregular-verb";
      const expectedKeys = isVerb
        ? isAru
          ? ["dictionary", "masu", "te", "nai", "ta", "potential"]
          : ["dictionary", "masu", "te", "nai", "ta", "potential", "volitional"]
        : ["dictionary", "masu", "te", "nai", "ta"];
      expect(table?.forms.map((form) => form.key)).toEqual(expectedKeys);
    }
  });
});
