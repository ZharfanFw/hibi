Status: ready-for-agent

# Spec: JLPT N5 Full Simulation & Aligned Learning Content

## Problem Statement

Learners preparing for the official JLPT N5 exam currently only have access to a short mini mock exam (18 flat Vocabulary/Kanji questions, 18 flat Grammar/Reading questions, and 2 transcript-only Listening questions). It lacks the official timing, Mondai grouping, instructions and worked examples (`れい`), underlined target expressions, shared reading passages/memos/notices, star-ordering (`★`) sentence construction, information-retrieval tables/cards, and a full 4-Mondai Listening section. In addition, learners can accidentally rely on romaji, furigana, and cross-link word popovers during simulated exam mode, which undermines real test readiness. Finally, supporting N5 learning materials—especially `dokkai` (notices, memos, route/price info), key `grammar` patterns tested in N5, and `choukai` dialogues—are incomplete relative to the full exam blueprint.

## Solution

Add a new **original** `JLPT N5 Full Mock Exam` (`exam-jlpt-n5-full`) alongside the existing mini mock exam, matching the official JLPT N5 structure, Mondai breakdown, question counts, timing (25m / 50m / 30m), and weighted 180-point scoring estimate (Language Knowledge 120 + Listening 60). Extend the exam schema and runner UI to natively render Mondai headers/examples, underlined targets, shared passages/notices/memos, information-retrieval route/price cards, interactive 4-slot `★` ordering, and a Web Speech TTS + SVG/HTML visual-card Listening experience. Strictly lock **romaji**, non-question **furigana**, and **cross-link popovers** off during `exam` mode, re-enabling them in post-submit review. Enrich `grammar-n5`, `dokkai-n5`, and `choukai-n5` with original content linked back from exam questions via `refIds`.

## User Stories

1. As a JLPT N5 learner, I want to choose between the existing quick Mini Mock Exam and the new Full JLPT N5 Mock Exam, so that I can practice either in a short session or under full official exam conditions.
2. As a JLPT N5 learner, I want the Full Mock Exam Vocabulary section (`もじ・ごい`) to enforce a 25-minute timer and contain 35 original questions across 4 official Mondai, so that I build real pacing for reading kanji, writing kanji/katakana, contextual vocabulary, and sentence paraphrasing.
3. As a JLPT N5 learner, I want the Full Mock Exam Grammar & Reading section (`ぶんぽう・どっかい`) to enforce a 50-minute timer and contain 32 original questions across 6 official Mondai, so that I practice single-sentence grammar, `★` sentence ordering, cloze passages, short readings/memos/notices, mid-length reading, and information retrieval.
4. As a JLPT N5 learner, I want the Full Mock Exam Listening section (`ちょうかい`) to enforce a 30-minute timer and contain 24 original questions across 4 official Mondai (including 3-option verbal expression and quick-response questions), so that I experience the complete JLPT N5 listening structure.
5. As a learner starting any Mondai, I want to see the Mondai title, official-style instructions, and a worked example (`れい`), so that I understand the task format immediately without guessing.
6. As a learner answering `もんだい1`, `もんだい2`, and `もんだい4` Vocabulary questions, I want the target word or phrase to be visually underlined inside the sentence, so that I know exactly which expression is being tested.
7. As a learner answering `もんだい2` Grammar (`★` sentence ordering) questions, I want to tap/click the 4 phrase chips into interactive slots (highlighting the `★` slot) while still being able to pick option 1–4 directly, so that rearranging Japanese sentences feels intuitive on both mobile and desktop.
8. As a learner answering `もんだい3` Grammar cloze, `もんだい4` short readings/notices/memos, and `もんだい5` mid-length readings, I want to see the shared passage, notice board, or memo clearly displayed alongside all questions belonging to it, so that I do not have to scroll away or lose context.
9. As a learner answering `もんだい6` Reading (information retrieval), I want to inspect a structured visual card/table comparing routes, travel times, and fares, so that I can answer real-world lookup questions accurately.
10. As a learner taking Listening in the absence of studio recordings, I want a Japanese Web Speech TTS playback control and simple SVG/HTML situation cards for visual questions, so that I can practice listening immediately without waiting for recorded audio assets.
11. As a learner taking Listening in **practice** mode, I want the option to reveal the dialogue transcript after or during listening, so that I can diagnose missed words.
12. As a learner taking any exam in **real exam (`exam`)** mode, I want romaji to be strictly locked OFF with the toggle disabled/hidden, so that the simulation reflects real JLPT conditions.
13. As a learner taking any exam in **real exam (`exam`)** mode, I want cross-link word popovers and non-official furigana (such as readings inside Vocabulary kanji-reading questions) to be locked OFF, while official-style inline furigana printed in Grammar & Reading passages stays visible, so that I neither cheat on kanji readings nor lose authentic N5 reading scaffolding.
14. As a learner who has submitted an exam, I want romaji, furigana, and cross-link word popovers to become active again on the review screen, so that I can study every mistake efficiently.
15. As a learner finishing the Full Mock Exam, I want my local estimated score displayed on the 180-point JLPT scale weighted as Language Knowledge (120) + Listening (60) with pass thresholds (≥80 total, ≥19 per scoring group) and an explicit estimate disclaimer, so that I can gauge readiness realistically.
16. As a learner reviewing my exam results, I want an accuracy breakdown per Mondai (e.g., `もんだい1 読み`, `もんだい2 ★`), so that I know which specific question format needs more practice.
17. As a learner studying the core curriculum, I want new original `grammar-n5` entries for high-frequency N5 patterns tested in the exam (such as `〜ながら`, `〜前に/後で`, `〜に行く`, `〜たことがあります`, `〜くなります`, comparison `より / のほうが`, and `〜ましょう/ませんか`), so that exam explanations link directly to dedicated lessons.
18. As a learner practicing reading comprehension, I want new original `dokkai-n5` passages formatted as campus notices, workplace memos, short essays, and route/price lookup guides, so that I build familiarity with everyday Japanese documents.
19. As a learner practicing listening comprehension, I want additional original `choukai-n5` dialogues covering directions, schedules, shopping/ordering, and daily requests, so that the listening library grows beyond the initial two slots.
20. As a learner using keyboard navigation or a mobile phone, I want all interactive exam controls (Mondai chips, `★` ordering slots, options, TTS play button, section navigation) to maintain ≥44px touch targets and clear `:focus-visible` states, so that the simulation is comfortable and accessible.

## Implementation Decisions

### 1. Exam Content Schema Extensions (backward-compatible)
Extend the existing Zod content schema with optional fields so existing exam packages (`exam-jlpt-n5-mini`, JFT-Basic, SSW) remain valid without modification:

```ts
// Mondai grouping attached optionally to an ExamSection
export const examMondaiSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  title: bilingualTextSchema,
  instruction: bilingualTextSchema,
  example: z.object({
    prompt: bilingualTextSchema,
    segments: z.array(tokenSegmentSchema).optional(),
    options: z.array(quizOptionSchema),
    answerOptionId: z.string().min(1),
    arrangement: z.array(z.string()).optional(),
  }).optional(),
  questionIds: z.array(z.string().min(1)).min(1),
});

// Shared passage / notice / memo / info card rendered for one or more questions
export const examStimulusSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["passage", "notice", "memo", "table", "route-cards", "situation-svg"]),
  title: bilingualTextSchema.optional(),
  context: bilingualTextSchema.optional(),
  segments: z.array(tokenSegmentSchema).optional(),
  rows: z.array(z.array(bilingualTextSchema)).optional(),
  cards: z.array(z.object({
    id: z.string(),
    label: bilingualTextSchema,
    meta: z.array(bilingualTextSchema),
  })).optional(),
  sceneId: z.string().optional(), // maps to lightweight local SVG/HTML visual card
});

// Optional fields added to QuizQuestion
// - underlineText?: string        // target substring to underline in もんだい1/2/4
// - stimulusId?: string           // links to ExamSection.stimuli
// - mondaiId?: string             // links to ExamSection.mondai
// - starOrder?: {                 // for もんだい2 sentence ordering
//     prefix?: string;
//     suffix?: string;
//     starSlotIndex: number;      // 0..3
//     correctOrderOptionIds: string[];
//   }
// - preserveFurigana?: boolean    // true for official-style printed ruby in Grammar/Reading
// - ttsScript?: { text: string; rate?: number } // Japanese script for Web Speech TTS fallback
```

Add optional `scaleMax?: number` and `scoringGroup?: "language-knowledge" | "listening"` on `ExamSection` so the scoring engine can apply the official JLPT N5 weighting (Vocab + Grammar/Reading = 120, Listening = 60, total = 180) without breaking existing equal-weight packages.

### 2. Exam Engine & Scoring Seams
- Keep `prepareExamSections`, `createExamSession`, `startExamSession`, `restoreExamSessionState`, and `scoreExamSession` as the single authoritative state & scoring seam.
- For `mode === "exam"`, allow listening questions that provide either `audio.url` **or** `ttsScript.text` to remain playable so the Full Mock Exam includes its Listening section immediately while still supporting real audio URLs when added later.
- Update `scoreExamSession` to:
  - Honor explicit `section.scoringGroup` / `section.scaleMax` when present (Language Knowledge 120 + Listening 60 = 180; minimum 19 per scoring group; passing total 80).
  - Return `mondaiResults` (per-Mondai `rawCorrect`, `rawTotal`, `accuracyPct`, `title`) alongside `sectionResults`.
- Keep all exam state transitions pure and deterministic (no DOM/storage reads inside the engine).

### 3. Exam Runner & Strict `exam` Mode Lock
- Enforce a single derived display policy in the exam runner:
  - `isStrictExamActive = session.mode === "exam" && session.stage !== "submitted"`.
  - When `isStrictExamActive` is true:
    - **Romaji is locked OFF** regardless of global `AppPreferences` (toggle disabled/hidden with a concise lock indicator).
    - **Cross-link word popovers are disabled** (segments render as plain text/ruby, not interactive lookup buttons).
    - **Non-official furigana is hidden** unless the question explicitly sets `preserveFurigana: true` (Grammar & Reading printed ruby).
  - When `session.mode === "practice"` or `session.stage === "submitted"`, user preferences for romaji, furigana, and cross-link popovers work normally.
- Render structured Mondai headers (instruction + `れい` example card) above each Mondai's questions, underlined target text (`underlineText`), shared `stimulus` panels (passages, notices, memos, route/price cards), and lightweight reusable SVG/HTML situation visuals for Listening visual prompts.
- Render an interactive 4-slot `★` sentence-ordering widget for questions with `starOrder`, keeping direct option 1–4 selection synchronized with the `★` slot.
- Provide a minimal Web Speech API (`speechSynthesis`, `ja-JP`) player component for Listening items lacking `audio.url`, with graceful fallback message when TTS is unavailable in the browser.
- Render a **Per-Mondai Breakdown** section on the submitted results screen alongside the existing section scores and estimate disclaimer.

### 4. Full JLPT N5 Original Exam Data Package
Create a new package `exam-jlpt-n5-full` (`sourceType: "original"`, `tier: "free"`) registered alongside `exam-jlpt-n5-mini`:
- **Section 1 — Vocabulary (`もじ・ごい`)**: 1500s (25 min), 35 questions across 4 Mondai (12 + 8 + 10 + 5), `scoringGroup: "language-knowledge"`.
- **Section 2 — Grammar & Reading (`ぶんぽう・どっかい`)**: 3000s (50 min), 32 questions across 6 Mondai (16 + 5 + 5 + 3 + 2 + 1), `scoringGroup: "language-knowledge"`.
- **Section 3 — Listening (`ちょうかい`)**: 1800s (30 min), 24 questions across 4 Mondai (7 + 6 + 5 + 6), `scoringGroup: "listening"`.
- Split data cleanly across modular files (e.g., vocab, grammar+reading, listening) so each file stays readable and easy to review.
- Link questions back to existing and newly added `kanji`, `vocab`, `grammar`, and `dokkai` items via `refIds`.

### 5. Aligned Learning Content Updates
- Expand **`grammar-n5`** with missing high-frequency N5 patterns exercised in the Full Mock Exam (e.g., `〜ながら`, `〜前に / 〜後で`, `〜に行く`, `〜たことがあります`, `〜くなります`, `AよりBのほうが`, `〜てもいいですか`, `〜ませんか`), including bilingual explanations and segmented examples.
- Expand **`dokkai-n5`** with original everyday-document passages matching N5 exam genres: campus/class notice, workplace memo, short narrative essay, and a route/fare lookup scenario.
- Expand **`choukai-n5`** with additional original N5 listening dialogues covering directions/locations, schedules/dates, shopping/ordering, and daily requests, each equipped with `ttsScript` and structured transcript.
- Leave the imported Kanji (80) and Vocab (634) datasets untouched.

## Testing Decisions

- **Good tests focus on external behavior**, not internal JSX structure or implementation details:
  - Schema validation rejects malformed Mondai/stimulus/starOrder payloads and accepts both legacy packages and the new Full JLPT N5 package.
  - Exam engine state transitions and scoring compute exact weighted totals (120 + 60 = 180), pass/fail per scoring group (≥19) and overall (≥80), and accurate per-Mondai breakdowns.
  - Exam preparation in `exam` mode preserves Listening items with `ttsScript` (or `audio.url`) and excludes items with neither.
  - Data integrity checks verify that `exam-jlpt-n5-full` has exact official question counts (35 / 32 / 24), timers (1500 / 3000 / 1800), valid `answerOptionId` references, and valid `mondaiId` / `stimulusId` references.
  - Manual/visual verification on desktop and mobile viewports checks: romaji/popover lock in `exam` mode vs unlocked in `practice`/review, `★` chip ordering interaction, route/price info card layout, Listening TTS/visual cards, and 4-state UI handling (loading/empty/error/data where async applies, such as TTS unavailable).
- **Existing test seams to extend**:
  - Exam engine unit tests (Vitest)
  - Content schema & bundle integrity checks (if present in the repo test suite)

## Out of Scope

- Copying or reproducing copyrighted questions, passages, or illustrations verbatim from the official JLPT sample PDFs.
- Studio-recorded voice-actor audio files (Web Speech TTS serves as the immediate playable fallback while preserving `audio.url` compatibility).
- Modifying the imported 80 Kanji or 634 Vocab datasets.
- Adding N4/N3 full mock exams in this iteration.
- Changing backend/Supabase sync schema for exam attempts (existing `ExamAttemptSummary` storage continues to work cleanly).

## Further Notes

- All score outputs must retain the existing bilingual disclaimer clarifying that scores are local weighted estimates for self-practice, not official JLPT scores.
- Once this spec is approved, implementation can proceed in cohesive vertical slices:
  1. Schema + Exam Engine (weighted scoring, per-Mondai results, TTS playability) + unit tests.
  2. Exam Runner UI (strict `exam` mode lock, Mondai headers, underline, stimulus cards, `★` widget, TTS player, per-Mondai results breakdown).
  3. Aligned N5 content updates (`grammar-n5`, `dokkai-n5`, `choukai-n5`).
  4. `exam-jlpt-n5-full` data package (Vocab 35, Grammar+Reading 32, Listening 24) + validation tests.
