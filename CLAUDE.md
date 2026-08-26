# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Lunim Scope — a one-day case-study prototype (Vite + React, no backend) that turns four guided questions about a media concept into a decision-ready project brief. All analysis runs client-side and deterministically. Product rationale lives in README.md; the case-study narrative is in CASE_STUDY.md, PROCESS_NOTES.md and UI_UX_AUDIT.md.

## Commands

- `npm run dev` — Vite dev server
- `npm test` — Vitest unit tests for the pure analysis core (`src/engine.test.js`)
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the built app locally
- `npm run verify:ux` — builds, then runs Playwright UX regression checks against a preview server (port 4174)
- `npm run screenshots` — builds, then regenerates the five reviewed screenshots in `screenshots/` (preview port 4173)

CI (`.github/workflows/ci.yml`) runs npm ci → install chromium → unit tests → build → verify:ux on every push/PR. The Playwright scripts prefer system Chrome (`CHROME_PATH`, or the default Windows path when it exists) and otherwise fall back to Playwright's own chromium (`npx playwright-core install chromium`).

## Architecture

**`src/engine.js`** is the pure domain core — no React, no DOM, no storage: `STEPS` wizard config, `SAMPLE`, word-count validation (`isStepValid`, `validationMessage`) and the deterministic `buildScope(form)` analysis plus `briefText(result)`. It maps answers (word counts, evidence regexes) to a scope object: stage (Explore/Validate/Shape), verdict, qualitative profile levels (Strong/Developing/Early), strengths, gaps, assumptions, and a 30-day plan. README's "Production path" plans to replace it with a serverless LLM call — keep it a pure `(form) => result` seam and cover behaviour changes with `src/engine.test.js`.

UI modules on top of it:

- **`src/App.jsx`** — views, wizard and routing:
  - View state machine: `view` ∈ `home | form | loading | result`, mirrored to hash routes `#/`, `#/step/1-4`, `#/result` (`resolveRoute` + pushState/popstate; `loading` is never pushed). Deep-linking `#/result` rebuilds the brief from a complete saved draft; an incomplete draft lands on its first unfinished step.
  - Persistence: draft answers in `sessionStorage` under `lunim-scope-draft` (saved on every keystroke); theme in `localStorage` under `lunim-scope-theme`.
  - Destructive-ish actions use an in-app promise-based `<dialog>` (`ConfirmDialog`) instead of `window.confirm`; user-visible events go through `track()` from `src/telemetry.js` (console-only until an endpoint exists).
- **`src/AssistantGuide.jsx`** — "Scope AI" side dialog (native `<dialog>`) available in every view. Replies come from `assistantReply()`: keyword matching over the per-step `GUIDE` table — no model call. It can inject an example into the current answer via the `onUseSuggestion` callback.
- **`src/ErrorBoundary.jsx`** — class boundary around `App` in `main.jsx`; recovery reloads the app (the session draft survives).

Theme handling has an anti-flash inline script in `index.html` reading the same localStorage key before React mounts; App then keeps `<html data-theme>` and the meta theme-color in sync. Fonts load via `<link>` in `index.html` (not CSS `@import`) because both hosts' CSPs require it that way — the CSP allows `'unsafe-inline'` scripts specifically for the anti-flash bootstrap.

Styling is a single `src/styles.css` built on design tokens (`:root` custom properties for color, type, spacing, motion; light/dark via `[data-theme]`). Focus rings use `--color-focus`, which is overridden per theme (dark needs a light blue).

Deployment is static `dist/` to Netlify (`netlify.toml`) or Vercel (`vercel.json`); both define the same security headers (CSP, nosniff, Referrer-Policy, Permissions-Policy, HSTS) — keep them in parity when editing. No environment variables.

## Constraints enforced by verify:ux

The verification script asserts product decisions — violating them fails the check:

- Exact copy: heading "Give your idea a clearer shape.", buttons "Scope my idea", "Save & continue", "Build my scope", "Refine answers", "Copy brief", "Download brief", download filename `lunim-scope-brief.txt`. If copy changes, update `scripts/verify-ux.mjs` in the same change.
- Readiness is qualitative only — no `/ 100` numeric scores anywhere in the UI.
- Draft must survive reload (the wizard restores directly into the routed step); "Explore with an example" must confirm before replacing an existing draft; browser back must walk out of the result into the last wizard step.
- No horizontal overflow at 375/768/1024/1440 px on home, form and result views; action buttons must remain inside the viewport.
- Invalid answers expose `aria-invalid` on the textarea and an `aria-live` error message.

## UI conventions

SVG icons only (use the inline `Icon` component in App.jsx — never emoji icons), visible focus states, `prefers-reduced-motion` respected (AssistantGuide gates its dialog animations on it), 150–300 ms transitions, ≥ 4.5:1 contrast, responsive at 375/768/1024/1440 px.
