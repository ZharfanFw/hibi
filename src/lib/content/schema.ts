import { z } from "zod";

export const tierSchema = z.enum(["free", "pro"]);
export const sourceTypeSchema = z.enum(["original", "kanjivg", "jmdict", "kanjidic2"]);
export const jlptLevelSchema = z.enum(["N5", "N4", "N3"]);

export const bilingualTextSchema = z.object({
  id: z.string(),
  en: z.string().optional(),
});

export const provenanceSchema = z.object({
  source: z.enum(["jmdict", "kanjidic2", "kanjivg"]),
  sourceId: z.string(),
  license: z.string(),
  importedAt: z.string(),
});

export const translationStatusSchema = z.object({
  id: z.enum(["draft", "reviewed"]),
  en: z.enum(["draft", "reviewed"]).optional(),
});

export const audioSlotSchema = z.object({
  url: z.string().optional(),
  transcript: bilingualTextSchema.optional(),
  durationSec: z.number().positive().optional(),
});

export const tokenSegmentSchema = z.object({
  surface: z.string().min(1),
  reading: z.string().optional(),
  romaji: z.string().optional(),
  refId: z.string().min(1).optional(),
  preserveFurigana: z.boolean().optional(),
});

export const strokeOrderRefSchema = z.object({
  id: z.string().min(1),
  char: z.string().min(1),
  codepoint: z.string().regex(/^[0-9a-f]{5}$/),
  svgPath: z.string().regex(/^\/kanjivg\/[0-9a-f]{5}\.svg$/),
  strokeCount: z.number().int().positive(),
  sourceType: z.literal("kanjivg"),
  license: z.literal("CC BY-SA 3.0"),
});

export const kanaScriptSchema = z.enum(["hiragana", "katakana"]);
export const kanaCategorySchema = z.enum([
  "basic",
  "dakuten",
  "handakuten",
  "yoon",
]);
export const kanaRowSchema = z.enum([
  "a",
  "k",
  "s",
  "t",
  "n",
  "h",
  "m",
  "y",
  "r",
  "w",
  "n-single",
  "g",
  "z",
  "d",
  "b",
  "p",
  "ky",
  "sh",
  "ch",
  "ny",
  "hy",
  "my",
  "ry",
  "gy",
  "j",
  "by",
  "py",
]);
export const kanaColSchema = z.enum(["a", "i", "u", "e", "o", "single"]);

export const characterExampleSchema = z.object({
  word: z.string().min(1),
  reading: z.string().min(1),
  romaji: z.string().min(1),
  meaning: bilingualTextSchema,
  refId: z.string().min(1).optional(),
});

export const kanaSchema = z.object({
  id: z.string().min(1),
  script: kanaScriptSchema,
  category: kanaCategorySchema,
  char: z.string().min(1),
  romaji: z.string().min(1),
  row: kanaRowSchema,
  col: kanaColSchema,
  strokeOrderRefIds: z.array(z.string().min(1)),
  examples: z.array(characterExampleSchema).min(1),
  note: bilingualTextSchema.optional(),
  audio: audioSlotSchema.optional(),
  tier: tierSchema.optional(),
  sourceType: z.literal("original"),
});

export const kanjiSchema = z.object({
  id: z.string().min(1),
  char: z.string().min(1),
  onyomi: z.array(z.string()),
  kunyomi: z.array(z.string()),
  meaning: bilingualTextSchema,
  strokeCount: z.number().int().positive(),
  strokeOrderRefIds: z.array(z.string().min(1)),
  examples: z.array(characterExampleSchema).min(1),
  jlptLevel: jlptLevelSchema,
  pitchAccent: z.string().optional(),
  tier: tierSchema.optional(),
  sourceType: sourceTypeSchema,
  provenance: provenanceSchema.optional(),
  translationStatus: translationStatusSchema.optional(),
});

export const sentenceExampleSchema = z.object({
  segments: z.array(tokenSegmentSchema).min(1),
  translation: bilingualTextSchema,
  audio: audioSlotSchema.optional(),
});

export const vocabSchema = z.object({
  id: z.string().min(1),
  word: z.string().min(1),
  reading: z.string().min(1),
  romaji: z.string().min(1),
  meaning: bilingualTextSchema,
  partOfSpeech: z.enum([
    "noun",
    "godan-verb",
    "ichidan-verb",
    "irregular-verb",
    "i-adjective",
    "na-adjective",
    "adverb",
    "particle",
    "expression",
    "counter",
  ]),
  jlptLevel: jlptLevelSchema,
  examples: z.array(sentenceExampleSchema).min(1),
  audio: audioSlotSchema.optional(),
  pitchAccent: z.string().optional(),
  tier: tierSchema.optional(),
  sourceType: sourceTypeSchema,
  provenance: provenanceSchema.optional(),
  translationStatus: translationStatusSchema.optional(),
});

export const grammarCommonMistakeSchema = z.object({
  wrong: z.string().min(1),
  right: z.string().min(1),
  explanation: bilingualTextSchema,
});

export const grammarSchema = z.object({
  id: z.string().min(1),
  pattern: z.string().min(1),
  title: bilingualTextSchema,
  explanation: bilingualTextSchema,
  notes: bilingualTextSchema.optional(),
  formation: bilingualTextSchema.optional(),
  commonMistakes: z.array(grammarCommonMistakeSchema).optional(),
  confusedWithIds: z.array(z.string().min(1)).optional(),
  relatedIds: z.array(z.string().min(1)).optional(),
  isBridge: z.boolean().optional(),
  examples: z.array(sentenceExampleSchema).min(1),
  jlptLevel: jlptLevelSchema,
  tier: tierSchema.optional(),
  sourceType: sourceTypeSchema,
  provenance: provenanceSchema.optional(),
  translationStatus: translationStatusSchema.optional(),
});

export const quizOptionSchema = z.object({
  id: z.string().min(1),
  label: bilingualTextSchema,
});

export const starOrderSchema = z.object({
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  starSlotIndex: z.number().int().min(0).max(3),
  correctOrderOptionIds: z.array(z.string().min(1)).length(4),
});

export const ttsScriptSchema = z.object({
  text: z.string().min(1),
  rate: z.number().positive().max(2).optional(),
});

export const quizQuestionSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    "reading",
    "vocab",
    "grammar",
    "listening",
    "kanji",
    "situation",
  ]),
  prompt: bilingualTextSchema,
  segments: z.array(tokenSegmentSchema).optional(),
  options: z.array(quizOptionSchema),
  answerOptionId: z.string().min(1),
  explanation: bilingualTextSchema,
  audio: audioSlotSchema.optional(),
  refIds: z.array(z.string().min(1)).optional(),
  underlineText: z.string().min(1).optional(),
  stimulusId: z.string().min(1).optional(),
  mondaiId: z.string().min(1).optional(),
  starOrder: starOrderSchema.optional(),
  preserveFurigana: z.boolean().optional(),
  ttsScript: ttsScriptSchema.optional(),
});

export const dokkaiSchema = z.object({
  id: z.string().min(1),
  title: bilingualTextSchema,
  segments: z.array(tokenSegmentSchema).min(1),
  translation: bilingualTextSchema,
  questions: z.array(quizQuestionSchema).min(1),
  jlptLevel: jlptLevelSchema,
  audio: audioSlotSchema.optional(),
  tier: tierSchema.optional(),
  sourceType: sourceTypeSchema,
  provenance: provenanceSchema.optional(),
  translationStatus: translationStatusSchema.optional(),
});

export const furiganaModeSchema = z.enum(["all", "beyond-n5", "selective"]);

export const learningStageSchema = z.object({
  id: z.string().min(1),
  track: z.enum(["jlpt-n5", "jlpt-n4", "jlpt-n3"]),
  level: jlptLevelSchema,
  order: z.number().int().nonnegative(),
  title: bilingualTextSchema,
  description: bilingualTextSchema,
  defaultRomaji: z.boolean(),
  defaultFuriganaMode: furiganaModeSchema,
  optionalSkip: z.boolean(),
  unitIds: z.array(z.string().min(1)),
  reviewUnitId: z.string().min(1),
});

export const choukaiSchema = z.object({
  id: z.string().min(1),
  title: bilingualTextSchema,
  context: bilingualTextSchema,
  jlptLevel: jlptLevelSchema,
  segments: z.array(tokenSegmentSchema).min(1),
  audio: audioSlotSchema,
  ttsScript: ttsScriptSchema.optional(),
  questions: z.array(quizQuestionSchema).optional(),
  tier: tierSchema.optional(),
  sourceType: z.literal("original"),
});

export const unitDialogueTurnSchema = z.object({
  speaker: z.string().min(1),
  segments: z.array(tokenSegmentSchema).min(1),
  translation: bilingualTextSchema,
});

export const unitDialogueSchema = z.object({
  id: z.string().min(1),
  register: z.enum(["polite", "casual"]),
  title: bilingualTextSchema,
  context: bilingualTextSchema,
  turns: z.array(unitDialogueTurnSchema).min(2),
  audio: audioSlotSchema.optional(),
});

export const reviewConfusedPairSchema = z.object({
  title: bilingualTextSchema,
  items: z.array(bilingualTextSchema).min(2),
  tip: bilingualTextSchema,
});

export const reviewSummarySchema = z.object({
  patternMap: z.array(bilingualTextSchema).min(1),
  confusedPairs: z.array(reviewConfusedPairSchema),
});

export const learningUnitSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  order: z.number().int().positive(),
  level: jlptLevelSchema,
  stageId: z.string().min(1).optional(),
  unitKind: z.enum(["study", "review"]).optional(),
  title: bilingualTextSchema,
  summary: bilingualTextSchema,
  canDo: bilingualTextSchema.optional(),
  storyOpener: bilingualTextSchema.optional(),
  prerequisiteUnitIds: z.array(z.string().min(1)).optional(),
  estimatedMinutes: z.number().int().positive(),
  kanjiIds: z.array(z.string().min(1)),
  vocabIds: z.array(z.string().min(1)),
  coreVocabIds: z.array(z.string().min(1)).optional(),
  bonusVocabIds: z.array(z.string().min(1)).optional(),
  grammarIds: z.array(z.string().min(1)),
  dokkaiIds: z.array(z.string().min(1)),
  choukaiIds: z.array(z.string().min(1)).optional(),
  dialogues: z.array(unitDialogueSchema).optional(),
  cultureNote: bilingualTextSchema.optional(),
  reviewSummary: reviewSummarySchema.optional(),
  miniCheck: z.array(quizQuestionSchema).min(1),
  tier: tierSchema.optional(),
  sourceType: z.literal("original"),
});

export const examMondaiExampleSchema = z.object({
  prompt: bilingualTextSchema,
  segments: z.array(tokenSegmentSchema).optional(),
  options: z.array(quizOptionSchema),
  answerOptionId: z.string().min(1),
  arrangement: z.array(z.string()).optional(),
});

export const examMondaiSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  title: bilingualTextSchema,
  instruction: bilingualTextSchema,
  example: examMondaiExampleSchema.optional(),
  questionIds: z.array(z.string().min(1)).min(1),
});

export const examStimulusCardSchema = z.object({
  id: z.string().min(1),
  label: bilingualTextSchema,
  meta: z.array(bilingualTextSchema),
});

export const examStimulusSchema = z.object({
  id: z.string().min(1),
  kind: z.enum([
    "passage",
    "notice",
    "memo",
    "table",
    "route-cards",
    "situation-svg",
  ]),
  title: bilingualTextSchema.optional(),
  context: bilingualTextSchema.optional(),
  segments: z.array(tokenSegmentSchema).optional(),
  rows: z.array(z.array(bilingualTextSchema)).optional(),
  cards: z.array(examStimulusCardSchema).optional(),
  sceneId: z.string().min(1).optional(),
});

export const examScoringGroupSchema = z.enum([
  "language-knowledge",
  "listening",
]);

export const examSectionSchema = z.object({
  id: z.string().min(1),
  title: bilingualTextSchema,
  kind: z.enum([
    "vocab-kanji",
    "grammar-reading",
    "script-vocab",
    "conversation",
    "reading",
    "listening",
    "workplace",
  ]),
  timeLimitSec: z.number().int().positive(),
  allowFlag: z.boolean(),
  scoringGroup: examScoringGroupSchema.optional(),
  scaleMax: z.number().positive().optional(),
  preserveFurigana: z.boolean().optional(),
  mondai: z.array(examMondaiSchema).optional(),
  stimuli: z.array(examStimulusSchema).optional(),
  questions: z.array(quizQuestionSchema).min(1),
});

export const examPackageSchema = z.object({
  id: z.string().min(1),
  examType: z.enum(["jlpt", "jft", "ssw"]),
  sector: z.string().min(1).optional(),
  title: bilingualTextSchema,
  description: bilingualTextSchema,
  scaleMax: z.number().positive(),
  passingScore: z.number().nonnegative(),
  passingSectionMin: z.number().nonnegative().optional(),
  lockSectionBackNavigation: z.boolean(),
  sections: z.array(examSectionSchema).min(1),
  tier: tierSchema.optional(),
  sourceType: z.literal("original"),
});

export const contentBundleSchema = z.object({
  strokeOrderRefs: z.array(strokeOrderRefSchema),
  kana: z.array(kanaSchema),
  kanji: z.array(kanjiSchema),
  vocab: z.array(vocabSchema),
  grammar: z.array(grammarSchema),
  dokkai: z.array(dokkaiSchema),
  choukai: z.array(choukaiSchema).optional(),
  choukaiSlots: z.array(choukaiSchema).optional(),
  stages: z.array(learningStageSchema).optional(),
  units: z.array(learningUnitSchema),
  examPackages: z.array(examPackageSchema),
});

export type AudioSlot = z.infer<typeof audioSlotSchema>;
export type TokenSegment = z.infer<typeof tokenSegmentSchema>;
export type StrokeOrderRef = z.infer<typeof strokeOrderRefSchema>;
export type Provenance = z.infer<typeof provenanceSchema>;
export type TranslationStatus = z.infer<typeof translationStatusSchema>;
export type KanaScript = z.infer<typeof kanaScriptSchema>;
export type KanaCategory = z.infer<typeof kanaCategorySchema>;
export type KanaRow = z.infer<typeof kanaRowSchema>;
export type KanaCol = z.infer<typeof kanaColSchema>;
export type CharacterExample = z.infer<typeof characterExampleSchema>;
export type KanaEntry = z.infer<typeof kanaSchema>;
export type KanjiEntry = z.infer<typeof kanjiSchema>;
export type VocabEntry = z.infer<typeof vocabSchema>;
export type GrammarCommonMistake = z.infer<typeof grammarCommonMistakeSchema>;
export type GrammarEntry = z.infer<typeof grammarSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type StarOrderConfig = z.infer<typeof starOrderSchema>;
export type TtsScript = z.infer<typeof ttsScriptSchema>;
export type DokkaiEntry = z.infer<typeof dokkaiSchema>;
export type FuriganaMode = z.infer<typeof furiganaModeSchema>;
export type LearningStage = z.infer<typeof learningStageSchema>;
export type ChoukaiEntry = z.infer<typeof choukaiSchema>;
export type UnitDialogueTurn = z.infer<typeof unitDialogueTurnSchema>;
export type UnitDialogue = z.infer<typeof unitDialogueSchema>;
export type ReviewConfusedPair = z.infer<typeof reviewConfusedPairSchema>;
export type ReviewSummary = z.infer<typeof reviewSummarySchema>;
export type ExamMondaiExample = z.infer<typeof examMondaiExampleSchema>;
export type ExamMondai = z.infer<typeof examMondaiSchema>;
export type ExamStimulusCard = z.infer<typeof examStimulusCardSchema>;
export type ExamStimulus = z.infer<typeof examStimulusSchema>;
export type ExamScoringGroup = z.infer<typeof examScoringGroupSchema>;
export type ExamSection = z.infer<typeof examSectionSchema>;
export type ExamPackage = z.infer<typeof examPackageSchema>;
export type LearningUnit = z.infer<typeof learningUnitSchema>;
export type ContentBundle = z.infer<typeof contentBundleSchema>;
