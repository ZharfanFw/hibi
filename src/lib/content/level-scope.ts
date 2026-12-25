import type { z } from "zod";
import { jlptLevelSchema } from "./schema";

export type JlptLevel = z.infer<typeof jlptLevelSchema>;
export type LevelFilterValue = "all" | JlptLevel;

export interface LevelSummary {
  total: number;
  counts: Partial<Record<JlptLevel, number>>;
  availableLevels: JlptLevel[];
}

const JLPT_LEVEL_RANK: Record<JlptLevel, number> = {
  N5: 0,
  N4: 1,
  N3: 2,
};

export function compareJlptLevels(a: JlptLevel, b: JlptLevel): number {
  return JLPT_LEVEL_RANK[a] - JLPT_LEVEL_RANK[b];
}

export function summarizeLevels<T extends { jlptLevel: JlptLevel }>(
  items: readonly T[],
): LevelSummary {
  const counts: Partial<Record<JlptLevel, number>> = {};

  for (const item of items) {
    counts[item.jlptLevel] = (counts[item.jlptLevel] ?? 0) + 1;
  }

  const availableLevels = (Object.keys(counts) as JlptLevel[]).sort(
    compareJlptLevels,
  );

  return {
    total: items.length,
    counts,
    availableLevels,
  };
}

export function filterByLevel<T extends { jlptLevel: JlptLevel }>(
  items: readonly T[],
  level: LevelFilterValue,
): readonly T[] {
  if (level === "all") return items;
  return items.filter((item) => item.jlptLevel === level);
}

export function parseLevelFilter(
  raw: string | null | undefined,
  availableLevels: readonly JlptLevel[],
): LevelFilterValue {
  if (!raw) return "all";
  const normalized = raw.trim().toUpperCase();
  if (!normalized || normalized === "ALL") return "all";

  const parsed = jlptLevelSchema.safeParse(normalized);
  if (!parsed.success) return "all";

  return availableLevels.includes(parsed.data) ? parsed.data : "all";
}

export function formatUnitFilterLabel(unit: {
  level?: JlptLevel;
  order: number;
}): string {
  return `${unit.level ?? "N5"} Unit ${unit.order}`;
}
