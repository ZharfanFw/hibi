"use client";

import { useAppPreferences } from "./AppPreferencesProvider";
import { KanaRomajiText } from "./KanaRomajiText";

interface VocabHeaderTermProps {
  word: string;
  reading: string;
  romaji: string;
}

export function VocabHeaderTerm({
  word,
  reading,
  romaji,
}: VocabHeaderTermProps) {
  const { preferences } = useAppPreferences();
  const hasSeparateReading = reading !== word;

  return (
    <div className="space-y-1.5">
      <h1 className="jp-text text-4xl font-medium tracking-wide text-ink sm:text-5xl">
        {hasSeparateReading ? (
          <ruby>
            {word}
            {preferences.showFurigana ? <rt>{reading}</rt> : null}
          </ruby>
        ) : (
          word
        )}
      </h1>

      <KanaRomajiText
        romaji={romaji}
        className="block text-sm font-medium text-accent"
      />
    </div>
  );
}
