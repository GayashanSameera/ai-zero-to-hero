# Three learning tracks: General, NVIDIA, Claude (CCAR-F)

## Why
The site mixes general lessons, NVIDIA exam guides and Claude exam guides in one menu and one home page. The owner wants them kept apart so each section is its own zero-to-hero path, and so new lessons can be added under the right section. The Claude path is the next focus.

## Goals
- Three tracks, each with its own page: intro, progress, "before you start" prerequisites, lessons in order, exam practice link.
- Home becomes a chooser with three track cards (with progress).
- Sidebar shows only the current track's lessons plus a track switcher.
- Adding a lesson to a track = create the file with a `section` tag; it appears automatically.

## Non-goals
- No lesson text changes. No translation work (the 26 untranslated Claude topics are separate work).
- Exam Practice page and its routes stay as they are (track pages link into it).
- Glossary stays site-wide.

## Anti-goals
- Losing anyone's progress or breaking existing links (`#/p/<id>`, `#/p/<id>/<topic>`, `#/exam/...`).
- Breaking `check-content.mjs` (cert-ids compares id, number, topic ids, examRefs only; a new `section` field is allowed).

## Approaches considered
- **A. Group the menus only:** three headings in the sidebar and home page. Small, but still one mixed page, no per-track progress or path.
- **B. Three separate tracks (chosen by the owner):** chooser home, a page per track, track-scoped sidebar and next/prev.

## Design
**Data**
- Each `src/content/phase*.js` gets one line: `section: 'nvidia'` or `section: 'claude'`. Course lessons are `section: 'general'` (set in `src/content/index.js`).
- New file `src/content/tracks.js` defines each track: `id`, `title`, `blurb`, `exam` (one line of format facts), `prereqs` (General lesson ids), `order` (phase ids in study order; phases of that section not listed are appended by number), `parts` (optional groupings), `practice` (link + label).
- `index.js` assigns each cert phase a per-track label: `NVIDIA 1…`, `Claude 1…` (short `N1`, `C1`). Course lessons keep `Lesson NN`.

**Track contents (my calls)**
- General: lessons 00–31 in Parts A–G (existing `PARTS`).
- NVIDIA order: cert-practical (map + NCA-GENL exam guide) → the 9 NCA-GENL domain guides in domain order (01 ML deep dive … 09 trustworthy) → agentic-ai (NCP-AAI), ai-infrastructure (NCA-AIIO), multimodal (NCA-GENM), accelerated-data-science (NCA-ADS). Parts: "Start", "NCA-GENL domains", "Other NVIDIA certifications". Prereqs: lessons 11, 15, 19, 20, 21, 23, 27.
- Claude order: claude-agents-tools, claude-code-reliability. Prereqs: lessons 20 (how LLMs work), 22 (prompt engineering), 23 (embeddings/RAG), 24 (agents). Exam line: 60 items, 120 min, pass 720/1,000, 4 of 6 scenarios, guide v1.1. Practice: CCAR-F questions and mock exam.

**Routes and UI**
- New route `#/track/<id>`: intro, track progress bar, prerequisites list with ticks (done = all topics learned), parts with existing `PhaseCard`s, practice link.
- Home: hero + three track cards (title, blurb, count, progress, Open) + the existing "secret to learning" box. Old mixed sections and `EXAM_PATH`/`CERT_PATH` lists go away (their one-line descriptions move into `tracks.js` as card captions).
- Sidebar: Home / Glossary / Exam Practice, a 3-way track switcher, then the current track's lessons. Current track = the track page, or the section of the phase being viewed; on Home, Glossary and Exam it shows only the switcher.
- Breadcrumbs: Home / Track / Lesson. Topic pager "Next lesson" stays within the track order.

## Claude track: current as of December 2026 (approved addition)
- New phase file `src/content/phase25-claude-platform-today.js` (`section: 'claude'`), first in the Claude order, so the track is C1 platform today → C2 agents/tools/MCP → C3 Claude Code/prompts/reliability. Topics: the current models (Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2), the five ways to build (Messages API, Tool Runner, Agent SDK, Claude Code, Managed Agents), MCP, what changed in the API (adaptive thinking + effort, forced tool_choice removed on 5.5/Fable 5.1+, structured outputs via `output_config.format` and `strict` tools, prefill removed, Skills/Files GA), recent Claude Code changes, and an "exam answer vs. today" table. English with a Sinhala `si` box per topic, quiz included.
- "Exam vs. today" notes in existing topics where the current API differs: phase 23 tool_choice topic (Task 2.3), phase 24 forced-tool code samples, and the phase 24 key point about `tool_choice "any"`. The exam answer is kept; the note explains current behaviour.
- `check-content.mjs`: skip the cert-ids comparison for phase files that do not exist at the baseline commit.
- Facts come from the Claude API reference (models table cached 2026-11-03) and the Claude Code changelog (2.1.335–2.1.345, December 2026). No invented parameters.

## Verification
`npm run build`, `node scripts/check-content.mjs --rules cert-ids,quiz-json` (no new problems), and a browser check of Home, each track page, a lesson in each track, and old links.

## Left to the builder
Exact styling (reuse existing `phase-card`, `stat`, `progress-bar` classes), wording of track blurbs.
