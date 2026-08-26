# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Lunim Scope — a one-day case-study prototype (Vite + React, no backend) that turns four guided questions about a media concept into a decision-ready project brief. All analysis runs client-side and deterministically. Product rationale lives in README.md; the case-study narrative is in CASE_STUDY.md, PROCESS_NOTES.md and UI_UX_AUDIT.md.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the built app locally
- `npm run verify:ux` — builds, then runs Playwright UX regression checks against a preview server (port 4174). This is the de facto test suite; there is no unit-test framework or linter.
- `npm run screenshots` — builds, then regenerates the five reviewed screenshots in `screenshots/` (preview port 4173)

Both Playwright scripts drive system Chrome headless via `playwright-core`, expecting it at `C:/Program Files/Google/Chrome/Application/chrome.exe`; override with the `CHROME_PATH` env var.

## Architecture

Two source files carry everything:

- **`src/App.jsx`** — the entire app as one component plus module-level helpers:
  - View state machine: `view` ∈ `home | form | loading | result`. No router.
  - Wizard flow is data-driven from the `STEPS` config array (idea → audience → evidence → constraint). Validation is word-count based (`minWords` per step); later steps stay locked until earlier ones pass.
  - `buildScope(form)` — the deterministic analysis engine. Maps answers (word counts, evidence regexes) to a scope object: stage (Explore/Validate/Shape), verdict, qualitative profile levels (Strong/Developing/Early), strengths, gaps, assumptions, and a 30-day plan. README's "Production path" plans to replace this with a serverless LLM call — keep it a pure `(form) => result` seam.
  - `briefText(result)` renders the plain-text brief shared by clipboard copy and download.
  - Persistence: draft answers in `sessionStorage` under `lunim-scope-draft` (saved on every keystroke); theme in `localStorage` under `lunim-scope-theme`.
- **`src/AssistantGuide.jsx`** — "Scope AI" side dialog (native `<dialog>`) available in every view. Replies come from `assistantReply()`: keyword matching over the per-step `GUIDE` table — no model call. It can inject an example into the current answer via the `onUseSuggestion` callback.

Theme handling has an anti-flash inline script in `index.html` reading the same localStorage key before React mounts; App then keeps `<html data-theme>` and the meta theme-color in sync.

Styling is a single `src/styles.css` using the token vocabulary of `design-system/lunim-scope/MASTER.md` (light/dark via `[data-theme]`). Per-page override specs belong in `design-system/pages/<page>.md` and take precedence over MASTER rules.

Deployment is static `dist/` to Netlify (`netlify.toml`, adds security headers) or Vercel (`vercel.json`). No environment variables.

## Constraints enforced by verify:ux

The verification script asserts product decisions — violating them fails the check:

- Exact copy: heading "Give your idea a clearer shape.", buttons "Scope my idea", "Save & continue", "Build my scope", "Refine answers", "Copy brief", "Download brief", download filename `lunim-scope-brief.txt`. If copy changes, update `scripts/verify-ux.mjs` in the same change.
- Readiness is qualitative only — no `/ 100` numeric scores anywhere in the UI.
- Draft must survive reload; "Explore with an example" must confirm before replacing an existing draft.
- No horizontal overflow at 375/768/1024/1440 px on home, form and result views; action buttons must remain inside the viewport.
- Invalid answers expose `aria-invalid` on the textarea and an `aria-live` error message.

## UI conventions

From the `design-system/lunim-scope/MASTER.md` pre-delivery checklist: SVG icons only (use the inline `Icon` component in App.jsx — never emoji icons), visible focus states, `prefers-reduced-motion` respected (AssistantGuide gates its dialog animations on it), 150–300 ms transitions, ≥ 4.5:1 contrast, responsive at 375/768/1024/1440 px.
