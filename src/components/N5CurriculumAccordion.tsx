"use client";

import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { CurriculumAccordion } from "./CurriculumAccordion";

interface N5CurriculumAccordionProps {
  locale: Locale;
  stages: readonly LearningStage[];
  units: readonly LearningUnit[];
}

export function N5CurriculumAccordion({
  locale,
  stages,
  units,
}: N5CurriculumAccordionProps) {
  return (
    <CurriculumAccordion
      locale={locale}
      track="jlpt-n5"
      stages={stages}
      units={units}
    />
  );
}
