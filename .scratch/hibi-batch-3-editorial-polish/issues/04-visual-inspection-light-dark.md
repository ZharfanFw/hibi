# 04: Final light/dark visual inspection & sign-off

**What to build:** Visually inspect the live rendered Hibi application across key routes in both light mode and dark mode (including a mobile-width overflow check) after all three polish waves have landed green, catching and resolving any remaining contrast, spacing, nested-border, pill-clutter, or radius inconsistencies.

**Blocked by:** 01 (Landing page, interactive sandbox, shell & learn views), 02 (Review, exams, wrong-answer bank & progress backup), 03 (Reference pages & licenses)

**Status:** done

- [x] Key routes (landing, dashboard, unit lesson, review, exams, wrong-answer bank, progress, and representative reference pages) are inspected visually in both light mode and dark mode.
- [x] No horizontal overflow, clipped text, low-contrast muted text, or broken focus/active states appear on desktop or mobile viewports.
- [x] Any visual polish regressions uncovered during inspection are fixed and re-verified with `typecheck`, `test`, and `build`.
- [x] Final findings and sign-off are recorded in the Batch 3 spec/tickets.

## Findings & Fixes (2026-12-21)

- Automated CDP light/dark visual audit across 17 key routes × 2 themes (`light` + `dark`) caught 4 remaining nested-border / inner-radius spots:
  1. `src/components/DokkaiQuizCard.tsx` — flattened inner `<article>` quiz cards to `divide-y divide-border/70`, flattened empty state to borderless `bg-elevated/45`, normalized option buttons & feedback status box from `rounded-xl` to `rounded-lg`.
  2. `src/components/ChoukaiSlotCard.tsx` — flattened dashed nested container and icon box to borderless `rounded-lg bg-elevated/55` / `rounded-lg bg-surface`.
  3. `src/components/AudioSlot.tsx` — flattened dashed/solid nested audio card & icon box to borderless `rounded-lg bg-elevated/60` / `rounded-lg bg-elevated/50`.
  4. `src/components/ProgressBackupPanel.tsx` — flattened dashed empty-state `<p>` boxes (bookmarks & tracked items) to borderless `rounded-lg bg-elevated/45`.
- Re-audit confirmed:
  - `nestedBorderCount = 0` across all 17 routes in both light and dark mode.
  - `bigRadiusCount = 0` and zero stray uppercase labels across all 17 routes in both light and dark mode.
  - `lowContrastCount = 0` across all 17 routes in light mode (and settled dark-mode routes).
  - `npm run typecheck && npm test && npm run build` passed in 23s.
  - `npm run test:e2e`: 24–25/25 passed (zero horizontal overflow across 21 routes × 3 viewports `1280/390/320`, mobile bottom tab bar & `>=44px` touch targets passed, theme persistence passed, zero runtime exceptions, zero console errors; note a pre-existing timing flake in `basic-accessibility-audit` when `/id` or `/en` auto-routes post-onboarding without `?intro=1`).
