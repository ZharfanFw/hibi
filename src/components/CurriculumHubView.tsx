import { CurriculumAccordion } from "@/components/CurriculumAccordion";
import { TrackSwitcher } from "@/components/TrackSwitcher";
import { CONTENT_BUNDLE } from "@/data/bundle";
import type { Locale } from "@/lib/i18n";
import {
  filterStagesByTrack,
  filterUnitsByTrack,
} from "@/lib/learn-dashboard";
import { getMessages, getTrackCopy } from "@/lib/messages";
import type { ActiveTrack } from "@/lib/storage";

interface CurriculumHubViewProps {
  locale: Locale;
  track: ActiveTrack;
}

export function CurriculumHubView({ locale, track }: CurriculumHubViewProps) {
  const messages = getMessages(locale);
  const trackCopy = getTrackCopy(track, messages);
  const stages = filterStagesByTrack(CONTENT_BUNDLE.stages ?? [], track);
  const units = filterUnitsByTrack(CONTENT_BUNDLE.units, track);

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-accent">{trackCopy.eyebrow}</p>
          <TrackSwitcher locale={locale} currentTrack={track} mode="link" />
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {trackCopy.title}
          </h1>
          <p className="tabular-nums text-xs font-medium text-ink-secondary">
            {stages.length} {trackCopy.stagesCountLabel}
            <span className="mx-1.5 text-ink-muted" aria-hidden="true">
              ·
            </span>
            {units.length} {trackCopy.unitsCountLabel}
          </p>
        </div>
        <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
          {trackCopy.subtitle}
        </p>
      </header>

      <CurriculumAccordion
        locale={locale}
        track={track}
        stages={stages}
        units={units}
      />
    </div>
  );
}
