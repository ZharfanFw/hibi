"use client";

import {
  ArrowRight,
  Clock,
  Coffee,
  FileText,
  Info,
  MapPin,
  TrainFront,
  Utensils,
} from "lucide-react";
import type { CrossLinkMap } from "@/lib/content/cross-link";
import type { ExamStimulus } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { AnnotatedText } from "./AnnotatedText";
import { BilingualCopy } from "./BilingualCopy";

interface ExamStimulusCardProps {
  stimulus: ExamStimulus;
  locale: Locale;
  crossLinks?: CrossLinkMap;
  forceHideRomaji: boolean;
  forceHideFurigana: boolean;
  disableCrossLinks: boolean;
}

function SituationSceneVisual({
  sceneId,
  locale,
}: {
  sceneId: string;
  locale: Locale;
}) {
  const scenes: Record<
    string,
    {
      label: string;
      caption: string;
      icon: "utensils" | "train" | "clock" | "coffee" | "pin" | "info";
      hint: string;
    }
  > = {
    "restaurant-greeting": {
      label: "レストラン／しょくじ",
      caption: "これから ふたりで ごはんを たべます。",
      icon: "utensils",
      hint: "→ A",
    },
    "station-ticket": {
      label: "えき",
      caption: "えきいんさんに みちを ききたいです。",
      icon: "train",
      hint: "→ A",
    },
    "office-morning": {
      label: "かいしゃ（あさ）",
      caption: "あさ 8じ50ふんに かいしゃへ きました。",
      icon: "clock",
      hint: "→ 08:50",
    },
    "cafe-order": {
      label: "きっさてん",
      caption: "みせで のみものを ちゅうもんします。",
      icon: "coffee",
      hint: "→ A",
    },
    "leaving-home": {
      label: "いえの げんかん",
      caption: "これから でかけます。",
      icon: "pin",
      hint: "→ A",
    },
    "borrow-pen": {
      label: "きょうしつ",
      caption: "ともだちの ペンを ゆびさして います。",
      icon: "info",
      hint: "→ A",
    },
  };

  const scene = scenes[sceneId] ?? {
    label: "かいわの ばめん",
    caption: "おんせいを きいて、いちばん いい こたえを えらんで ください。",
    icon: "info" as const,
    hint: "JLPT N5",
  };

  const Icon =
    scene.icon === "utensils"
      ? Utensils
      : scene.icon === "train"
        ? TrainFront
        : scene.icon === "clock"
          ? Clock
          : scene.icon === "coffee"
            ? Coffee
            : scene.icon === "pin"
              ? MapPin
              : Info;

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border-strong bg-elevated/45 p-5 text-center sm:flex-row sm:text-left">
      <div
        className="flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-accent/30 bg-accent-soft text-accent"
        aria-hidden="true"
      >
        <Icon className="h-7 w-7" />
        <span className="text-[10px] font-bold tracking-wider uppercase">
          {scene.hint}
        </span>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-ink">{scene.label}</p>
        <p className="text-xs leading-relaxed text-ink-secondary">
          {scene.caption}
        </p>
        <p className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
          やじるし（→）の ひとは なんと いいますか。
        </p>
      </div>
    </div>
  );
}

export function ExamStimulusCard({
  stimulus,
  locale,
  crossLinks,
  forceHideRomaji,
  forceHideFurigana,
  disableCrossLinks,
}: ExamStimulusCardProps) {
  if (stimulus.kind === "situation-svg" && stimulus.sceneId) {
    return <SituationSceneVisual sceneId={stimulus.sceneId} locale={locale} />;
  }

  const kindBadge: Record<ExamStimulus["kind"], { id: string; en: string }> = {
    passage: { id: "ぶんしょう", en: "ぶんしょう" },
    notice: { id: "おしらせ", en: "おしらせ" },
    memo: { id: "メモ", en: "メモ" },
    table: { id: "ひょう", en: "ひょう" },
    "route-cards": { id: "あんない", en: "あんない" },
    "situation-svg": { id: "え", en: "え" },
  };

  return (
    <aside
      className={`space-y-3 rounded-xl border p-4 sm:p-5 ${
        stimulus.kind === "notice"
          ? "border-accent/40 bg-accent-soft/25"
          : stimulus.kind === "memo"
            ? "border-border-strong bg-elevated/60"
            : "border-border bg-elevated/40"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-surface px-2 py-1 text-[11px] font-semibold text-ink-secondary">
          <FileText className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <BilingualCopy content={kindBadge[stimulus.kind]} locale={locale} />
        </span>
        {stimulus.title ? (
          <h3 className="text-sm font-semibold text-ink">
            <BilingualCopy content={stimulus.title} locale={locale} />
          </h3>
        ) : null}
      </div>

      {stimulus.context ? (
        <p className="text-xs leading-relaxed text-ink-secondary">
          <BilingualCopy content={stimulus.context} locale={locale} />
        </p>
      ) : null}

      {stimulus.segments && stimulus.segments.length > 0 ? (
        <div className="rounded-lg bg-surface p-4">
          <AnnotatedText
            segments={stimulus.segments}
            locale={locale}
            crossLinks={crossLinks}
            forceHideRomaji={forceHideRomaji}
            forceHideFurigana={forceHideFurigana}
            disableCrossLinks={disableCrossLinks}
            textClassName="jp-text text-base leading-loose text-ink sm:text-lg"
          />
        </div>
      ) : null}

      {stimulus.rows && stimulus.rows.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[360px] border-collapse text-left text-xs sm:text-sm">
            <tbody>
              {stimulus.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    rIdx === 0
                      ? "border-b border-border bg-elevated/70 font-semibold text-ink"
                      : "border-b border-border/60 last:border-b-0 text-ink-secondary"
                  }
                >
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2.5">
                      <BilingualCopy content={cell} locale={locale} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {stimulus.cards && stimulus.cards.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {stimulus.cards.map((card) => (
            <div
              key={card.id}
              className="space-y-2 rounded-lg border border-border-strong bg-surface p-3.5"
            >
              <p className="text-sm font-semibold text-ink">
                <BilingualCopy content={card.label} locale={locale} />
              </p>
              <ul className="space-y-1 text-xs text-ink-secondary">
                {card.meta.map((line, mIdx) => (
                  <li key={mIdx}>
                    <BilingualCopy content={line} locale={locale} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </aside>
  );
}
