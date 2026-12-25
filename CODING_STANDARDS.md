# Coding Standards

Consulted during **code review** (not enforced by tooling; mechanical checks live in `npm run typecheck`, `npm run validate:content`, and `src/lib/architecture.test.ts`).

## Bilingual Copy
- Place user-facing `id`/`en` UI strings in `src/lib/messages.ts`. Inline bilingual fallback labels are acceptable only temporarily while parallel tasks partition file ownership, and should be hoisted during integration.

## Multi-Track Components
- Parameterize shared syllabus, outline, and dashboard components (`CurriculumAccordion`, `UnitOutline`, `LearnDashboard`) by `track` / `effectiveTrack` rather than assuming `JLPT N5` in labels, empty states, or parent links.
- Keep fallback links consistent with the effective scope displayed to the user (for example, link to `effectiveTrackRoute` when falling back from an empty track).

## Data & Domain Boundaries
- Place content overlay helpers (`apply*Overlay`) under `src/lib/content/` rather than inside data modules under `src/data/`.
- Reuse `DOMAIN_SLUG_PREFIXES` and track-route helpers from `src/lib/content/routes.ts` instead of duplicating prefix regexes.
- Keep `src/data/bundle.ts` (`CONTENT_BUNDLE`) as the unified read boundary for cross-level pages and components.
