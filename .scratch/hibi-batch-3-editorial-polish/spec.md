**Label:** `done`
**Feature Slug:** `hibi-batch-3-editorial-polish`
**Status:** Complete — Waves 1–3 and Ticket 04 light/dark visual inspection signed off (2026-12-21)

---

## Problem Statement

Hibi's core learning flows, N5 curriculum, SRS review, exams, wrong-answer bank, and Supabase account sync are functional and share a strong washi-paper palette and bilingual typography foundation. However, as screens accumulated across earlier batches, several repetitive visual patterns emerged that undermine the calm, focused atmosphere of a modern Japanese textbook:

- Narrative eyebrow labels, section headings, and metadata captions rely heavily on all-caps styling with wide letter spacing across dozens of views, adding visual noise and making Indonesian/English microcopy harder to scan.
- Outer cards frequently wrap inner cards that carry their own borders and contrasting backgrounds, creating two to three layers of nested boxes (especially on the landing interactive demos, the learning dashboard, and unit lessons).
- Metadata such as item counts, estimated durations, and categories are often stacked as multiple pill-shaped badges side by side, competing for attention with real status indicators and interactive controls.
- Corner radii vary inconsistently across cards, recessed blocks, and buttons, and some surfaces appear overly rounded rather than crisp and editorial.

Learners spending long study sessions need a quieter, airier interface where Japanese characters, furigana, grammar explanations, and primary actions stand out without decorative chrome competing for focus.

## Solution

Perform a systematic, structure-preserving editorial visual polish across every primary page of Hibi—covering the landing page, application shell, learning dashboard, unit lessons, flashcard review, exams, wrong-answer bank, progress & backup screens, and all reference browsers—while keeping every feature, route, section order, and light/dark mode behavior intact.

The polish enforces one calm visual grammar inspired by a modern Japanese textbook:
- Preserve the established washi/surface/ink/indigo/hanko color tokens and the existing Plus Jakarta Sans + Noto Sans JP font pairing.
- Calm narrative typography by replacing all-caps widely tracked labels with quiet sentence-case text, reserving uppercase strictly for short technical codes (`JLPT N5`, `SRS`, `ID`/`EN`).
- Flatten nested containers to at most one border layer per primary block, using whitespace, subtle dividers, or borderless elevated tints for inner sections, and removing decorative shadows (keeping shadows only on floating overlays such as popovers, dropdowns, and modals).
- Consolidate informational metadata into dot-separated typographic lines (`·`), reserving pill badges strictly for at most one meaningful functional status per card or interactive filter controls.
- Standardize the corner-radius hierarchy across primary cards, inner blocks/inputs/buttons, and small square chips/controls, avoiding oversized rounded cards.
- Keep the hanko red stamp accent restrained to tiny mark/seal accents and pedagogical stroke highlights rather than full buttons or banners.
- Deliver the work in three independently verified waves (one commit per wave) followed by a final visual inspection in both light and dark modes.

## User Stories

1. As a first-time visitor on the landing page, I want the hero eyebrow, curriculum section, and interactive demo headers to read in calm sentence case, so that the page feels like a refined Japanese textbook rather than a generic template.
2. As a first-time visitor trying the interactive furigana, stroke-order, and flashcard demos, I want each demo presented inside a single clean container without nested bordered boxes, so that my eyes go directly to the Japanese text and controls.
3. As a first-time visitor reading the upcoming roadmap (N4, N3, SSW), I want planned items presented as a quiet dot-separated list rather than competing pill badges, so that available content clearly takes priority over future plans.
4. As a learner navigating with the header and footer, I want header popovers, account rows, and footer links to feel lightweight and consistent with the editorial canvas, while keeping every touch target at least 44px on mobile.
5. As a learner switching between light mode and dark mode, I want every polished surface, divider, tinted block, and badge to preserve strong contrast and readable hierarchy in both themes.
6. As a learner on the learning dashboard, I want the continue-studying card, stage overview, streak/daily-goal panel, and unit cards to separate sub-sections with whitespace and soft tints instead of nested borders, so that I can scan my next action immediately.
7. As a learner studying inside a unit lesson, I want kanji, vocabulary, grammar, dokkai passages, and mini-check questions to feel airy and uncluttered without stacked borders or shouted uppercase labels.
8. As a learner taking a unit mini-check, I want individual questions separated by calm horizontal dividers inside the mini-check card, so that reading prompts and selecting answers feels like a printed workbook page.
9. As a learner reviewing flashcards, I want metadata such as item type or queue counts shown as concise dot-separated text rather than multiple pills, so that the Japanese card face stays the focal point.
10. As a learner taking a mock exam or reviewing attempt history, I want question headers, timer/progress metadata, and status indicators to use a single clear status badge when relevant, keeping stress low during timed practice.
11. As a learner browsing the wrong-answer bank, I want error items separated cleanly with restrained status tones and flat surfaces, so that reviewing mistakes feels constructive rather than visually overwhelming.
12. As a learner managing backups and progress settings, I want action rows and summaries to follow the same single-border editorial card grammar without changing any export, import, or sync behavior.
13. As a learner browsing reference charts and detail pages (Kana, Kanji, Vocab, Bunpou, Dokkai, Choukai, N5 hub, Exams hub, Licenses), I want consistent heading hierarchy, sentence-case labels, and standardized corner radii across every view.
14. As a learner using keyboard navigation or screen readers, I want all interactive controls, focus-visible rings, ARIA labels, semantic headings, and live regions to remain completely preserved after visual changes.
15. As a learner who prefers reduced motion, I want animations and transitions to continue respecting reduced-motion preferences without adding gratuitous motion.
16. As the project maintainer, I want all visual polish rolled out in three clean waves with one commit per wave, so that any single wave can be reviewed or rolled back independently without risking unrelated work.
17. As the project maintainer, I want automated type checking, unit tests, and a production build passing at the end of every wave, so that no TypeScript, rendering, or bundling regressions slip in.
18. As the project maintainer, I want a final visual check in both light and dark modes after the third wave, so that contrast, spacing rhythm, and surface hierarchy are confirmed in the rendered application.

## Implementation Decisions

### Preserved Visual Foundation
- Retain the existing semantic CSS color tokens for both light mode (washi canvas, pure white surface, warm charcoal ink, indigo accent, hanko stamp red) and dark mode (deep slate canvas and elevated surfaces).
- Retain the existing Plus Jakarta Sans and Noto Sans JP font pairing; do not introduce new web fonts.
- Keep the hanko stamp color strictly minimal (brand seal, single-character kanji accent mark, active stroke highlight during drawing playback), never using it to fill primary buttons or full-width banners.

### Editorial Styling Rules
- **Narrative casing & tracking:** Replace `uppercase` and wide letter-spacing utilities on eyebrow labels, section kickers, field captions, and explanation labels with sentence-case muted text (`text-xs font-medium`). Preserve `uppercase` only on short technical abbreviations (`JLPT N5`, `SRS`, locale codes `ID`/`EN`).
- **Single-border flat hierarchy:** Limit primary content containers to at most one subtle border layer. Separate internal sections using generous whitespace, hairline horizontal/vertical dividers, or borderless soft-tinted surfaces. Remove decorative drop shadows from static cards; retain shadows only on floating overlays (header popovers, search dialog, modals).
- **Badge restraint:** Convert stacked informational pills (item counts, durations, categories, roadmap items) into concise dot-separated typographic metadata (`·`). Reserve rounded pills strictly for at most one meaningful functional status per card (such as available/completed/due) or interactive filter/toggle chips. Progress bars retain rounded tracks.
- **Standardized radius scale:** Use a unified editorial corner-radius scale across the app: `rounded-xl` for primary cards and outer panels, `rounded-lg` for nested blocks, inputs, and primary buttons, and `rounded-md` (or `rounded`) for compact chips and square icon controls. Avoid `rounded-3xl` cards.
- **Structure preservation:** Keep all routes, data flows, state transitions, section ordering, tabs, and user-facing copy intact. Adjust spacing and container styling only—do not hide existing sections behind new accordions or drawers.

### Delivery Waves (1 Commit per Wave)
- **Wave 1 — Landing, Shell & Learn:** Landing page, interactive landing sandbox demos, application header and footer, learning dashboard, streak/daily-goal gamification panel, and unit learning view.
- **Wave 2 — Review, Exams, Wrong Bank & Progress:** Flashcard review session, exam runner, wrong-answer bank view, progress backup panel, and exam attempt history.
- **Wave 3 — Reference Pages & Verification:** Kana, Kanji, Vocab, Bunpou, Dokkai, Choukai, N5 hub, Exams hub, and Licenses pages/components, followed by a final light/dark visual check.

## Testing Decisions

### What Makes a Good Test
- Verify external, user-observable behavior and compilation/bundling integrity rather than asserting brittle CSS class names in unit tests.
- Confirm that visual polish introduces zero regressions to routing, state handling, accessibility attributes, or interactive flows.

### Testing Seams & Verification Strategy
- **Existing automated seam (primary):** Run the repository's existing `typecheck`, `test` suite (unit tests covering storage, sync engine, SRS, exam engine, unit progress, wrong-answer bank, dashboard summary, i18n, SEO, and content validation), and production `build` at the end of every wave. No new unit test files are required for pure styling changes.
- **Visual verification seam (final wave):** After Wave 3 builds cleanly, inspect the live rendered application in a browser across key routes in both **light mode and dark mode** to verify spacing rhythm, contrast, border flattening, pill restraint, radius consistency, and mobile overflow.

### Prior Art
- Existing domain/logic unit tests under the library test suite already guard all non-visual behavior (such as dashboard recommendation logic, exam scoring, SRS scheduling, unit progress, wrong-answer tracking, and Supabase sync).

## Out of Scope

- Changing any route structure, feature behavior, data schema, or Supabase RLS/sync configuration.
- Rewriting or reorganizing section order on existing pages, or moving visible content into new tabs/accordions/drawers.
- Introducing new font families, changing the color palette hex values, or redesigning dark mode tokens.
- Adding new animations, decorative gradients, or glassmorphic effects.
- Cleaning up or committing unrelated pre-existing dirty/untracked files outside each wave's touched UI files.
- Fixing or rotating the Google OAuth client secret discussed during Supabase setup (tracked separately as a human action before public launch).

## Further Notes

- This spec synthesizes all agreed decisions (Q1–Q8) from the `/grill-me` alignment session.
- Because the configured workspace path may point to an outdated directory name, execute all repository commands explicitly against the active `hibi` repository directory.
- Before executing Wave 1, confirm the testing seams above match expectations. Once approved, proceed wave by wave, staging only the files modified in that wave (never sweeping in unrelated dirty files).
