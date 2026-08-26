# AGENTS.md

Vite + React SPA, no backend. Four guided questions → deterministic local brief. Static `dist/` deploy.

## Commands

- `npm run dev` — Vite dev server
- `npm test` — `vitest run` on `src/engine.test.js` (pure core only)
- `npm run build` → `npm run preview` — production build + local serve
- `npm run verify:ux` — builds then runs Playwright regression (`scripts/verify-ux.mjs`, preview port 4174)
- `npm run screenshots` — builds then regenerates `screenshots/` (`scripts/capture-screenshots.mjs`, preview port 4173)

Single test: `npx vitest run -t "<test name>"` or `npx vitest run src/engine.test.js -t "wordCount"`

CI (`.github/workflows/ci.yml`): `npm ci` → `npx playwright-core install --with-deps chromium` → `npm test` → `npm run build` → `npm run verify:ux`. Node 20 on CI, no lint/typecheck/formatter in this repo.

## Structure

- `src/engine.js` — pure domain seam: `STEPS`, `SAMPLE`, `wordCount`/`isStepValid`/`validationMessage`, `buildScope(form)` → scope (stage Explore/Validate/Shape, profile Strong/Developing/Early, verdict/strengths/gaps/assumptions/30-day plan), `briefText(result)`. No React/DOM/storage. Keep `(form) => result` pure for planned serverless replacement.
- `src/App.jsx` — view machine `home|form|loading|result` ↔ hash `#/` `#/step/1-4` `#/result` (`resolveRoute` + pushState/popstate; `loading` never pushed). Draft in `sessionStorage:lunim-scope-draft` (per keystroke), theme in `localStorage:lunim-scope-theme`. Destructive actions via `ConfirmDialog` (`<dialog>`, promise-based), events via `src/telemetry.js:track()` (console-only, `ENDPOINT=null`).
- `src/AssistantGuide.jsx` — local rule-based guide (`assistantReply()` keyword match over `GUIDE` table, no model call). Inserts example via `onUseSuggestion`.
- `src/styles.css` — single stylesheet, design tokens in `:root` (`--color-*`), light/dark via `[data-theme]`, focus `--color-focus`.
- `scripts/verify-ux.mjs` + `capture-screenshots.mjs` — Playwright via `playwright-core`, prefer system Chrome (`CHROME_PATH` or `C:/Program Files/Google/Chrome/Application/chrome.exe`) else installed chromium.

No `vite.config.*` or `opencode.json` — Vite uses defaults; preview ports are hardcoded in scripts (4174 verify, 4173 screenshots, `strictPort:true`).

## Gotchas

- `verify:ux` and `screenshots` each run `npm run build` internally — don't run `vite preview` separately.
- Theme anti-flash inline script in `index.html:25-35` reads `lunim-scope-theme` before React; `App.jsx` then syncs `<html data-theme>` + `meta[name="theme-color"]`. Fonts via `<link>` in `index.html`, not CSS `@import` — required by CSP.
- CSP in `netlify.toml` and `vercel.json` must stay in parity (`'unsafe-inline'` allowed only for anti-flash bootstrap). No env vars.
- `deep-link #/result` rebuilds brief only if all 4 steps valid; otherwise redirects to first incomplete step.
- Browser back from `#/result` must land on `#/step/4`; forward rebuilds result. `verify:ux` asserts this.

## Constraints Asserted by `verify:ux` — Change Copy ⇒ Update Script

- Exact strings: heading `Give your idea a clearer shape.`, buttons `Scope my idea` / `Save & continue` / `Build my scope` / `Refine answers` / `Copy brief` / `Download brief`, filename `lunim-scope-brief.txt`.
- No numeric `"/ 100"` scores — readiness is qualitative only (Strong/Developing/Early).
- Draft survives reload on routed step; `Explore with an example` shows confirm `Use the example project?` + `Keep my draft` before replacing.
- `aria-invalid` on textarea + `aria-live` error for invalid answers.
- No horizontal overflow at 375/768/1024/1440 on home/form/result; action buttons stay in viewport.

## Conventions

- SVG icons only via `App.jsx:Icon` — never emoji. Respect `prefers-reduced-motion` (AssistantGuide gates animations), visible focus rings, 150–300ms transitions.
- Detailed product/architecture rationale: `CLAUDE.md` (agent architecture), `README.md` (production path), `CASE_STUDY.md`/`PROCESS_NOTES.md`/`UI_UX_AUDIT.md` (narrative).
