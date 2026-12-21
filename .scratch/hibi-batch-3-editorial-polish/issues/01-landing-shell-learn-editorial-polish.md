# 01: Landing page, interactive sandbox, shell & learn views

**What to build:** Bring the calm, editorial Japanese-textbook visual grammar to the landing page, its three interactive sandbox demos, the sticky application shell (header, utility popover, footer), the learning dashboard, the streak and daily-goal panel, and the unit learning view including its mini-check — keeping all features, routes, section ordering, light/dark parity, and mobile touch targets intact.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Narrative eyebrow labels and field captions across landing, dashboard, and unit lessons use calm sentence case instead of all-caps wide tracking (uppercase reserved only for short technical codes like `JLPT N5`, `SRS`, `ID`/`EN`).
- [x] Nested bordered containers across the interactive demos, roadmap strip, streak/goal panel, dashboard unit cards, dokkai passages, and mini-check questions are flattened to at most one border layer using whitespace, subtle dividers, or borderless soft tints.
- [x] Stacked informational metadata pills are consolidated into dot-separated typographic lines (`·`), keeping rounded pills strictly for at most one functional status badge per card or interactive filter/toggle controls.
- [x] Corner radii follow the unified editorial scale (`rounded-xl` outer cards, `rounded-lg` inner blocks/inputs/buttons, `rounded-md` compact chips/controls), with decorative shadows removed from static cards (shadows kept only on floating overlays).
- [x] Hanko red accent remains minimal (small brand mark, single-character kanji accent, active stroke highlight) and no new fonts or color token changes are introduced.
- [x] Light and dark mode readability, keyboard focus rings, ARIA attributes, and >= 44px mobile touch targets are preserved.
- [x] Repository `typecheck`, unit `test` suite, and production `build` all pass, committed as one clean wave commit.
