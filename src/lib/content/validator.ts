import { DOMAIN_SLUG_PREFIXES, type SlugDomain } from "./routes";
import {
  contentBundleSchema,
  type AudioSlot,
  type ChoukaiEntry,
  type ContentBundle,
  type ExamPackage,
  type LearningStage,
  type Provenance,
  type QuizQuestion,
  type TokenSegment,
  type TranslationStatus,
} from "./schema";
import type { BilingualText } from "@/lib/i18n";

type JlptLevel = ContentBundle["kanji"][number]["jlptLevel"];
type IssueSeverity = "error" | "warning";

interface LevelPolicy {
  draftSeverity: IssueSeverity;
  templateSeverity: IssueSeverity;
  duplicateCoreVocabSeverity: IssueSeverity;
}

const LEVEL_POLICIES: Readonly<Record<JlptLevel, LevelPolicy>> = {
  N5: {
    draftSeverity: "error",
    templateSeverity: "error",
    duplicateCoreVocabSeverity: "warning",
  },
  N4: {
    draftSeverity: "error",
    templateSeverity: "error",
    duplicateCoreVocabSeverity: "error",
  },
  N3: {
    draftSeverity: "warning",
    templateSeverity: "warning",
    duplicateCoreVocabSeverity: "warning",
  },
};

function issueBucket(
  severity: IssueSeverity,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
): ValidationIssue[] {
  return severity === "error" ? errors : warnings;
}

interface BundleIndex {
  strokeOrderMap: Map<string, { svgPath: string; strokeCount: number }>;
  knownIds: Set<string>;
  knownKanjiIds: Set<string>;
  knownVocabIds: Set<string>;
  knownGrammarIds: Set<string>;
  knownDokkaiIds: Set<string>;
  knownChoukaiIds: Set<string>;
  knownStageIds: Set<string>;
  knownUnitIds: Set<string>;
  unitLevelById: Map<string, JlptLevel>;
  vocabLevelById: Map<string, JlptLevel>;
  choukaiList: ChoukaiEntry[];
  stageList: LearningStage[];
}

interface MappedCoverage {
  mappedKanjiIds: Set<string>;
  mappedVocabIds: Set<string>;
  mappedGrammarIds: Set<string>;
  mappedDokkaiIds: Set<string>;
  mappedChoukaiIds: Set<string>;
  coreVocabAssignments: Map<string, string[]>;
}

export type ValidationIssueCode =
  | "schema_error"
  | "duplicate_id"
  | "duplicate_slug"
  | "empty_id_text"
  | "missing_cross_link"
  | "missing_unit_reference"
  | "missing_stage_reference"
  | "missing_choukai_reference"
  | "missing_provenance"
  | "missing_stroke_order"
  | "invalid_answer_key"
  | "missing_en_translation"
  | "missing_audio_url"
  | "missing_audio_file"
  | "draft_translation"
  | "template_example_detected"
  | "unmapped_n5_item"
  | "unmapped_n4_item"
  | "duplicate_vocab_unit_assignment";

export interface ValidationIssue {
  code: ValidationIssueCode;
  path: string;
  itemId?: string;
  message: string;
}

export interface ContentCounts {
  strokeOrderRefs: number;
  kana: number;
  kanji: number;
  vocab: number;
  grammar: number;
  dokkai: number;
  choukai: number;
  stages: number;
  units: number;
  examPackages: number;
}

export interface ContentValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  counts: ContentCounts;
}

export interface ValidateContentOptions {
  availableSvgPaths?: ReadonlySet<string>;
  availableAudioPaths?: ReadonlySet<string>;
}

const EMPTY_COUNTS: ContentCounts = {
  strokeOrderRefs: 0,
  kana: 0,
  kanji: 0,
  vocab: 0,
  grammar: 0,
  dokkai: 0,
  choukai: 0,
  stages: 0,
  units: 0,
  examPackages: 0,
};

const TEMPLATE_EXAMPLE_ID_RE = /^ini adalah\b/i;

function registerDomainSlug(
  seenSlugs: Map<string, { itemId: string; path: string }>,
  domain: SlugDomain,
  itemId: string,
  path: string,
  errors: ValidationIssue[],
) {
  const slug = itemId.replace(DOMAIN_SLUG_PREFIXES[domain], "");
  const existing = seenSlugs.get(slug);
  if (existing) {
    errors.push({
      code: "duplicate_slug",
      path,
      itemId,
      message: `Duplicate ${domain} URL slug "${slug}" at ${path} (already used by "${existing.itemId}" at ${existing.path}).`,
    });
    return;
  }
  seenSlugs.set(slug, { itemId, path });
}

function checkBilingual(
  text: BilingualText,
  path: string,
  itemId: string,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
) {
  if (text.id.trim().length === 0) {
    errors.push({
      code: "empty_id_text",
      path: `${path}.id`,
      itemId,
      message: `Required Indonesian text is empty at ${path}.id.`,
    });
  }
  if (!text.en || text.en.trim().length === 0) {
    warnings.push({
      code: "missing_en_translation",
      path: `${path}.en`,
      itemId,
      message: `English translation is missing at ${path}.en (will fall back to Indonesian).`,
    });
  }
}

function checkAudioSlot(
  audio: AudioSlot | undefined,
  path: string,
  itemId: string,
  isListening: boolean,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  availableAudioPaths?: ReadonlySet<string>,
) {
  if (audio?.transcript) {
    checkBilingual(audio.transcript, `${path}.transcript`, itemId, errors, warnings);
  }
  const url = audio?.url?.trim() ?? "";
  const hasUrl = url.length > 0;
  if ((audio !== undefined || isListening) && !hasUrl) {
    warnings.push({
      code: "missing_audio_url",
      path: `${path}.url`,
      itemId,
      message: `Audio URL is not configured for ${itemId} at ${path}.url.`,
    });
  }
  if (
    hasUrl &&
    url.startsWith("/") &&
    !url.startsWith("//") &&
    availableAudioPaths &&
    !availableAudioPaths.has(url)
  ) {
    errors.push({
      code: "missing_audio_file",
      path: `${path}.url`,
      itemId,
      message: `Audio file "${url}" referenced by ${itemId} is missing on disk.`,
    });
  }
}

function checkTranslationStatus(
  translationStatus: TranslationStatus | undefined,
  path: string,
  itemId: string,
  warnings: ValidationIssue[],
) {
  if (translationStatus?.id === "draft") {
    warnings.push({
      code: "draft_translation",
      path: `${path}.translationStatus.id`,
      itemId,
      message: `Indonesian translation for ${itemId} is still marked as draft.`,
    });
  }
}

function checkProvenance(
  sourceType: string,
  provenance: Provenance | undefined,
  path: string,
  itemId: string,
  errors: ValidationIssue[],
) {
  if (sourceType === "original") return;
  const hasCompleteProvenance =
    provenance !== undefined &&
    provenance.sourceId.trim().length > 0 &&
    provenance.license.trim().length > 0 &&
    provenance.importedAt.trim().length > 0;
  if (!hasCompleteProvenance) {
    errors.push({
      code: "missing_provenance",
      path: `${path}.provenance`,
      itemId,
      message: `Imported non-original entry "${itemId}" must include provenance with sourceId, license, and importedAt.`,
    });
  }
}

function registerId(
  seenIds: Map<string, string>,
  id: string,
  path: string,
  errors: ValidationIssue[],
) {
  const existingPath = seenIds.get(id);
  if (existingPath) {
    errors.push({
      code: "duplicate_id",
      path,
      itemId: id,
      message: `Duplicate ID "${id}" at ${path} (already defined at ${existingPath}).`,
    });
    return;
  }
  seenIds.set(id, path);
}

function checkCrossLink(
  refId: string | undefined,
  path: string,
  itemId: string,
  knownIds: ReadonlySet<string>,
  errors: ValidationIssue[],
) {
  if (refId && !knownIds.has(refId)) {
    errors.push({
      code: "missing_cross_link",
      path,
      itemId,
      message: `Cross-link reference "${refId}" does not exist.`,
    });
  }
}

function checkSegmentsCrossLinks(
  segments: readonly TokenSegment[] | undefined,
  path: string,
  itemId: string,
  knownIds: ReadonlySet<string>,
  errors: ValidationIssue[],
) {
  if (!segments) return;
  segments.forEach((seg, segIdx) => {
    checkCrossLink(seg.refId, `${path}[${segIdx}].refId`, itemId, knownIds, errors);
  });
}

function checkQuestion(
  question: QuizQuestion,
  path: string,
  isListeningSection: boolean,
  knownIds: ReadonlySet<string>,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  availableAudioPaths?: ReadonlySet<string>,
) {
  checkBilingual(question.prompt, `${path}.prompt`, question.id, errors, warnings);
  checkBilingual(
    question.explanation,
    `${path}.explanation`,
    question.id,
    errors,
    warnings,
  );
  checkSegmentsCrossLinks(
    question.segments,
    `${path}.segments`,
    question.id,
    knownIds,
    errors,
  );

  const optionIds = new Set<string>();
  if (question.options.length < 2) {
    errors.push({
      code: "invalid_answer_key",
      path: `${path}.options`,
      itemId: question.id,
      message: `Question "${question.id}" must provide at least 2 options.`,
    });
  }
  question.options.forEach((option, optIdx) => {
    if (optionIds.has(option.id)) {
      errors.push({
        code: "invalid_answer_key",
        path: `${path}.options[${optIdx}].id`,
        itemId: question.id,
        message: `Duplicate option ID "${option.id}" in question "${question.id}".`,
      });
    } else {
      optionIds.add(option.id);
    }
    checkBilingual(
      option.label,
      `${path}.options[${optIdx}].label`,
      question.id,
      errors,
      warnings,
    );
  });

  if (!optionIds.has(question.answerOptionId)) {
    errors.push({
      code: "invalid_answer_key",
      path: `${path}.answerOptionId`,
      itemId: question.id,
      message: `Answer key "${question.answerOptionId}" does not match any option ID in question "${question.id}".`,
    });
  }

  question.refIds?.forEach((refId, refIdx) => {
    checkCrossLink(refId, `${path}.refIds[${refIdx}]`, question.id, knownIds, errors);
  });

  checkAudioSlot(
    question.audio,
    `${path}.audio`,
    question.id,
    (isListeningSection || question.type === "listening") && !question.ttsScript?.text,
    errors,
    warnings,
    availableAudioPaths,
  );
}

function checkStrokeOrderRefs(
  strokeOrderRefIds: readonly string[],
  path: string,
  itemId: string,
  strokeOrderMap: ReadonlyMap<string, { svgPath: string; strokeCount: number }>,
  errors: ValidationIssue[],
): number | null {
  if (strokeOrderRefIds.length === 0) {
    errors.push({
      code: "missing_stroke_order",
      path: `${path}.strokeOrderRefIds`,
      itemId,
      message: `Character "${itemId}" has no stroke order SVG reference.`,
    });
    return null;
  }

  let total = 0;
  let allFound = true;
  strokeOrderRefIds.forEach((refId, idx) => {
    const ref = strokeOrderMap.get(refId);
    if (!ref) {
      allFound = false;
      errors.push({
        code: "missing_stroke_order",
        path: `${path}.strokeOrderRefIds[${idx}]`,
        itemId,
        message: `Stroke order reference "${refId}" for "${itemId}" was not found.`,
      });
    } else {
      total += ref.strokeCount;
    }
  });
  return allFound ? total : null;
}

function collectCounts(bundle: ContentBundle): ContentCounts {
  return {
    strokeOrderRefs: bundle.strokeOrderRefs.length,
    kana: bundle.kana.length,
    kanji: bundle.kanji.length,
    vocab: bundle.vocab.length,
    grammar: bundle.grammar.length,
    dokkai: bundle.dokkai.length,
    choukai: (bundle.choukai ?? []).length,
    stages: (bundle.stages ?? []).length,
    units: bundle.units.length,
    examPackages: bundle.examPackages.length,
  };
}

export function validateExamPackage(
  pkg: ExamPackage,
  knownIds: ReadonlySet<string>,
  path = `examPackages[${pkg.id}]`,
  availableAudioPaths?: ReadonlySet<string>,
): { errors: ValidationIssue[]; warnings: ValidationIssue[] } {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  checkBilingual(pkg.title, `${path}.title`, pkg.id, errors, warnings);
  checkBilingual(pkg.description, `${path}.description`, pkg.id, errors, warnings);
  pkg.sections.forEach((sec, sIdx) => {
    const secPath = `${path}.sections[${sIdx}]`;
    checkBilingual(sec.title, `${secPath}.title`, sec.id, errors, warnings);
    const secQuestionIds = new Set(sec.questions.map((q) => q.id));
    const secMondaiIds = new Set<string>();
    const secStimulusIds = new Set<string>();

    sec.mondai?.forEach((m, mIdx) => {
      const mPath = `${secPath}.mondai[${mIdx}]`;
      if (secMondaiIds.has(m.id)) {
        errors.push({
          code: "duplicate_id",
          path: `${mPath}.id`,
          itemId: m.id,
          message: `Duplicate mondai ID "${m.id}" in section "${sec.id}".`,
        });
      } else {
        secMondaiIds.add(m.id);
      }
      checkBilingual(m.title, `${mPath}.title`, m.id, errors, warnings);
      checkBilingual(m.instruction, `${mPath}.instruction`, m.id, errors, warnings);
      m.questionIds.forEach((qId, qi) => {
        if (!secQuestionIds.has(qId)) {
          errors.push({
            code: "missing_cross_link",
            path: `${mPath}.questionIds[${qi}]`,
            itemId: m.id,
            message: `Mondai "${m.id}" references missing question ID "${qId}" in section "${sec.id}".`,
          });
        }
      });
    });

    sec.stimuli?.forEach((st, stIdx) => {
      const stPath = `${secPath}.stimuli[${stIdx}]`;
      if (secStimulusIds.has(st.id)) {
        errors.push({
          code: "duplicate_id",
          path: `${stPath}.id`,
          itemId: st.id,
          message: `Duplicate stimulus ID "${st.id}" in section "${sec.id}".`,
        });
      } else {
        secStimulusIds.add(st.id);
      }
      if (st.title) {
        checkBilingual(st.title, `${stPath}.title`, st.id, errors, warnings);
      }
      if (st.context) {
        checkBilingual(st.context, `${stPath}.context`, st.id, errors, warnings);
      }
      checkSegmentsCrossLinks(
        st.segments,
        `${stPath}.segments`,
        st.id,
        knownIds,
        errors,
      );
    });

    sec.questions.forEach((q, qIdx) => {
      const qPath = `${secPath}.questions[${qIdx}]`;
      checkQuestion(
        q,
        qPath,
        sec.kind === "listening",
        knownIds,
        errors,
        warnings,
        availableAudioPaths,
      );
      if (q.mondaiId && !secMondaiIds.has(q.mondaiId)) {
        errors.push({
          code: "missing_cross_link",
          path: `${qPath}.mondaiId`,
          itemId: q.id,
          message: `Question "${q.id}" references missing mondai ID "${q.mondaiId}" in section "${sec.id}".`,
        });
      }
      if (q.stimulusId && !secStimulusIds.has(q.stimulusId)) {
        errors.push({
          code: "missing_cross_link",
          path: `${qPath}.stimulusId`,
          itemId: q.id,
          message: `Question "${q.id}" references missing stimulus ID "${q.stimulusId}" in section "${sec.id}".`,
        });
      }
      if (q.starOrder) {
        const optIds = new Set(q.options.map((o) => o.id));
        q.starOrder.correctOrderOptionIds.forEach((optId, oi) => {
          if (!optIds.has(optId)) {
            errors.push({
              code: "invalid_answer_key",
              path: `${qPath}.starOrder.correctOrderOptionIds[${oi}]`,
              itemId: q.id,
              message: `starOrder option ID "${optId}" does not match any option in question "${q.id}".`,
            });
          }
        });
      }
    });
  });

  return { errors, warnings };
}

function collectIdsAndSlugs(
  bundle: ContentBundle,
  availableSvgPaths: ReadonlySet<string> | undefined,
  errors: ValidationIssue[],
): BundleIndex {
  const seenIds = new Map<string, string>();
  const strokeOrderMap = new Map<string, { svgPath: string; strokeCount: number }>();

  bundle.strokeOrderRefs.forEach((ref, idx) => {
    const path = `strokeOrderRefs[${idx}]`;
    registerId(seenIds, ref.id, path, errors);
    strokeOrderMap.set(ref.id, {
      svgPath: ref.svgPath,
      strokeCount: ref.strokeCount,
    });

    const expectedPath = `/kanjivg/${ref.codepoint}.svg`;
    if (ref.svgPath !== expectedPath) {
      errors.push({
        code: "missing_stroke_order",
        path: `${path}.svgPath`,
        itemId: ref.id,
        message: `Stroke order path "${ref.svgPath}" does not match codepoint "${ref.codepoint}" (expected "${expectedPath}").`,
      });
    }

    const expectedChar = String.fromCodePoint(Number.parseInt(ref.codepoint, 16));
    if (ref.char !== expectedChar) {
      errors.push({
        code: "missing_stroke_order",
        path: `${path}.char`,
        itemId: ref.id,
        message: `Stroke order char "${ref.char}" does not match codepoint "${ref.codepoint}" (expected "${expectedChar}").`,
      });
    }

    if (availableSvgPaths && !availableSvgPaths.has(ref.svgPath)) {
      errors.push({
        code: "missing_stroke_order",
        path: `${path}.svgPath`,
        itemId: ref.id,
        message: `Stroke order SVG file "${ref.svgPath}" is missing on disk.`,
      });
    }
  });

  const seenKanjiSlugs = new Map<string, { itemId: string; path: string }>();
  const seenVocabSlugs = new Map<string, { itemId: string; path: string }>();
  const seenGrammarSlugs = new Map<string, { itemId: string; path: string }>();
  const seenDokkaiSlugs = new Map<string, { itemId: string; path: string }>();

  bundle.kana.forEach((item, idx) =>
    registerId(seenIds, item.id, `kana[${idx}]`, errors),
  );
  bundle.kanji.forEach((item, idx) => {
    const path = `kanji[${idx}]`;
    registerId(seenIds, item.id, path, errors);
    registerDomainSlug(seenKanjiSlugs, "kanji", item.id, `${path}.id`, errors);
  });
  bundle.vocab.forEach((item, idx) => {
    const path = `vocab[${idx}]`;
    registerId(seenIds, item.id, path, errors);
    registerDomainSlug(seenVocabSlugs, "vocab", item.id, `${path}.id`, errors);
  });
  bundle.grammar.forEach((item, idx) => {
    const path = `grammar[${idx}]`;
    registerId(seenIds, item.id, path, errors);
    registerDomainSlug(seenGrammarSlugs, "grammar", item.id, `${path}.id`, errors);
  });

  const choukaiList = bundle.choukai ?? [];
  const stageList = bundle.stages ?? [];

  bundle.dokkai.forEach((item, idx) => {
    const path = `dokkai[${idx}]`;
    registerId(seenIds, item.id, path, errors);
    registerDomainSlug(seenDokkaiSlugs, "dokkai", item.id, `${path}.id`, errors);
    item.questions.forEach((q, qIdx) =>
      registerId(seenIds, q.id, `${path}.questions[${qIdx}]`, errors),
    );
  });
  choukaiList.forEach((item, idx) => {
    registerId(seenIds, item.id, `choukai[${idx}]`, errors);
    item.questions?.forEach((q, qIdx) =>
      registerId(seenIds, q.id, `choukai[${idx}].questions[${qIdx}]`, errors),
    );
  });
  stageList.forEach((stage, idx) =>
    registerId(seenIds, stage.id, `stages[${idx}]`, errors),
  );
  bundle.examPackages.forEach((pkg, idx) => {
    registerId(seenIds, pkg.id, `examPackages[${idx}]`, errors);
    pkg.sections.forEach((sec, sIdx) => {
      registerId(seenIds, sec.id, `examPackages[${idx}].sections[${sIdx}]`, errors);
      sec.questions.forEach((q, qIdx) =>
        registerId(
          seenIds,
          q.id,
          `examPackages[${idx}].sections[${sIdx}].questions[${qIdx}]`,
          errors,
        ),
      );
    });
  });

  const seenUnitSlugs = new Map<string, string>();
  const unitLevelById = new Map<string, JlptLevel>();
  bundle.units.forEach((unit, idx) => {
    registerId(seenIds, unit.id, `units[${idx}]`, errors);
    unitLevelById.set(unit.id, unit.level);
    const existingSlugPath = seenUnitSlugs.get(unit.slug);
    if (existingSlugPath) {
      errors.push({
        code: "duplicate_slug",
        path: `units[${idx}].slug`,
        itemId: unit.id,
        message: `Duplicate Unit slug "${unit.slug}" at units[${idx}].slug (already defined at ${existingSlugPath}.slug).`,
      });
    } else {
      seenUnitSlugs.set(unit.slug, `units[${idx}]`);
    }
    unit.miniCheck.forEach((q, qIdx) =>
      registerId(seenIds, q.id, `units[${idx}].miniCheck[${qIdx}]`, errors),
    );
  });

  const vocabLevelById = new Map<string, JlptLevel>();
  bundle.vocab.forEach((item) => vocabLevelById.set(item.id, item.jlptLevel));

  return {
    strokeOrderMap,
    knownIds: new Set(seenIds.keys()),
    knownKanjiIds: new Set(bundle.kanji.map((item) => item.id)),
    knownVocabIds: new Set(bundle.vocab.map((item) => item.id)),
    knownGrammarIds: new Set(bundle.grammar.map((item) => item.id)),
    knownDokkaiIds: new Set(bundle.dokkai.map((item) => item.id)),
    knownChoukaiIds: new Set(choukaiList.map((item) => item.id)),
    knownStageIds: new Set(stageList.map((item) => item.id)),
    knownUnitIds: new Set(bundle.units.map((item) => item.id)),
    unitLevelById,
    vocabLevelById,
    choukaiList,
    stageList,
  };
}

function validateEntries(
  bundle: ContentBundle,
  index: BundleIndex,
  audioPaths: ReadonlySet<string> | undefined,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
) {
  const { strokeOrderMap, knownIds, knownGrammarIds, knownUnitIds, choukaiList, stageList } =
    index;

  bundle.kana.forEach((item, idx) => {
    const path = `kana[${idx}]`;
    checkStrokeOrderRefs(item.strokeOrderRefIds, path, item.id, strokeOrderMap, errors);
    if (item.note) {
      checkBilingual(item.note, `${path}.note`, item.id, errors, warnings);
    }
    item.examples.forEach((ex, exIdx) => {
      checkBilingual(
        ex.meaning,
        `${path}.examples[${exIdx}].meaning`,
        item.id,
        errors,
        warnings,
      );
      checkCrossLink(
        ex.refId,
        `${path}.examples[${exIdx}].refId`,
        item.id,
        knownIds,
        errors,
      );
    });
    checkAudioSlot(item.audio, `${path}.audio`, item.id, false, errors, warnings, audioPaths);
  });

  bundle.kanji.forEach((item, idx) => {
    const path = `kanji[${idx}]`;
    const policy = LEVEL_POLICIES[item.jlptLevel];
    checkProvenance(item.sourceType, item.provenance, path, item.id, errors);
    checkTranslationStatus(
      item.translationStatus,
      path,
      item.id,
      issueBucket(policy.draftSeverity, errors, warnings),
    );
    const refStrokeSum = checkStrokeOrderRefs(
      item.strokeOrderRefIds,
      path,
      item.id,
      strokeOrderMap,
      errors,
    );
    if (refStrokeSum !== null && refStrokeSum !== item.strokeCount) {
      errors.push({
        code: "missing_stroke_order",
        path: `${path}.strokeCount`,
        itemId: item.id,
        message: `Kanji "${item.id}" declares strokeCount=${item.strokeCount}, but referenced SVGs total ${refStrokeSum}.`,
      });
    }
    checkBilingual(item.meaning, `${path}.meaning`, item.id, errors, warnings);
    item.examples.forEach((ex, exIdx) => {
      checkBilingual(
        ex.meaning,
        `${path}.examples[${exIdx}].meaning`,
        item.id,
        errors,
        warnings,
      );
      checkCrossLink(
        ex.refId,
        `${path}.examples[${exIdx}].refId`,
        item.id,
        knownIds,
        errors,
      );
    });
  });

  bundle.vocab.forEach((item, idx) => {
    const path = `vocab[${idx}]`;
    const policy = LEVEL_POLICIES[item.jlptLevel];
    checkProvenance(item.sourceType, item.provenance, path, item.id, errors);
    checkTranslationStatus(
      item.translationStatus,
      path,
      item.id,
      issueBucket(policy.draftSeverity, errors, warnings),
    );
    checkBilingual(item.meaning, `${path}.meaning`, item.id, errors, warnings);
    item.examples.forEach((ex, exIdx) => {
      checkSegmentsCrossLinks(
        ex.segments,
        `${path}.examples[${exIdx}].segments`,
        item.id,
        knownIds,
        errors,
      );
      checkBilingual(
        ex.translation,
        `${path}.examples[${exIdx}].translation`,
        item.id,
        errors,
        warnings,
      );
      if (TEMPLATE_EXAMPLE_ID_RE.test(ex.translation.id.trim())) {
        issueBucket(policy.templateSeverity, errors, warnings).push({
          code: "template_example_detected",
          path: `${path}.examples[${exIdx}].translation.id`,
          itemId: item.id,
          message: `Vocab "${item.id}" uses a templated example sentence ("${ex.translation.id}").`,
        });
      }
      checkAudioSlot(
        ex.audio,
        `${path}.examples[${exIdx}].audio`,
        item.id,
        false,
        errors,
        warnings,
        audioPaths,
      );
    });
    checkAudioSlot(item.audio, `${path}.audio`, item.id, false, errors, warnings, audioPaths);
  });

  bundle.grammar.forEach((item, idx) => {
    const path = `grammar[${idx}]`;
    const policy = LEVEL_POLICIES[item.jlptLevel];
    checkProvenance(item.sourceType, item.provenance, path, item.id, errors);
    checkTranslationStatus(
      item.translationStatus,
      path,
      item.id,
      issueBucket(policy.draftSeverity, errors, warnings),
    );
    checkBilingual(item.title, `${path}.title`, item.id, errors, warnings);
    checkBilingual(item.explanation, `${path}.explanation`, item.id, errors, warnings);
    if (item.notes) {
      checkBilingual(item.notes, `${path}.notes`, item.id, errors, warnings);
    }
    if (item.formation) {
      checkBilingual(item.formation, `${path}.formation`, item.id, errors, warnings);
    }
    item.commonMistakes?.forEach((mistake, mIdx) => {
      checkBilingual(
        mistake.explanation,
        `${path}.commonMistakes[${mIdx}].explanation`,
        item.id,
        errors,
        warnings,
      );
    });
    item.confusedWithIds?.forEach((refId, cIdx) => {
      checkCrossLink(refId, `${path}.confusedWithIds[${cIdx}]`, item.id, knownGrammarIds, errors);
    });
    item.relatedIds?.forEach((refId, rIdx) => {
      checkCrossLink(refId, `${path}.relatedIds[${rIdx}]`, item.id, knownGrammarIds, errors);
    });
    item.examples.forEach((ex, exIdx) => {
      checkSegmentsCrossLinks(
        ex.segments,
        `${path}.examples[${exIdx}].segments`,
        item.id,
        knownIds,
        errors,
      );
      checkBilingual(
        ex.translation,
        `${path}.examples[${exIdx}].translation`,
        item.id,
        errors,
        warnings,
      );
      checkAudioSlot(
        ex.audio,
        `${path}.examples[${exIdx}].audio`,
        item.id,
        false,
        errors,
        warnings,
        audioPaths,
      );
    });
  });

  bundle.dokkai.forEach((item, idx) => {
    const path = `dokkai[${idx}]`;
    const policy = LEVEL_POLICIES[item.jlptLevel];
    checkProvenance(item.sourceType, item.provenance, path, item.id, errors);
    checkTranslationStatus(
      item.translationStatus,
      path,
      item.id,
      issueBucket(policy.draftSeverity, errors, warnings),
    );
    checkBilingual(item.title, `${path}.title`, item.id, errors, warnings);
    checkSegmentsCrossLinks(item.segments, `${path}.segments`, item.id, knownIds, errors);
    checkBilingual(item.translation, `${path}.translation`, item.id, errors, warnings);
    checkAudioSlot(item.audio, `${path}.audio`, item.id, false, errors, warnings, audioPaths);
    item.questions.forEach((q, qIdx) =>
      checkQuestion(
        q,
        `${path}.questions[${qIdx}]`,
        false,
        knownIds,
        errors,
        warnings,
        audioPaths,
      ),
    );
  });

  choukaiList.forEach((item, idx) => {
    const path = `choukai[${idx}]`;
    checkBilingual(item.title, `${path}.title`, item.id, errors, warnings);
    checkBilingual(item.context, `${path}.context`, item.id, errors, warnings);
    checkSegmentsCrossLinks(item.segments, `${path}.segments`, item.id, knownIds, errors);
    checkAudioSlot(
      item.audio,
      `${path}.audio`,
      item.id,
      !item.ttsScript?.text,
      errors,
      warnings,
      audioPaths,
    );
    item.questions?.forEach((q, qIdx) =>
      checkQuestion(
        q,
        `${path}.questions[${qIdx}]`,
        true,
        knownIds,
        errors,
        warnings,
        audioPaths,
      ),
    );
  });

  stageList.forEach((stage, idx) => {
    const path = `stages[${idx}]`;
    checkBilingual(stage.title, `${path}.title`, stage.id, errors, warnings);
    checkBilingual(stage.description, `${path}.description`, stage.id, errors, warnings);
    stage.unitIds.forEach((unitId, uIdx) => {
      if (!knownUnitIds.has(unitId)) {
        errors.push({
          code: "missing_unit_reference",
          path: `${path}.unitIds[${uIdx}]`,
          itemId: stage.id,
          message: `Stage "${stage.id}" references missing unit ID "${unitId}".`,
        });
      }
    });
    if (!knownUnitIds.has(stage.reviewUnitId)) {
      errors.push({
        code: "missing_unit_reference",
        path: `${path}.reviewUnitId`,
        itemId: stage.id,
        message: `Stage "${stage.id}" references missing review unit ID "${stage.reviewUnitId}".`,
      });
    }
  });
}

function validateUnits(
  bundle: ContentBundle,
  index: BundleIndex,
  audioPaths: ReadonlySet<string> | undefined,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
): MappedCoverage {
  const {
    knownIds,
    knownKanjiIds,
    knownVocabIds,
    knownGrammarIds,
    knownDokkaiIds,
    knownChoukaiIds,
    knownStageIds,
    knownUnitIds,
  } = index;
  const mappedKanjiIds = new Set<string>();
  const mappedVocabIds = new Set<string>();
  const mappedGrammarIds = new Set<string>();
  const mappedDokkaiIds = new Set<string>();
  const mappedChoukaiIds = new Set<string>();
  const coreVocabAssignments = new Map<string, string[]>();

  bundle.units.forEach((unit, idx) => {
    const path = `units[${idx}]`;
    checkBilingual(unit.title, `${path}.title`, unit.id, errors, warnings);
    checkBilingual(unit.summary, `${path}.summary`, unit.id, errors, warnings);
    if (unit.canDo) {
      checkBilingual(unit.canDo, `${path}.canDo`, unit.id, errors, warnings);
    }
    if (unit.storyOpener) {
      checkBilingual(unit.storyOpener, `${path}.storyOpener`, unit.id, errors, warnings);
    }
    if (unit.cultureNote) {
      checkBilingual(unit.cultureNote, `${path}.cultureNote`, unit.id, errors, warnings);
    }
    if (unit.stageId && !knownStageIds.has(unit.stageId)) {
      errors.push({
        code: "missing_stage_reference",
        path: `${path}.stageId`,
        itemId: unit.id,
        message: `Unit "${unit.id}" references missing stage ID "${unit.stageId}".`,
      });
    }
    unit.prerequisiteUnitIds?.forEach((prereqId, pIdx) => {
      if (!knownUnitIds.has(prereqId)) {
        errors.push({
          code: "missing_unit_reference",
          path: `${path}.prerequisiteUnitIds[${pIdx}]`,
          itemId: unit.id,
          message: `Unit "${unit.id}" references missing prerequisite unit ID "${prereqId}".`,
        });
      }
    });

    const referenceChecks: Array<{
      field: "kanjiIds" | "vocabIds" | "grammarIds" | "dokkaiIds";
      knownIds: ReadonlySet<string>;
      label: string;
    }> = [
      { field: "kanjiIds", knownIds: knownKanjiIds, label: "kanji" },
      { field: "vocabIds", knownIds: knownVocabIds, label: "vocab" },
      { field: "grammarIds", knownIds: knownGrammarIds, label: "grammar" },
      { field: "dokkaiIds", knownIds: knownDokkaiIds, label: "dokkai" },
    ];

    for (const check of referenceChecks) {
      unit[check.field].forEach((refId, refIdx) => {
        if (!check.knownIds.has(refId)) {
          errors.push({
            code: "missing_unit_reference",
            path: `${path}.${check.field}[${refIdx}]`,
            itemId: unit.id,
            message: `Unit "${unit.id}" references missing ${check.label} ID "${refId}".`,
          });
        }
      });
    }

    unit.coreVocabIds?.forEach((refId, refIdx) => {
      if (!knownVocabIds.has(refId)) {
        errors.push({
          code: "missing_unit_reference",
          path: `${path}.coreVocabIds[${refIdx}]`,
          itemId: unit.id,
          message: `Unit "${unit.id}" references missing core vocab ID "${refId}".`,
        });
      }
      const list = coreVocabAssignments.get(refId) ?? [];
      list.push(unit.id);
      coreVocabAssignments.set(refId, list);
      mappedVocabIds.add(refId);
    });
    unit.bonusVocabIds?.forEach((refId, refIdx) => {
      if (!knownVocabIds.has(refId)) {
        errors.push({
          code: "missing_unit_reference",
          path: `${path}.bonusVocabIds[${refIdx}]`,
          itemId: unit.id,
          message: `Unit "${unit.id}" references missing bonus vocab ID "${refId}".`,
        });
      }
      mappedVocabIds.add(refId);
    });
    unit.choukaiIds?.forEach((refId, refIdx) => {
      if (!knownChoukaiIds.has(refId)) {
        errors.push({
          code: "missing_choukai_reference",
          path: `${path}.choukaiIds[${refIdx}]`,
          itemId: unit.id,
          message: `Unit "${unit.id}" references missing choukai ID "${refId}".`,
        });
      }
      mappedChoukaiIds.add(refId);
    });

    unit.kanjiIds.forEach((id) => mappedKanjiIds.add(id));
    unit.vocabIds.forEach((id) => {
      mappedVocabIds.add(id);
      if (!unit.coreVocabIds || unit.coreVocabIds.length === 0) {
        const list = coreVocabAssignments.get(id) ?? [];
        list.push(unit.id);
        coreVocabAssignments.set(id, list);
      }
    });
    unit.grammarIds.forEach((id) => mappedGrammarIds.add(id));
    unit.dokkaiIds.forEach((id) => mappedDokkaiIds.add(id));

    unit.dialogues?.forEach((dialogue, dIdx) => {
      const dPath = `${path}.dialogues[${dIdx}]`;
      checkBilingual(dialogue.title, `${dPath}.title`, dialogue.id, errors, warnings);
      checkBilingual(dialogue.context, `${dPath}.context`, dialogue.id, errors, warnings);
      dialogue.turns.forEach((turn, tIdx) => {
        checkSegmentsCrossLinks(turn.segments, `${dPath}.turns[${tIdx}].segments`, dialogue.id, knownIds, errors);
        checkBilingual(turn.translation, `${dPath}.turns[${tIdx}].translation`, dialogue.id, errors, warnings);
      });
      checkAudioSlot(dialogue.audio, `${dPath}.audio`, dialogue.id, false, errors, warnings, audioPaths);
    });

    unit.miniCheck.forEach((q, qIdx) =>
      checkQuestion(
        q,
        `${path}.miniCheck[${qIdx}]`,
        false,
        knownIds,
        errors,
        warnings,
        audioPaths,
      ),
    );
  });

  return {
    mappedKanjiIds,
    mappedVocabIds,
    mappedGrammarIds,
    mappedDokkaiIds,
    mappedChoukaiIds,
    coreVocabAssignments,
  };
}

function validateCoverage(
  bundle: ContentBundle,
  index: BundleIndex,
  mapped: MappedCoverage,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
) {
  for (const [vocabId, unitIds] of mapped.coreVocabAssignments.entries()) {
    if (unitIds.length <= 1) continue;
    const levels: JlptLevel[] = [];
    const vocabLevel = index.vocabLevelById.get(vocabId);
    if (vocabLevel) levels.push(vocabLevel);
    for (const unitId of unitIds) {
      const unitLevel = index.unitLevelById.get(unitId);
      if (unitLevel) levels.push(unitLevel);
    }
    const severity: IssueSeverity = levels.some(
      (level) => LEVEL_POLICIES[level].duplicateCoreVocabSeverity === "error",
    )
      ? "error"
      : "warning";
    issueBucket(severity, errors, warnings).push({
      code: "duplicate_vocab_unit_assignment",
      path: `units`,
      itemId: vocabId,
      message: `Vocab "${vocabId}" is assigned as core vocabulary in multiple units: ${unitIds.join(", ")}.`,
    });
  }

  const requiredMappedLevels: ReadonlyArray<{
    level: "N5" | "N4";
    code: "unmapped_n5_item" | "unmapped_n4_item";
  }> = [
    { level: "N5", code: "unmapped_n5_item" },
    { level: "N4", code: "unmapped_n4_item" },
  ];

  const mappedCollections: ReadonlyArray<{
    path: string;
    items: ReadonlyArray<{ id: string; jlptLevel: string }>;
    mappedIds: ReadonlySet<string>;
  }> = [
    { path: "kanji", items: bundle.kanji, mappedIds: mapped.mappedKanjiIds },
    { path: "vocab", items: bundle.vocab, mappedIds: mapped.mappedVocabIds },
    { path: "grammar", items: bundle.grammar, mappedIds: mapped.mappedGrammarIds },
    { path: "dokkai", items: bundle.dokkai, mappedIds: mapped.mappedDokkaiIds },
    { path: "choukai", items: index.choukaiList, mappedIds: mapped.mappedChoukaiIds },
  ];

  for (const { level, code } of requiredMappedLevels) {
    for (const collection of mappedCollections) {
      for (const item of collection.items) {
        if (item.jlptLevel === level && !collection.mappedIds.has(item.id)) {
          errors.push({
            code,
            path: collection.path,
            itemId: item.id,
            message: `${level} ${collection.path} "${item.id}" is not mapped to any unit.`,
          });
        }
      }
    }
  }
}

export function validateContentBundle(
  rawBundle: unknown,
  options: ValidateContentOptions = {},
): ContentValidationResult {
  const parsed = contentBundleSchema.safeParse(rawBundle);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map((issue) => ({
        code: "schema_error",
        path: issue.path.join(".") || "root",
        message: issue.message,
      })),
      warnings: [],
      counts: { ...EMPTY_COUNTS },
    };
  }

  const bundle = parsed.data;
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const audioPaths = options.availableAudioPaths;

  const index = collectIdsAndSlugs(bundle, options.availableSvgPaths, errors);
  validateEntries(bundle, index, audioPaths, errors, warnings);
  const mapped = validateUnits(bundle, index, audioPaths, errors, warnings);
  validateCoverage(bundle, index, mapped, errors, warnings);

  bundle.examPackages.forEach((pkg, idx) => {
    const result = validateExamPackage(pkg, index.knownIds, `examPackages[${idx}]`, audioPaths);
    errors.push(...result.errors);
    warnings.push(...result.warnings);
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    counts: collectCounts(bundle),
  };
}
