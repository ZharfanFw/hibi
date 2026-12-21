# 02: Review, exams, wrong-answer bank & progress backup

**What to build:** Apply the same calm, flat editorial visual grammar across the flashcard review session, mock exam runner, exam attempt history, wrong-answer bank view, and progress backup/settings panel — without changing SRS scheduling, exam scoring, wrong-answer tracking, or backup import/export behavior.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Narrative uppercase and wide-tracked labels are replaced with quiet sentence-case text (keeping uppercase strictly for short technical abbreviations).
- [ ] Nested bordered boxes inside cards and question panels are flattened using whitespace, subtle dividers, or borderless elevated tints.
- [ ] Stacked metadata pills are consolidated into dot-separated typographic metadata (`·`), leaving rounded pills strictly for one meaningful functional status per card or interactive controls.
- [ ] Corner radii follow `rounded-xl` (outer cards), `rounded-lg` (inner blocks/inputs/buttons), and `rounded-md` (compact chips/controls), without decorative shadows on static cards.
- [ ] Light and dark mode readability, keyboard navigation, ARIA attributes, and >= 44px mobile touch targets are preserved.
- [ ] Repository `typecheck`, unit `test` suite, and production `build` all pass, committed as one clean wave commit.
