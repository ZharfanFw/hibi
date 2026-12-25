import { describe, expect, it } from "vitest";
import {
  compareJlptLevels,
  filterByLevel,
  formatUnitFilterLabel,
  parseLevelFilter,
  summarizeLevels,
  type JlptLevel,
} from "./level-scope";

interface SampleItem {
  id: string;
  jlptLevel: JlptLevel;
}

function sumCounts(counts: Partial<Record<JlptLevel, number>>): number {
  return Object.values(counts).reduce((acc, value) => acc + (value ?? 0), 0);
}

describe("level-scope", () => {
  describe("summarizeLevels", () => {
    it("returns zero total and no available levels for an empty list", () => {
      const summary = summarizeLevels<SampleItem>([]);

      expect(summary).toEqual({
        total: 0,
        counts: {},
        availableLevels: [],
      });
      expect(summary.total).toBe(sumCounts(summary.counts));
    });

    it("handles a single-level collection", () => {
      const items: SampleItem[] = [
        { id: "a", jlptLevel: "N4" },
        { id: "b", jlptLevel: "N4" },
      ];
      const summary = summarizeLevels(items);

      expect(summary).toEqual({
        total: 2,
        counts: { N4: 2 },
        availableLevels: ["N4"],
      });
      expect(summary.total).toBe(sumCounts(summary.counts));
    });

    it("summarizes mixed N5/N4/N3 items in canonical N5 -> N4 -> N3 order", () => {
      const items: SampleItem[] = [
        { id: "1", jlptLevel: "N3" },
        { id: "2", jlptLevel: "N4" },
        { id: "3", jlptLevel: "N5" },
        { id: "4", jlptLevel: "N3" },
        { id: "5", jlptLevel: "N5" },
        { id: "6", jlptLevel: "N5" },
      ];
      const summary = summarizeLevels(items);

      expect(summary).toEqual({
        total: 6,
        counts: { N5: 3, N4: 1, N3: 2 },
        availableLevels: ["N5", "N4", "N3"],
      });
      expect(summary.total).toBe(sumCounts(summary.counts));
    });
  });

  describe("filterByLevel", () => {
    const items: SampleItem[] = [
      { id: "n5-1", jlptLevel: "N5" },
      { id: "n4-1", jlptLevel: "N4" },
      { id: "n3-1", jlptLevel: "N3" },
      { id: "n5-2", jlptLevel: "N5" },
    ];

    it("returns all items when level is 'all'", () => {
      expect(filterByLevel(items, "all")).toEqual(items);
    });

    it("filters items matching the requested level", () => {
      expect(filterByLevel(items, "N5").map((item) => item.id)).toEqual([
        "n5-1",
        "n5-2",
      ]);
      expect(filterByLevel(items, "N4").map((item) => item.id)).toEqual([
        "n4-1",
      ]);
      expect(filterByLevel(items, "N3").map((item) => item.id)).toEqual([
        "n3-1",
      ]);
    });

    it("returns an empty array when filtering for a level not present", () => {
      const n5Only: SampleItem[] = [{ id: "n5-1", jlptLevel: "N5" }];
      expect(filterByLevel(n5Only, "N4")).toEqual([]);
    });
  });

  describe("parseLevelFilter", () => {
    const available: JlptLevel[] = ["N5", "N4"];

    it("returns the matching level when valid and available", () => {
      expect(parseLevelFilter("N5", available)).toBe("N5");
      expect(parseLevelFilter("N4", available)).toBe("N4");
      expect(parseLevelFilter(" n4 ", available)).toBe("N4");
    });

    it("falls back to 'all' for empty, nullish, explicit 'all', unknown, or unavailable values", () => {
      expect(parseLevelFilter(null, available)).toBe("all");
      expect(parseLevelFilter(undefined, available)).toBe("all");
      expect(parseLevelFilter("", available)).toBe("all");
      expect(parseLevelFilter("all", available)).toBe("all");
      expect(parseLevelFilter("ALL", available)).toBe("all");
      expect(parseLevelFilter("N2", available)).toBe("all");
      expect(parseLevelFilter("invalid", available)).toBe("all");
      expect(parseLevelFilter("N3", available)).toBe("all");
      expect(parseLevelFilter("N5", [])).toBe("all");
    });
  });

  describe("compareJlptLevels", () => {
    it("orders N5 < N4 < N3 deterministically", () => {
      expect(compareJlptLevels("N5", "N5")).toBe(0);
      expect(compareJlptLevels("N4", "N4")).toBe(0);
      expect(compareJlptLevels("N3", "N3")).toBe(0);
      expect(compareJlptLevels("N5", "N4")).toBeLessThan(0);
      expect(compareJlptLevels("N4", "N3")).toBeLessThan(0);
      expect(compareJlptLevels("N5", "N3")).toBeLessThan(0);
      expect(compareJlptLevels("N3", "N5")).toBeGreaterThan(0);

      const unsorted: JlptLevel[] = ["N3", "N5", "N4", "N3", "N5"];
      expect([...unsorted].sort(compareJlptLevels)).toEqual([
        "N5",
        "N5",
        "N4",
        "N3",
        "N3",
      ]);
    });
  });

  describe("formatUnitFilterLabel", () => {
    it("formats explicit and defaulted levels uniformly", () => {
      expect(formatUnitFilterLabel({ level: "N5", order: 1 })).toBe("N5 Unit 1");
      expect(formatUnitFilterLabel({ level: "N4", order: 2 })).toBe("N4 Unit 2");
      expect(formatUnitFilterLabel({ level: "N3", order: 3 })).toBe("N3 Unit 3");
      expect(formatUnitFilterLabel({ order: 4 })).toBe("N5 Unit 4");
    });
  });
});
