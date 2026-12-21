# 03: Reference pages & licenses

**What to build:** Apply consistent editorial typography, sentence-case captions, single-border card hierarchy, metadata consolidation, and standardized corner radii across all reference browsers and detail views (Kana, Kanji, Vocab, Bunpou, Dokkai, Choukai), the N5 hub, the Exams hub, and the Licenses page.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Narrative uppercase and wide-tracked labels across reference browsers, detail views, hubs, and licenses are converted to calm sentence-case text (uppercase reserved strictly for short technical codes).
- [ ] Nested bordered containers are flattened to at most one border layer using whitespace, subtle dividers, or soft elevated tints.
- [ ] Stacked metadata pills are consolidated into dot-separated typographic lines (`·`), keeping rounded pills only for one functional status badge per card or interactive filter controls.
- [ ] Corner radii follow `rounded-xl` (outer cards), `rounded-lg` (inner blocks/inputs/buttons), and `rounded-md` (compact chips/controls), with no decorative shadows on static cards.
- [ ] Japanese text readability, light and dark mode contrast, keyboard focus rings, and >= 44px mobile touch targets are preserved.
- [ ] Repository `typecheck`, unit `test` suite, and production `build` all pass, committed as one clean wave commit.
