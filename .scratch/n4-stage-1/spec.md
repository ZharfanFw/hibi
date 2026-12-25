Status: ready-for-agent

# Spec: JLPT N4 Blueprint, Multi-Track Architecture & Stage 1 (`n4-s1`) Vertical Slice

## Problem Statement

Indonesian learners who finish JLPT N5 in Hibi currently hit a dead end—there is no N4 curriculum roadmap, no N4 syllabus page, and no N4 study units—while the application itself still carries single-track N5 assumptions that block expanding beyond N5:

- The curriculum route and sidebar link point exclusively to N5 and render all bundled units without filtering by `Track`.
- Detail and index pages across the `Reference Bank` (`kanji`, `vocab`, `bunpou`, `dokkai`) and `Unit` lesson routes read static N5-only data arrays instead of the unified content bundle, preventing N4 items from resolving or being filtered by level.
- `Scaffolding Decay` defines a `beyond-n5` furigana tapering mode in the schema, yet the text renderer treats it identically to showing all furigana, so N4 learners would never experience real reading-aid tapering—and naive kanji-set filtering without irregular-reading overrides would hide readings on *ateji* or non-standard compounds built from N5 kanji (such as `今日`, `明日`, `昨日`, `大人`, `一人`, `二人`).
- Milestone badge evaluation matches numeric `order` without checking JLPT level, so starting N4 `Unit` ordering at `1` would falsely unlock legacy N5 unit badges.
- Content validation enforces unit-mapping completeness only for N5, leaving no automated guard against orphaned N4 items or cross-level slug collisions on flat `Reference Bank` URLs.
- Verb conjugation tables omit `potential` (`可能形`) and `volitional` (`意向形`) forms, leaving verb detail views out of sync with early N4 grammar.
- App roadmap metadata still displays stale N5 unit counts (`Unit 1–12`, `64 bunpou`) and marks N3 as `free`, contradicting [ADR-0004](../../docs/adr/0004-free-n5-n4-pro-n3-tier-boundary.md).

## Solution

Deliver JLPT N4's initial vertical slice cleanly without reintroducing `draft` glosses or templated `"Ini adalah ..."` sentences into the production bundle (per [ADR-0006](../../docs/adr/0006-n4-vertical-slice-multitrack-and-beyond-n5.md)):

- **Complete 7-`Stage` JLPT N4 blueprint (`n4-s1` through `n4-s7`)** authored from first principles in the curriculum blueprint, linking N5 `Bridge Pattern` items as prerequisites/extensions instead of repeating full N5 lessons, and extending the five-character `Story Cast` (Raka, Siti, Haruka, Kenji, Miki) into *baito*, year-2 campus life, and everyday errands.
- **Multi-`Track` routing and `Active Track` switching**: parallel N4 syllabus route alongside the existing N5 route, an `Active Track` preference (default `JLPT N5`) steering Learning Home recommendations and syllabus context without locking learners out of either `Track`, per-`Track` `Unit` ordering starting at `1`, and unified `Reference Bank` index/detail views backed by the full content bundle with level filters (`All / N5 / N4`) and globally unique flat slugs.
- **True `beyond-n5` `Scaffolding Decay`**: hide furigana by default on tokens whose kanji are all covered by the 100-kanji `JLPT N5` set, preserve furigana on new/beyond-N5 kanji and on segments flagged for irregular readings/*ateji*, and offer a manual override toggle inside the `Unit` outline to show all furigana or return to the `Stage` default.
- **End-to-end `Stage 1` (`n4-s1`: *Kemampuan, Persiapan & Perubahan*)**: 4 study `Unit`s + 1 `Review Unit` (~80–85 `Core Vocabulary` + themed `Bonus Vocabulary`, ~25–30 new N4 kanji anchored to core vocab with fetched KanjiVG stroke order and graceful fallback, ~12–14 enriched N4 grammar entries, polite/casual contextual dialogues, mini `dokkai`, and `choukai` + dialogue MP3 audio at a slightly brisker N4 pace of `0%` to `-5%` with `250–400 ms` pauses), all 100% `reviewed` from day one.
- **Strict day-one quality & compatibility upgrades**: `unmapped_n4_item` and cross-level unique-slug validation, N5-scoped legacy badge checking plus `Stage`-level N4 milestone badges (starting with `stage-n4-s1`), `potential` and `volitional` verb forms in automatic conjugation tables, reproducible EDRDG importer + curated overlay pipeline preserving `provenance` ([ADR-0003](../../docs/adr/0003-curated-overlay-preserving-jmdict-provenance.md)), and aligned roadmap metadata (`N5` accurate counts, `N4` available/in-progress free, `N3` `pro`).

## User Stories

### Multi-`Track` Navigation & `Active Track`
1. As a learner who has completed or skipped most of N5, I want to visit a dedicated N4 syllabus route parallel to the existing N5 syllabus route, so that I can browse all published N4 `Stage`s and `Unit`s cleanly.
2. As a learner studying across levels, I want a lightweight `Track` switcher (`JLPT N5` / `JLPT N4`) on both the curriculum syllabus pages and the Learning Home, so that I can jump between levels effortlessly without losing access to either `Track`.
3. As a returning learner, I want my selected `Active Track` persisted in local preferences (defaulting to `JLPT N5` for new learners), so that the Learning Home command center recommends my next `Unit` and shows progress for the `Track` I am actually studying.
4. As a learner navigating under `Soft-Guided Progression`, I want every published N5 and N4 `Unit` to remain freely accessible regardless of my `Active Track`, so that I can revise earlier N5 grammar or preview N4 topics anytime.
5. As a learner switching to the N4 syllabus, I want `Unit` numbering to begin at `1` within the N4 `Track` (displayed with track context such as `N4 · Stage 1 · Unit 1`), so that the first N4 lesson does not read awkwardly as "Unit 35".
6. As a learner clicking links, bookmarks, or search results for existing N5 pages, I want all existing N5 syllabus and `Reference Bank` URLs to continue resolving unchanged without redirects or broken links.
7. As a learner browsing the `Reference Bank` (`kanji`, `vocab`, `bunpou`, `dokkai`), I want level filters (`All`, `N5`, `N4`) and previous/next navigation spanning the full content bundle, so that I can explore both N5 and N4 entries seamlessly from the same flat URL pattern.
8. As a free learner, I want every N4 `Unit`, vocabulary item, kanji, grammar entry, `dokkai`, `choukai`, and future N4 mock exam explicitly marked `tier: "free"`, while roadmap metadata reflects `JLPT N3` as `pro` per [ADR-0004](../../docs/adr/0004-free-n5-n4-pro-n3-tier-boundary.md).

### N4 Roadmap & `Stage 1` (`n4-s1`) Learning Flow
9. As a learner finishing N5 `Stage 5` and `Stage 6`, I want to read a complete 7-`Stage` JLPT N4 blueprint (`n4-s1` through `n4-s7`) that builds logically from ability/preparation/change through conditionals, conjecture, voice (`passive`/`causative`), honorifics (`keigo`), nuanced clauses, and exam readiness, so that I can see the full road ahead.
10. As a learner entering N4 after mastering N5 `Bridge Pattern` lessons, I want `n4-s1` to cross-reference N5 stepping stones (such as `〜ことができます`, `〜つもりです`, and `〜ながら`) rather than re-teaching them from scratch, so that early N4 feels like genuine forward momentum.
11. As a learner following Hibi's narrative, I want `n4-s1` story openers, dialogues, `dokkai`, and `choukai` to continue the original five-character `Story Cast` (Raka, Siti, Haruka, Kenji, Miki) as Raka starts part-time work (*baito*) alongside year-2 campus life and real errands, so that Japanese politeness shifts and workplace scenarios feel natural.
12. As a learner opening `n4-s1-u01-potential-form`, I want to master potential conjugation (`可能形`: `〜られる/〜える`), `見える` vs `聞こえる`, `が` vs `を` marking with potential verbs, and a concise link back to N5 `〜ことができます`, so that I can state what I can or cannot do in natural conversation.
13. As a learner opening `n4-s1-u02-transitive-intransitive`, I want core transitive/intransitive verb pairs (`他動詞/自動詞`, such as 開ける/開く, 閉める/閉まる, つける/つく, 消す/消える) paired with `〜てある` vs result-state `〜ている`, so that I can distinguish intentional preparation from observed states.
14. As a learner opening `n4-s1-u03-prep-and-habits`, I want to practice `〜ておく`, `〜ようにする`, `〜ようになる`, and `〜なくなる`, so that I can describe advance preparation, conscious habit building, and gradual ability/habit changes.
15. As a learner opening `n4-s1-u04-plans-volitional`, I want to learn volitional conjugation (`意向形`), `〜ようと思う`, `〜予定だ` (extending N5 `〜つもり`), and `〜ことにする` vs `〜ことになる`, so that I can express intentions, scheduled plans, personal decisions, and external outcomes.
16. As a learner finishing `n4-s1`, I want a dedicated `Review Unit` (`n4-s1-r01-s1-checkpoint`) containing a pattern map contrasting `可能形` vs `意向形`, a transitive/intransitive matrix, comparisons of `〜てある` vs `〜ておく` vs `〜ている` and `〜ようにする` vs `〜ことにする`, and 10–12 mixed contextual questions including `starOrder` and `choukai`.
17. As a learner studying inside any `n4-s1` study `Unit`, I want the established 4-phase `Unit Phase` flow with ~18–22 `Core Vocabulary` words (excluding `Bonus Vocabulary` from the completion denominator), linked kanji/stroke order, enriched grammar (`formation`, 2–3 examples, Indonesian `commonMistakes`, confused-pair links), polite and casual dialogues where applicable, mini `dokkai`, audio-backed `choukai`, Indonesian cultural/trap note, and an 8–10 question contextual `Mini-Check` (with 5-question quick mode).
18. As an English-locale learner, I want concise, accurate `en` parity across all `n4-s1` stages, units, vocab, kanji, grammar, `dokkai`, `choukai`, dialogues, and UI labels, with zero missing-English warnings.

### `Scaffolding Decay` (`beyond-n5`) & Reading Aids
19. As a learner progressing into `JLPT N4`, I want romaji OFF by default and furigana automatically hidden on words whose kanji all belong to the 100-kanji `JLPT N5` set, so that I actively train real kanji reading rather than relying on furigana crutches.
20. As a learner encountering a new N4 kanji or compound containing at least one non-N5 kanji, I want furigana to remain visible automatically under `beyond-n5`, so that unfamiliar readings never stall comprehension.
21. As a learner reading irregular or *ateji* compounds composed purely of N5 kanji (such as `今日`, `明日`, `昨日`, `大人`, `一人`, `二人`), I want furigana preserved on those segments even under `beyond-n5`, so that I am not tripped up by non-standard readings.
22. As a learner who gets stuck during an N4 lesson outside strict exam mode, I want a clear manual toggle in the `Unit` outline to temporarily show all furigana (or hide furigana) and revert cleanly to the `Stage` `beyond-n5` default, so that difficulty stays adaptable.
23. As a learner using `Reference Bank` lookup pages outside a `Unit`, I want global reading-aid preferences to remain authoritative per [ADR-0005](../../docs/adr/0005-desktop-sidebar-shell-and-phased-unit-flow.md).
24. As a learner taking a strict simulated exam, I want strict exam policies to continue overriding `beyond-n5` and manual toggles completely.

### Conjugation, Audio & Study Aids
25. As a learner inspecting any verb detail page in the vocabulary bank, I want automatic `potential` (`可能形`) and `volitional` (`意向形`) rows alongside `dictionary`, `masu`, `te`, `nai`, and `ta` (covering godan, ichidan, irregular `する`/`来る`, and exception verbs appropriately), so that conjugation tables reinforce `n4-s1`.
26. As a learner practicing `n4-s1` listening, I want multi-voice `edge-tts` MP3 audio for every `choukai` item and unit dialogue recorded at a slightly brisker N4 pace (`0%` to `-5%` rate, `250–400 ms` inter-speaker pauses) with distinct male/female presets and retained fallback `ttsScript` metadata, so that listening progression bridges toward real JLPT N4 speed.
27. As a learner viewing an N4 kanji page, I want KanjiVG stroke-order animations for fetched N4 kanji SVGs and a graceful non-breaking fallback if any character SVG is unavailable offline, so that kanji study pages never crash or show broken media.

### Data Quality, Provenance & Milestones
28. As a maintainer, I want N4 kanji and vocabulary imported reproducibly from the local EDRDG cache (`JMdict` and `KANJIDIC2`) and curated through separate overlay files that preserve original `provenance` (`source`, `sourceId`, `license`, `importedAt`) per [ADR-0003](../../docs/adr/0003-curated-overlay-preserving-jmdict-provenance.md), so that re-imports never erase editorial work.
29. As a maintainer, I want automated content validation to reject any unmapped N4 item (`unmapped_n4_item`), duplicate core vocabulary assignments, cross-level slug collisions on `Reference Bank` items, missing MP3 audio files on disk, `draft` Indonesian glosses, or `"Ini adalah ..."` template sentences from the very first N4 unit onward.
30. As a learner earning milestone badges, I want completing N4 `Unit 1` (`order: 1`) never to falsely unlock legacy `unit-n5-01` badges, want my existing N5 badges preserved intact, and want a new `Stage`-level badge (`stage-n4-s1`) awarded upon completing `n4-s1`.
31. As a learner using global search, I want `n4-s1` kanji, vocabulary, grammar, `dokkai`, `choukai`, and `Unit`s indexed and discoverable with accurate level tags and resolved links.

## Implementation Decisions

### 1. Curriculum Blueprint & Original `n4-s1` Scope
- Update the curriculum blueprint with the complete 7-`Stage` JLPT N4 map:
  - `n4-s1`: *Kemampuan, Persiapan & Perubahan* (`可能形`, `他動詞/自動詞` + `〜てある`, `〜ておく/〜ようにする/〜ようになる/〜なくなる`, `意向形` + `〜ようと思う/〜予定だ/〜ことにする/〜ことになる`, `Review Unit`)
  - `n4-s2`: *Alasan, Kondisi & Rangkaian* (`〜ので`, `〜のに`, `〜し`, `〜たら`, `〜ば`, `〜なら`, `〜と`)
  - `n4-s3`: *Dugaan, Kabar & Pengandaian* (`〜そう` appearance & hearsay, `〜よう/みたい`, `〜らしい`, `〜はず`, `〜かもしれない`)
  - `n4-s4`: *Perspektif & Dinamika Sosial* (`〜てあげる/〜てもらう/〜てくれる`, passive `受け身`, causative `使役`, causative-passive)
  - `n4-s5`: *Ragam Hormat & Konteks Kerja/Kampus* (`尊敬語`, `謙譲語`, `丁寧語`, polite permissions/requests)
  - `n4-s6`: *Nuansa Kompleks & Klausa Lanjutan* (`〜てしまう`, `〜すぎる`, `〜やすい/〜にくい`, `〜ばかり`, `〜まま`, `〜かどうか`, embedded questions)
  - `n4-s7`: *Siap Ujian JLPT N4* (reading stamina, faster `choukai`, `starOrder`, Capstone → future `exam-jlpt-n4-full`)
- Update the authoring guide with the N4 audio pace guidance (`0%` to `-5%`, `250–400 ms` pauses) and `beyond-n5` `preserveFurigana` usage rule.
- Update roadmap metadata in app configuration so N5 reflects actual matured counts (34 units, 76 grammar, 38 dokkai, 34 choukai), N4 flips to available/in-progress (`tier: "free"`, href `/n4`), and N3 reflects `tier: "pro"` per [ADR-0004](../../docs/adr/0004-free-n5-n4-pro-n3-tier-boundary.md).
- Author `n4-s1` data in dedicated N4 modules merged cleanly into the unified content bundle, ensuring 100% original prose, `tier: "free"`, `unit.order` `1..5` within track `jlpt-n4`, `defaultRomaji: false`, and `defaultFuriganaMode: "beyond-n5"`.

### 2. Schema & Reading-Aid (`beyond-n5`) Contracts
Extend `tokenSegmentSchema` with optional `preserveFurigana?: boolean` so irregular readings/*ateji* remain annotated under `beyond-n5`. Keep `furiganaModeSchema` (`"all" | "beyond-n5" | "selective"`) unchanged.

Introduce a pure helper in the scaffolding module to resolve segment-level furigana visibility given the active `ScaffoldingSettings`, the `TokenSegment`, and a precomputed `ReadonlySet<string>` of the 100 N5 kanji characters:

```ts
// Target contract shape (scaffolding module)
export interface ScaffoldingSettings {
  showRomaji: boolean;
  showFurigana: boolean;
  furiganaMode: FuriganaMode; // "all" | "beyond-n5" | "selective"
  locked: boolean;
}

export function shouldShowSegmentFurigana(
  segment: Pick<TokenSegment, "surface" | "reading" | "preserveFurigana">,
  settings: Pick<ScaffoldingSettings, "showFurigana" | "furiganaMode">,
  knownKanjiSet: ReadonlySet<string>,
): boolean;
// Rules:
// 1. If !settings.showFurigana or !segment.reading or segment.reading === core -> false
// 2. If segment.preserveFurigana -> true
// 3. If settings.furiganaMode === "all" -> true
// 4. If settings.furiganaMode === "selective" -> false
// 5. If settings.furiganaMode === "beyond-n5":
//    Extract CJK kanji characters in segment.surface;
//    return true iff at least one kanji is NOT in knownKanjiSet.
```

- Wire `AnnotatedText` to accept an optional `furiganaMode` override (defaulting to global preference mode in `Reference Bank` pages so [ADR-0005](../../docs/adr/0005-desktop-sidebar-shell-and-phased-unit-flow.md) stays intact) and apply `shouldShowSegmentFurigana` inside `UnitLearningView` (passing `scaffolding.furiganaMode` and the N5 kanji set) plus plain vocabulary cards inside `UnitLearningView` (evaluating `entry.word` + `entry.reading` with the same helper).
- Provide a clean manual override control in `UnitOutline` when a `Stage` defaults to `beyond-n5` so learners can toggle between the stage default (`beyond-n5` tapered), show all furigana, and hide all furigana (or clearly toggle "Show all furigana" vs "Stage default").

### 3. Multi-`Track` Routing, `Active Track` Preference & `Reference Bank` Generalization
- Extend `UserPreferences` in local storage with optional `activeTrack?: "jlpt-n5" | "jlpt-n4"` (default `"jlpt-n5"` for missing/existing snapshots so no destructive storage migration is required), plus `setActiveTrack` on `AppPreferencesProvider`. Keep `Active Track` strictly a UI guidance preference (preserving backward-compatible backup import/merge and Supabase sync without schema churn).
- Extract a shared track-filtered syllabus accordion/view reused by both the existing N5 route and the new parallel N4 route, displaying a compact `Track` switcher (`JLPT N5` | `JLPT N4`) that links cleanly between routes and updates `activeTrack` smoothly.
- Update Learning Home dashboard computation (`learn-dashboard`) to filter stages, units, progress bars, and `recommendNextUnit` by the learner's `activeTrack` (with graceful fallback to `jlpt-n5` if the selected track has no stages), plus a compact switcher link to jump to the other track.
- Update sidebar/breadcrumb/navigation helpers (`navigation`) so `curriculum` links to the `activeTrack` route (`/n5` or `/n4`), marks both `/n5` and `/n4` active, and generates accurate `Unit` breadcrumbs pointing back to the unit's parent track (`/${locale}/n5#stage-...` or `/${locale}/n4#stage-...`).
- Migrate `Reference Bank` index and detail pages (`vocab`, `kanji`, `bunpou`, `dokkai`, `choukai`) and `learn/[unit]` from static `*_N5` imports to `CONTENT_BUNDLE` lookup helpers (generalizing metadata titles to use `entry.jlptLevel` / `unit.level` rather than hardcoded `"N5"`). Add lightweight level filter pills (`All`, `N5`, `N4`) on index browsers.
- Keep flat URLs (`/vocab/<slug>`, `/kanji/<slug>`, `/bunpou/<slug>`, `/dokkai/<slug>`) intact; enforce global slug uniqueness across levels (assigning meaning disambiguators or `-n4` suffix only when an N4 slug collides with an existing N5 slug).

### 4. Conjugation Expansion (`potential` & `volitional`)
- Extend `ConjugationFormKey` with `"potential"` and `"volitional"` in the conjugation engine:
  - **Godan**: `u`-row shifts to `e`-row + `る` (`potential`, e.g., 書く → 書ける, 泳ぐ → 泳げる, 読む → 読める) and `o`-row + `う` (`volitional`, e.g., 書く → 書こう, 読む → 読もう, 買う → 買おう). Note `iku`/`ある` edge cases cleanly where applicable.
  - **Ichidan**: drop `る` + `られる` (`potential`, e.g., 食べる → 食べられる) and drop `る` + `よう` (`volitional`, e.g., 食べる → 食べよう).
  - **Irregular**: `する` → `できる` / `しよう` (supporting compound `〜する` verbs); `来る` (`くる`) → `こられる` (`来られる`) / `こよう` (`来よう`).
  - **Non-verbs** (`i-adjective`, `na-adjective`): omit `potential` and `volitional` rows (keep existing rows only).
- Ensure UI conjugation table labels include bilingual `id`/`en` labels for `potential` and `volitional`.

### 5. Badge Isolation & N4 `Stage` Milestones
- Fix `isUnitCompleted` in the streak/badge module so metadata matching checks `meta.level === "N5" && meta.order === unitNumber`, preventing N4 `order: 1..5` units from falsely awarding legacy `unit-n5-01..12` badges.
- Keep all 12 legacy `unit-n5-01..12` badges unchanged for existing earners.
- Add `Stage`-level badge evaluation helper and register the first N4 milestone rule: `stage-n4-s1` (unlocked when every `Unit` in `n4-s1` — `u01..u04` and `r01` — is completed). Keep badge evaluation parameterized against `stages` + `units` from `CONTENT_BUNDLE` so future `stage-n4-s2..s7` badges slot in cleanly.

### 6. Strict Day-One Validator Gates & Global Slug Uniqueness
- Extend content validation (`validator`) with:
  - `unmapped_n4_item`: error when any N4 `kanji`, `vocab`, `grammar`, `dokkai`, or `choukai` in `CONTENT_BUNDLE` is not mapped to any `Unit`.
  - `duplicate_slug`: error when two entries within the same `Reference Bank` domain (`kanji`, `vocab`, `grammar`, `dokkai`, or `units`) resolve to the same URL slug across levels.
  - Keep existing global checks active across N4 (`draft_translation`, `template_example_detected`, `missing_en_translation`, `missing_audio_url` / `missing_audio_file` for `choukai` and dialogues, `missing_provenance`, `duplicate_vocab_unit_assignment`).
- Update `Unit` audio checks so `choukai` and dialogue MP3s under `public/audio/choukai-n4/` and `public/audio/dialogues-n4/` are verified on disk.

### 7. Reproducible EDRDG Importer & KanjiVG Fetcher for N4 `Stage 1`
- Reuse the local EDRDG cache (`JMdict_e.gz` and `kanjidic2.xml.gz`) via a parameterized/N4 manifest importer emitting `imported` N4 kanji/vocab data for `n4-s1` (never bulk-dumping unauthored stages into `CONTENT_BUNDLE`), preserving `provenance` (`source`, `sourceId`, `license`, `importedAt`) and merging curated `id`/`en` glosses and original `Story Cast` examples through dedicated N4 overlay files per [ADR-0003](../../docs/adr/0003-curated-overlay-preserving-jmdict-provenance.md).
- Add a KanjiVG fetch script scoped to the N4 kanji manifest (with graceful fallback in `Kanji` UI and validator/stroke-order ref creation when an SVG is not yet cached/fetched offline — missing network must not break builds).
- Add an N4 audio generation script reusing the `edge-tts` multi-voice pipeline (`ja-JP-NanamiNeural` and `ja-JP-KeitaNeural`) configured at N4 cadence (`0%` to `-5%` rate, `250–400 ms` inter-speaker pauses) producing MP3s for `n4-s1` `choukai` and dialogues.
- Update attribution/license entries once N4 assets land to keep KanjiVG / KANJIDIC2 / JMdict counts accurate.

## Testing Decisions

Good tests verify **external behavior and content invariants** at the highest existing seam rather than peeking at internal helpers or JSX structure. Prefer existing Vitest + validation seams over introducing new harnesses:

1. **Content & bundle invariant seam (primary seam)**:
   - Extend the existing validator test suite to cover `unmapped_n4_item`, cross-level `duplicate_slug`, and `preserveFurigana` schema validation.
   - Add a `stage-n4-1` integration test suite mirroring the existing `stage-5` / `stage-6` test prior art: asserts `n4-s1` metadata (`defaultRomaji: false`, `defaultFuriganaMode: "beyond-n5"`, `tier: "free"`), 4 study units + 1 review unit (`order: 1..5`), `canDo`/`storyOpener`/`cultureNote`, `18–22` `Core Vocabulary` per study unit, 100% `reviewed` status, zero `"Ini adalah ..."` templates, complete `en` parity, linked `dokkai`/`choukai`/dialogues with MP3 files existing on disk, `Mini-Check` bounds (`8–10` study, `10–12` review, containing `starOrder` + audio items), and `Story Cast` continuity.
   - Run `validate:content` and `build:search-index` verifying zero blocking errors, zero draft/template warnings, and N4 items indexed with valid resolved hrefs.
2. **Scaffolding (`beyond-n5`) seam**:
   - Extend the existing `scaffolding` unit test suite to test `shouldShowSegmentFurigana` across: pure-N5-kanji token hidden under `beyond-n5`, mixed N5+N4 kanji token visible, pure-N4 kanji token visible, `preserveFurigana: true` on N5 *ateji* token (`今日`, `大人`, `一人`) visible under `beyond-n5`, kana-only token hidden, manual `showFurigana: true` (`all`) vs `false` (`selective`) overrides, and strict exam lock.
3. **Conjugation seam**:
   - Extend the existing `conjugation` test suite with `potential` and `volitional` expectations across godan (all row endings including `いく`/`かう`/`よむ`/`かく`/`およく`/`まつ`/`はなす`/`しぬ`/`あそぶ`), ichidan (`たべる`/`みる`), irregular (`する`, `べんきょうする`, `くる`), and verifying adjectives omit verb-only rows.
4. **Badge, Track & Navigation seam**:
   - Extend the existing `streak` test suite to prove completing an N4 `order: 1` unit does **not** unlock `unit-n5-01`, legacy N5 completions still unlock `unit-n5-01..12`, and completing all 5 `n4-s1` units unlocks `stage-n4-s1`.
   - Extend `learn-dashboard`, `navigation`, and `routes` tests to confirm `activeTrack` filtering, N4 `Unit` breadcrumbs linking back to `/n4#stage-1`, flat cross-level route resolution, and `Reference Bank` lookup from `CONTENT_BUNDLE`.
5. **Typecheck, build & E2E smoke seam**:
   - Run `typecheck`, `test`, `build`, and verify `/id/n4`, `/en/n4`, `/id/learn/<n4-s1-u01-slug>`, `/id/vocab/<n4-slug>`, and `/id/kanji/<n4-slug>` render cleanly with track switching and `beyond-n5` furigana toggle working without console errors or horizontal overflow.

## Out of Scope

- Authoring `n4-s2` through `n4-s7` study units, grammar, `dokkai`, `choukai`, or audio (only their blueprint belongs in this spec).
- Creating `exam-jlpt-n4-full` or `exam-jlpt-n4-mini` mock exams (scheduled for `n4-s7`).
- Bulk-importing unauthored N4 vocabulary/kanji into `CONTENT_BUNDLE` as `draft`.
- Implementing JLPT N3 content, N3 `pro` paywall enforcement in `entitlement`, or pricing/preview rules (per [ADR-0004](../../docs/adr/0004-free-n5-n4-pro-n3-tier-boundary.md)).
- Expanding JFT-Basic or SSW tracks (frozen per [ADR-0002](../../docs/adr/0002-jlpt-first-curriculum-sequence.md)).
- Adding new permanent `Story Cast` characters beyond the core five (one-off unnamed/minor roles like clinic staff or bank teller are allowed when needed).
- Generating MP3 audio for the remaining 311 existing N5 kana/vocab `missing_audio_url` warnings (existing backlog outside N4 Stage 1 scope).
- Changing Supabase database schemas or running destructive migrations on existing cloud learner progress records.

## Further Notes

- Related domain docs: [GLOSSARY.md](../../GLOSSARY.md), [ADR-0001](../../docs/adr/0001-track-stage-unit-hierarchy-and-id-migration.md), [ADR-0002](../../docs/adr/0002-jlpt-first-curriculum-sequence.md), [ADR-0003](../../docs/adr/0003-curated-overlay-preserving-jmdict-provenance.md), [ADR-0004](../../docs/adr/0004-free-n5-n4-pro-n3-tier-boundary.md), [ADR-0005](../../docs/adr/0005-desktop-sidebar-shell-and-phased-unit-flow.md), and [ADR-0006](../../docs/adr/0006-n4-vertical-slice-multitrack-and-beyond-n5.md).
- Recommended vertical-slice implementation order when breaking this spec into issues:
  1. Blueprint update (`docs/curriculum/README.md`, `authoring-guide.md`, `app.ts` metadata alignment)
  2. Core logic upgrades: `preserveFurigana` + `shouldShowSegmentFurigana`, `conjugation` (`potential`/`volitional`), `streak` (`level === "N5"` fix + `stage-n4-s1`), `validator` (`unmapped_n4_item` + `duplicate_slug`)
  3. Multi-`Track` routing & `Reference Bank` generalization (`activeTrack`, `/n4` route, track switcher, Learning Home filter, `CONTENT_BUNDLE` detail/index migration + level filters, `UnitOutline` `beyond-n5` toggle)
  4. EDRDG importer & KanjiVG fetch pipeline scoped to `n4-s1` + N4 `edge-tts` audio script
  5. Authoring `n4-s1-u01`–`u04` + `n4-s1-r01` with curated overlay, `dokkai`, `choukai`, dialogues, MP3 audio, and `Mini-Check`
  6. Full validation, search index rebuild, `stage-n4-1` tests, build, and E2E/visual smoke verification
- Note on offline environments: if KanjiVG SVG fetching is blocked by network access during execution, record the exact missing characters and rely on the graceful stroke-order fallback until fetched outside the sandbox.
