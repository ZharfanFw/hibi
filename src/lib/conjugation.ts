import type { VocabEntry } from "@/lib/content/schema";

export type ConjugatablePartOfSpeech =
  | "godan-verb"
  | "ichidan-verb"
  | "irregular-verb"
  | "i-adjective"
  | "na-adjective";

export type ConjugationFormKey =
  | "dictionary"
  | "masu"
  | "te"
  | "nai"
  | "ta"
  | "potential"
  | "volitional";

export interface ConjugatedForm {
  key: ConjugationFormKey;
  surface: string;
  reading: string;
  romaji: string;
}

export interface ConjugationTable {
  partOfSpeech: ConjugatablePartOfSpeech;
  isException: boolean;
  forms: readonly ConjugatedForm[];
}

export interface ConjugationInput {
  word: string;
  reading: string;
  romaji: string;
  partOfSpeech: VocabEntry["partOfSpeech"];
}

interface GodanRule {
  kana: string;
  romaji: string;
  masu: readonly [kana: string, romaji: string];
  te: readonly [kana: string, romaji: string];
  nai: readonly [kana: string, romaji: string];
  ta: readonly [kana: string, romaji: string];
  potential: readonly [kana: string, romaji: string];
  volitional: readonly [kana: string, romaji: string];
}

const GODAN_RULES: readonly GodanRule[] = [
  {
    kana: "つ",
    romaji: "tsu",
    masu: ["ちます", "chimasu"],
    te: ["って", "tte"],
    nai: ["たない", "tanai"],
    ta: ["った", "tta"],
    potential: ["てる", "teru"],
    volitional: ["とう", "tou"],
  },
  {
    kana: "す",
    romaji: "su",
    masu: ["します", "shimasu"],
    te: ["して", "shite"],
    nai: ["さない", "sanai"],
    ta: ["した", "shita"],
    potential: ["せる", "seru"],
    volitional: ["そう", "sou"],
  },
  {
    kana: "る",
    romaji: "ru",
    masu: ["ります", "rimasu"],
    te: ["って", "tte"],
    nai: ["らない", "ranai"],
    ta: ["った", "tta"],
    potential: ["れる", "reru"],
    volitional: ["ろう", "rou"],
  },
  {
    kana: "む",
    romaji: "mu",
    masu: ["みます", "mimasu"],
    te: ["んで", "nde"],
    nai: ["まない", "manai"],
    ta: ["んだ", "nda"],
    potential: ["める", "meru"],
    volitional: ["もう", "mou"],
  },
  {
    kana: "ぶ",
    romaji: "bu",
    masu: ["びます", "bimasu"],
    te: ["んで", "nde"],
    nai: ["ばない", "banai"],
    ta: ["んだ", "nda"],
    potential: ["べる", "beru"],
    volitional: ["ぼう", "bou"],
  },
  {
    kana: "ぬ",
    romaji: "nu",
    masu: ["にます", "nimasu"],
    te: ["んで", "nde"],
    nai: ["なない", "nanai"],
    ta: ["んだ", "nda"],
    potential: ["ねる", "neru"],
    volitional: ["のう", "nou"],
  },
  {
    kana: "く",
    romaji: "ku",
    masu: ["きます", "kimasu"],
    te: ["いて", "ite"],
    nai: ["かない", "kanai"],
    ta: ["いた", "ita"],
    potential: ["ける", "keru"],
    volitional: ["こう", "kou"],
  },
  {
    kana: "ぐ",
    romaji: "gu",
    masu: ["ぎます", "gimasu"],
    te: ["いで", "ide"],
    nai: ["がない", "ganai"],
    ta: ["いだ", "ida"],
    potential: ["げる", "geru"],
    volitional: ["ごう", "gou"],
  },
  {
    kana: "う",
    romaji: "u",
    masu: ["います", "imasu"],
    te: ["って", "tte"],
    nai: ["わない", "wanai"],
    ta: ["った", "tta"],
    potential: ["える", "eru"],
    volitional: ["おう", "ou"],
  },
];

const CONJUGATABLE_POS = new Set<string>([
  "godan-verb",
  "ichidan-verb",
  "irregular-verb",
  "i-adjective",
  "na-adjective",
]);

export function isConjugatablePartOfSpeech(
  pos: VocabEntry["partOfSpeech"],
): pos is ConjugatablePartOfSpeech {
  return CONJUGATABLE_POS.has(pos);
}

function makeForm(
  key: ConjugationFormKey,
  surface: string,
  reading: string,
  romaji: string,
): ConjugatedForm {
  return { key, surface, reading, romaji };
}

function stripSuffix(value: string, suffix: string): string {
  return value.endsWith(suffix) ? value.slice(0, -suffix.length) : value;
}

function conjugateGodan(input: ConjugationInput): ConjugationTable | null {
  const { word, reading, romaji } = input;
  const rule = GODAN_RULES.find((entry) => reading.endsWith(entry.kana));
  if (!rule || !word.endsWith(rule.kana) || !romaji.endsWith(rule.romaji)) {
    return null;
  }

  const isAruException = (word === "ある" || word === "有る") && reading === "ある";
  const isIkuException =
    word === "行く" ||
    word === "いく" ||
    (word.endsWith("行く") && reading.endsWith("いく")) ||
    word.endsWith("ていく") ||
    word.endsWith("でいく");

  const wordStem = stripSuffix(word, rule.kana);
  const readingStem = stripSuffix(reading, rule.kana);
  const romajiStem = stripSuffix(romaji, rule.romaji);

  const teSuffix: readonly [string, string] = isIkuException
    ? ["って", "tte"]
    : rule.te;
  const taSuffix: readonly [string, string] = isIkuException
    ? ["った", "tta"]
    : rule.ta;

  return {
    partOfSpeech: "godan-verb",
    isException: isIkuException || isAruException,
    forms: [
      makeForm("dictionary", word, reading, romaji),
      makeForm(
        "masu",
        `${wordStem}${rule.masu[0]}`,
        `${readingStem}${rule.masu[0]}`,
        `${romajiStem}${rule.masu[1]}`,
      ),
      makeForm(
        "te",
        `${wordStem}${teSuffix[0]}`,
        `${readingStem}${teSuffix[0]}`,
        `${romajiStem}${teSuffix[1]}`,
      ),
      makeForm(
        "nai",
        isAruException ? "ない" : `${wordStem}${rule.nai[0]}`,
        isAruException ? "ない" : `${readingStem}${rule.nai[0]}`,
        isAruException ? "nai" : `${romajiStem}${rule.nai[1]}`,
      ),
      makeForm(
        "ta",
        `${wordStem}${taSuffix[0]}`,
        `${readingStem}${taSuffix[0]}`,
        `${romajiStem}${taSuffix[1]}`,
      ),
      makeForm(
        "potential",
        isAruException ? "ありえる" : `${wordStem}${rule.potential[0]}`,
        isAruException ? "ありえる" : `${readingStem}${rule.potential[0]}`,
        isAruException ? "arieru" : `${romajiStem}${rule.potential[1]}`,
      ),
      ...(isAruException
        ? []
        : [
            makeForm(
              "volitional",
              `${wordStem}${rule.volitional[0]}`,
              `${readingStem}${rule.volitional[0]}`,
              `${romajiStem}${rule.volitional[1]}`,
            ),
          ]),
    ],
  };
}

function conjugateIchidan(input: ConjugationInput): ConjugationTable | null {
  const { word, reading, romaji } = input;
  if (!reading.endsWith("る") || !word.endsWith("る") || !romaji.endsWith("ru")) {
    return null;
  }

  const wordStem = stripSuffix(word, "る");
  const readingStem = stripSuffix(reading, "る");
  const romajiStem = stripSuffix(romaji, "ru");

  return {
    partOfSpeech: "ichidan-verb",
    isException: false,
    forms: [
      makeForm("dictionary", word, reading, romaji),
      makeForm("masu", `${wordStem}ます`, `${readingStem}ます`, `${romajiStem}masu`),
      makeForm("te", `${wordStem}て`, `${readingStem}て`, `${romajiStem}te`),
      makeForm("nai", `${wordStem}ない`, `${readingStem}ない`, `${romajiStem}nai`),
      makeForm("ta", `${wordStem}た`, `${readingStem}た`, `${romajiStem}ta`),
      makeForm("potential", `${wordStem}られる`, `${readingStem}られる`, `${romajiStem}rareru`),
      makeForm("volitional", `${wordStem}よう`, `${readingStem}よう`, `${romajiStem}you`),
    ],
  };
}

function conjugateIrregular(input: ConjugationInput): ConjugationTable | null {
  const { word, reading, romaji } = input;

  if (word.endsWith("する") && reading.endsWith("する") && romaji.endsWith("suru")) {
    const wordStem = stripSuffix(word, "する");
    const readingStem = stripSuffix(reading, "する");
    const romajiStem = stripSuffix(romaji, "suru");
    return {
      partOfSpeech: "irregular-verb",
      isException: true,
      forms: [
        makeForm("dictionary", word, reading, romaji),
        makeForm("masu", `${wordStem}します`, `${readingStem}します`, `${romajiStem}shimasu`),
        makeForm("te", `${wordStem}して`, `${readingStem}して`, `${romajiStem}shite`),
        makeForm("nai", `${wordStem}しない`, `${readingStem}しない`, `${romajiStem}shinai`),
        makeForm("ta", `${wordStem}した`, `${readingStem}した`, `${romajiStem}shita`),
        makeForm("potential", `${wordStem}できる`, `${readingStem}できる`, `${romajiStem}dekiru`),
        makeForm("volitional", `${wordStem}しよう`, `${readingStem}しよう`, `${romajiStem}shiyou`),
      ],
    };
  }

  if (
    (word.endsWith("来る") ||
      word === "くる" ||
      word.endsWith("てくる") ||
      word.endsWith("でくる")) &&
    reading.endsWith("くる") &&
    romaji.endsWith("kuru")
  ) {
    const usesKanji = word.endsWith("来る");
    const wordStem = usesKanji ? stripSuffix(word, "来る") : stripSuffix(word, "くる");
    const readingStem = stripSuffix(reading, "くる");
    const romajiStem = stripSuffix(romaji, "kuru");
    const base = usesKanji ? "来" : "き";
    const naiBase = usesKanji ? "来" : "こ";

    return {
      partOfSpeech: "irregular-verb",
      isException: true,
      forms: [
        makeForm("dictionary", word, reading, romaji),
        makeForm("masu", `${wordStem}${base}ます`, `${readingStem}きます`, `${romajiStem}kimasu`),
        makeForm("te", `${wordStem}${base}て`, `${readingStem}きて`, `${romajiStem}kite`),
        makeForm("nai", `${wordStem}${naiBase}ない`, `${readingStem}こない`, `${romajiStem}konai`),
        makeForm("ta", `${wordStem}${base}た`, `${readingStem}きた`, `${romajiStem}kita`),
        makeForm("potential", `${wordStem}${naiBase}られる`, `${readingStem}こられる`, `${romajiStem}korareru`),
        makeForm("volitional", `${wordStem}${naiBase}よう`, `${readingStem}こよう`, `${romajiStem}koyou`),
      ],
    };
  }

  return null;
}

function conjugateIAdjective(input: ConjugationInput): ConjugationTable | null {
  const { word, reading, romaji } = input;
  if (!reading.endsWith("い") || !word.endsWith("い") || !romaji.endsWith("i")) {
    return null;
  }

  if ((word === "いい" || word === "良い") && reading === "いい") {
    return {
      partOfSpeech: "i-adjective",
      isException: true,
      forms: [
        makeForm("dictionary", word, reading, romaji),
        makeForm("masu", `${word}です`, "いいです", "ii desu"),
        makeForm("te", "よくて", "よくて", "yokute"),
        makeForm("nai", "よくない", "よくない", "yokunai"),
        makeForm("ta", "よかった", "よかった", "yokatta"),
      ],
    };
  }

  if (word === "良い" && reading === "よい") {
    return {
      partOfSpeech: "i-adjective",
      isException: true,
      forms: [
        makeForm("dictionary", word, reading, romaji),
        makeForm("masu", "良いです", "よいです", "yoi desu"),
        makeForm("te", "良くて", "よくて", "yokute"),
        makeForm("nai", "良くない", "よくない", "yokunai"),
        makeForm("ta", "良かった", "よかった", "yokatta"),
      ],
    };
  }

  const wordStem = stripSuffix(word, "い");
  const readingStem = stripSuffix(reading, "い");
  const romajiStem = stripSuffix(romaji, "i");

  return {
    partOfSpeech: "i-adjective",
    isException: false,
    forms: [
      makeForm("dictionary", word, reading, romaji),
      makeForm("masu", `${word}です`, `${reading}です`, `${romaji} desu`),
      makeForm("te", `${wordStem}くて`, `${readingStem}くて`, `${romajiStem}kute`),
      makeForm("nai", `${wordStem}くない`, `${readingStem}くない`, `${romajiStem}kunai`),
      makeForm("ta", `${wordStem}かった`, `${readingStem}かった`, `${romajiStem}katta`),
    ],
  };
}

function conjugateNaAdjective(input: ConjugationInput): ConjugationTable {
  const { word, reading, romaji } = input;
  return {
    partOfSpeech: "na-adjective",
    isException: false,
    forms: [
      makeForm("dictionary", `${word}だ`, `${reading}だ`, `${romaji} da`),
      makeForm("masu", `${word}です`, `${reading}です`, `${romaji} desu`),
      makeForm("te", `${word}で`, `${reading}で`, `${romaji} de`),
      makeForm("nai", `${word}じゃない`, `${reading}じゃない`, `${romaji} janai`),
      makeForm("ta", `${word}だった`, `${reading}だった`, `${romaji} datta`),
    ],
  };
}

export function conjugateVocab(input: ConjugationInput): ConjugationTable | null {
  switch (input.partOfSpeech) {
    case "godan-verb":
      return conjugateGodan(input);
    case "ichidan-verb":
      return conjugateIchidan(input);
    case "irregular-verb":
      return conjugateIrregular(input);
    case "i-adjective":
      return conjugateIAdjective(input);
    case "na-adjective":
      return conjugateNaAdjective(input);
    default:
      return null;
  }
}
