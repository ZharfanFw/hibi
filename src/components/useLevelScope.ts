"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  filterByLevel,
  parseLevelFilter,
  summarizeLevels,
  type JlptLevel,
  type LevelFilterValue,
  type LevelSummary,
} from "@/lib/content/level-scope";

interface UseLevelScopeOptions {
  onLevelChange?: (next: LevelFilterValue) => void;
}

interface UseLevelScopeResult<T extends { jlptLevel: JlptLevel }> {
  levelFilter: LevelFilterValue;
  setLevelFilter: (next: LevelFilterValue) => void;
  summary: LevelSummary;
  scopedItems: readonly T[];
}

export function useLevelScope<T extends { jlptLevel: JlptLevel }>(
  items: readonly T[],
  options?: UseLevelScopeOptions,
): UseLevelScopeResult<T> {
  const [levelFilter, setLevelFilterState] = useState<LevelFilterValue>("all");
  const onLevelChangeRef = useRef(options?.onLevelChange);

  useEffect(() => {
    onLevelChangeRef.current = options?.onLevelChange;
  }, [options?.onLevelChange]);

  const summary = useMemo(() => summarizeLevels(items), [items]);
  const availableLevelsKey = summary.availableLevels.join(",");

  useEffect(() => {
    const availableLevels = availableLevelsKey
      ? (availableLevelsKey.split(",") as JlptLevel[])
      : [];
    const syncFromQuery = () => {
      const params = new URLSearchParams(window.location.search);
      const next = parseLevelFilter(params.get("level"), availableLevels);
      setLevelFilterState(next);
      onLevelChangeRef.current?.(next);
    };

    syncFromQuery();
    window.addEventListener("popstate", syncFromQuery);
    return () => window.removeEventListener("popstate", syncFromQuery);
  }, [availableLevelsKey]);

  const setLevelFilter = useCallback(
    (next: LevelFilterValue) => {
      const resolved = parseLevelFilter(next, summary.availableLevels);
      setLevelFilterState(resolved);
      onLevelChangeRef.current?.(resolved);

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (resolved === "all") {
          url.searchParams.delete("level");
        } else {
          url.searchParams.set("level", resolved);
        }
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    },
    [summary.availableLevels],
  );

  const scopedItems = useMemo(
    () => filterByLevel(items, levelFilter),
    [items, levelFilter],
  );

  return {
    levelFilter,
    setLevelFilter,
    summary,
    scopedItems,
  };
}
