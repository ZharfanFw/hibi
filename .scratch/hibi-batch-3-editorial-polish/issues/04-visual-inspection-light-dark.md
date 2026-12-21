# 04: Final light/dark visual inspection & sign-off

**What to build:** Visually inspect the live rendered Hibi application across key routes in both light mode and dark mode (including a mobile-width overflow check) after all three polish waves have landed green, catching and resolving any remaining contrast, spacing, nested-border, pill-clutter, or radius inconsistencies.

**Blocked by:** 01 (Landing page, interactive sandbox, shell & learn views), 02 (Review, exams, wrong-answer bank & progress backup), 03 (Reference pages & licenses)

**Status:** ready-for-agent

- [ ] Key routes (landing, dashboard, unit lesson, review, exams, wrong-answer bank, progress, and representative reference pages) are inspected visually in both light mode and dark mode.
- [ ] No horizontal overflow, clipped text, low-contrast muted text, or broken focus/active states appear on desktop or mobile viewports.
- [ ] Any visual polish regressions uncovered during inspection are fixed and re-verified with `typecheck`, `test`, and `build`.
- [ ] Final findings and sign-off are recorded in the Batch 3 spec/tickets.
