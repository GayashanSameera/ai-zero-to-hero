# Three Tracks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the site into three tracks (General, NVIDIA, Claude) with a chooser home, track pages and a track-scoped sidebar, and bring the Claude track up to date (new C1 lesson + "exam vs. today" notes).

**Architecture:** Each phase gets a `section`. `src/content/tracks.js` holds track metadata and order; `index.js` assigns per-track labels. `App.jsx` adds `#/track/<id>`, rewrites Home and Sidebar, and keeps the pager inside the track.

**Tech Stack:** React 18 + Vite 5, plain JS content modules, Markdown lessons.

**Spec:** `docs/superpowers/specs/2026-12-11-three-tracks-design.md`

## Global Constraints
- No unit tests (owner preference). Verify with `npm run build`, `node scripts/check-content.mjs`, and a browser check.
- Never change existing phase ids, topic ids/order, examRefs or numbers.
- Sinhala only in `si` fields of cert phases.
- Existing routes keep working: `#/`, `#/p/<id>`, `#/p/<id>/<topic>`, `#/exam/...`, `#/glossary`.

## Review Focus
- Old link to a phase from a different track (e.g. `#/p/claude-agents-tools`) must open and the sidebar must switch to that track.
- A phase file with no `section` must still appear somewhere (fallback: `nvidia` for cert phases is wrong for future Claude files, so warn in the checker: every cert phase must declare `section`).
- Home progress percentages per track must count only that track's topics.
- Pager "next lesson" at the end of a track must not jump into another track.
- New phase file must not crash `check-content.mjs` cert-ids (not present at baseline).

---

### Task 1: Section data and labels

**Files:**
- Modify: every `src/content/phase*.js` (add `section: 'nvidia'` or `'claude'` after `number:`)
- Create: `src/content/tracks.js`
- Modify: `src/content/index.js`, `scripts/check-content.mjs`

**Interfaces:**
- Produces: `tracks` array `{ id, title, short, blurb, exam, prereqs: string[], parts: [{ title, intro?, ids: string[] }], practice: { href, label } | null }`; `findTrack(id)`; `phasesOf(trackId)` → ordered phases; each phase has `section`, `label`, `short` (`'07'`, `'N3'`, `'C1'`).
- Order NVIDIA: cert-practical | ml-deep-dive, architecture, inference, prompting-agents, rag-deep-dive, training, evaluation, nvidia, trustworthy | agentic-ai, ai-infrastructure, multimodal, accelerated-data-science. Claude: claude-platform-today, claude-agents-tools, claude-code-reliability. Unlisted phases of a section are appended by number.
- Prereqs: NVIDIA `11,15,19,20,21,23,27`; Claude `20,22,23,24` (as lesson ids resolved by number).

- [ ] Step 1: add `section` lines; write `tracks.js`; label phases in `index.js` (`NVIDIA n` / `Claude n`).
- [ ] Step 2: checker: skip cert-ids when the file is absent at baseline; add `cert-section` rule (section must be `nvidia` or `claude`).
- [ ] Step 3: run `node scripts/check-content.mjs --rules cert-ids,cert-section,quiz-json` → `OK: no problems`; `npm run build` passes.

### Task 2: Track page, Home chooser, Sidebar, pager

**Files:** Modify `src/App.jsx`, `src/styles.css` (only if a new class is needed).

- [ ] Step 1: route `track` → `<TrackPage track>`: hero (title, blurb, exam line, track progress), "Before you start" prereq cards with done state, parts with `PhaseCard`, practice link.
- [ ] Step 2: Home: hero + 3 track cards (count, progress, Open) + learning tips. Remove old mixed sections, `EXAM_PATH`, `CERT_PATH`.
- [ ] Step 3: Sidebar: track switcher; lessons of the current track (from route `track/<id>` or the viewed phase's section).
- [ ] Step 4: breadcrumbs include the track; TopicPage `nextPhase` comes from the same track.
- [ ] Step 5: `npm run build`; browser: Home, each track page, a lesson in each track, an old `#/p/...` link, a topic's last-page "Next".

### Task 3: Claude C1 lesson and "exam vs. today" notes

**Files:** Create `src/content/phase25-claude-platform-today.js`; modify `phase23-claude-agents-tools.js` (topic `tool-choice-auto-any-forced`), `phase24-claude-code-reliability.js` (forced-tool samples, `six-rules-mini-exam` key point).

- [ ] Step 1: write C1 (`id: 'claude-platform-today'`, `number: 25`, `section: 'claude'`): topics models-today, ways-to-build, api-changes-2026, claude-code-recent, exam-vs-today; each with title, plain, body, analogy, example, keyPoints, terms, si; 5-question quiz.
- [ ] Step 2: add "Today:" notes to the listed topics without changing ids/examRefs.
- [ ] Step 3: `node scripts/check-content.mjs --only claude-platform-today` → OK; build; browser check of C1.
- [ ] Step 4: commit.
