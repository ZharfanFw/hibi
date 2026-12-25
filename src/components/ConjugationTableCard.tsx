"use client";

import type { ConjugationFormKey, ConjugationTable } from "@/lib/conjugation";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";

interface ConjugationTableCardProps {
  table: ConjugationTable;
  locale: Locale;
}

function getFormLabel(
  key: ConjugationFormKey,
  messages: ReturnType<typeof getMessages>,
): string {
  switch (key) {
    case "dictionary":
      return messages.vocab.formDictionary;
    case "masu":
      return messages.vocab.formMasu;
    case "te":
      return messages.vocab.formTe;
    case "nai":
      return messages.vocab.formNai;
    case "ta":
      return messages.vocab.formTa;
    case "potential":
      return messages.vocab.formPotential;
    case "volitional":
      return messages.vocab.formVolitional;
  }
}

export function ConjugationTableCard({
  table,
  locale,
}: ConjugationTableCardProps) {
  const messages = getMessages(locale);
  const { preferences } = useAppPreferences();

  return (
    <section
      aria-labelledby="conjugation-heading"
      className="rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h2
            id="conjugation-heading"
            className="text-lg font-semibold tracking-tight text-ink"
          >
            {messages.vocab.conjugationTitle}
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {messages.vocab.conjugationSubtitle}
          </p>
        </div>

        {table.isException ? (
          <span className="inline-flex items-center rounded-full border border-warning/30 bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
            {messages.vocab.conjugationExceptionBadge}
          </span>
        ) : null}
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-elevated/70 text-xs font-medium text-ink-secondary">
            <tr>
              <th scope="col" className="px-4 py-3">
                {messages.vocab.conjugationFormColumn}
              </th>
              <th scope="col" className="px-4 py-3">
                {messages.vocab.conjugationResultColumn}
              </th>
              {preferences.showRomaji ? (
                <th scope="col" className="hidden px-4 py-3 sm:table-cell">
                  {messages.vocab.conjugationRomajiColumn}
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {table.forms.map((form) => {
              const showRuby =
                preferences.showFurigana && form.reading !== form.surface;
              return (
                <tr key={form.key} className="transition-colors hover:bg-canvas/60">
                  <th
                    scope="row"
                    className="whitespace-nowrap px-4 py-3 font-medium text-ink-secondary"
                  >
                    {getFormLabel(form.key, messages)}
                  </th>
                  <td className="px-4 py-3">
                    <span className="jp-text text-lg font-medium text-ink sm:text-xl">
                      {showRuby ? (
                        <ruby>
                          {form.surface}
                          <rt>{form.reading}</rt>
                        </ruby>
                      ) : (
                        form.surface
                      )}
                    </span>
                    {preferences.showRomaji ? (
                      <p className="mt-0.5 text-xs text-ink-muted sm:hidden">
                        {form.romaji}
                      </p>
                    ) : null}
                  </td>
                  {preferences.showRomaji ? (
                    <td className="hidden px-4 py-3 text-sm text-ink-secondary sm:table-cell">
                      {form.romaji}
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
