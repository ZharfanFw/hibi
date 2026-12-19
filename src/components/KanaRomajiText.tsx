"use client";

import { useAppPreferences } from "./AppPreferencesProvider";

export function KanaRomajiText({
  romaji,
  className,
}: {
  romaji: string;
  className?: string;
}) {
  const { preferences } = useAppPreferences();
  if (!preferences.showRomaji) return null;
  return <span className={className}>{romaji}</span>;
}
