import { DOKKAI_N5 } from "@/data/dokkai-n5";
import { EXAM_PACKAGES, getExamSlug } from "@/data/exams";
import { N5_UNITS } from "@/data/units-n5";
import type { QuizQuestion } from "@/lib/content/schema";
import type { BilingualText } from "@/lib/i18n";
import type {
  ProgressSnapshot,
  WrongAnswerEntry,
  WrongAnswerSource,
} from "@/lib/storage";

export type WrongAnswerFilter = "all" | WrongAnswerSource;

export interface WrongAnswerQuestionMeta {
  question: QuizQuestion;
  source: WrongAnswerSource;
  parentTitle: BilingualText;
  sectionTitle?: BilingualText;
  parentHrefSuffix: string;
}

export function resolveWrongAnswer(
  snapshot: ProgressSnapshot,
  questionId: string,
): ProgressSnapshot {
  const existing = snapshot.wrongAnswers[questionId];
  if (!existing || existing.resolved) {
    return snapshot;
  }

  return {
    ...snapshot,
    wrongAnswers: {
      ...snapshot.wrongAnswers,
      [questionId]: {
        ...existing,
        resolved: true,
      },
    },
  };
}

export function removeWrongAnswer(
  snapshot: ProgressSnapshot,
  questionId: string,
): ProgressSnapshot {
  if (!(questionId in snapshot.wrongAnswers)) {
    return snapshot;
  }

  const nextWrongAnswers = { ...snapshot.wrongAnswers };
  delete nextWrongAnswers[questionId];

  return {
    ...snapshot,
    wrongAnswers: nextWrongAnswers,
  };
}

export function restoreWrongAnswer(
  snapshot: ProgressSnapshot,
  entry: WrongAnswerEntry,
): ProgressSnapshot {
  return {
    ...snapshot,
    wrongAnswers: {
      ...snapshot.wrongAnswers,
      [entry.questionId]: { ...entry },
    },
  };
}

export function getActiveWrongAnswers(
  wrongAnswers: Record<string, WrongAnswerEntry>,
  sourceFilter: WrongAnswerFilter = "all",
): WrongAnswerEntry[] {
  return Object.values(wrongAnswers)
    .filter((entry) => {
      if (entry.resolved) return false;
      if (sourceFilter !== "all" && entry.source !== sourceFilter) return false;
      return true;
    })
    .sort((a, b) => Date.parse(b.lastWrongAt) - Date.parse(a.lastWrongAt));
}

export function countActiveWrongAnswersBySource(
  wrongAnswers: Record<string, WrongAnswerEntry>,
): Record<WrongAnswerFilter, number> {
  const counts: Record<WrongAnswerFilter, number> = {
    all: 0,
    dokkai: 0,
    jlpt: 0,
    jft: 0,
    ssw: 0,
    unit: 0,
  };

  for (const entry of Object.values(wrongAnswers)) {
    if (entry.resolved) continue;
    counts.all += 1;
    counts[entry.source] += 1;
  }

  return counts;
}

let cachedCatalog: Record<string, WrongAnswerQuestionMeta> | null = null;

export function getWrongAnswerQuestionCatalog(): Record<
  string,
  WrongAnswerQuestionMeta
> {
  if (cachedCatalog) {
    return cachedCatalog;
  }

  const catalog: Record<string, WrongAnswerQuestionMeta> = {};

  for (const passage of DOKKAI_N5) {
    for (const question of passage.questions) {
      catalog[question.id] = {
        question,
        source: "dokkai",
        parentTitle: passage.title,
        parentHrefSuffix: `/dokkai/${passage.id}`,
      };
    }
  }

  for (const unit of N5_UNITS) {
    for (const question of unit.miniCheck) {
      catalog[question.id] = {
        question,
        source: "unit",
        parentTitle: unit.title,
        parentHrefSuffix: `/learn/${unit.slug}`,
      };
    }
  }

  for (const pkg of EXAM_PACKAGES) {
    const slug = getExamSlug(pkg);
    for (const section of pkg.sections) {
      for (const question of section.questions) {
        catalog[question.id] = {
          question,
          source: pkg.examType,
          parentTitle: pkg.title,
          sectionTitle: section.title,
          parentHrefSuffix: `/exams/${slug}`,
        };
      }
    }
  }

  cachedCatalog = catalog;
  return catalog;
}
