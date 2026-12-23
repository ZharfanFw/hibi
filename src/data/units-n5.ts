import type { LearningUnit } from "@/lib/content/schema";
import { N5_UNITS_S0 } from "./units-n5-s0";
import { N5_UNITS_S1 } from "./units-n5-s1";
import { N5_UNITS_S2 } from "./units-n5-s2";
import { N5_UNITS_S3 } from "./units-n5-s3";
import { N5_UNITS_S4 } from "./units-n5-s4";
import { N5_UNITS_S5 } from "./units-n5-s5";
import { N5_UNITS_S6 } from "./units-n5-s6";

export const N5_UNITS: readonly LearningUnit[] = [
  ...N5_UNITS_S0,
  ...N5_UNITS_S1,
  ...N5_UNITS_S2,
  ...N5_UNITS_S3,
  ...N5_UNITS_S4,
  ...N5_UNITS_S5,
  ...N5_UNITS_S6,
];

export function getLearningUnitBySlug(
  slug: string,
): LearningUnit | undefined {
  return N5_UNITS.find((unit) => unit.slug === slug);
}
