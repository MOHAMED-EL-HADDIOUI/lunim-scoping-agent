<div align="center">
<img width="72" alt="Lunim Scope logo" src="https://github.com/user-attachments/assets/6c6f2de3-2e53-4996-89fd-404e42dd5fdf" />


# Lunim Scope

**From creative spark to structured brief — in about three minutes.**

A one-day AI + UX case-study prototype for [Lunim Studio](https://lunim.io/). Four thoughtful questions. One decision-ready project brief.

[![Live demo](https://img.shields.io/badge/live_demo-lunim--scoping--agent.vercel.app-171816?style=flat-square\&labelColor=171816)](https://lunim-scoping-agent.vercel.app)
[![React](https://img.shields.io/badge/interface-React-149eca?style=flat-square)](https://react.dev)
[![Vite](https://img.shields.io/badge/build-Vite-a855f7?style=flat-square)](https://vite.dev)
[![UX verified](https://img.shields.io/badge/QA-Playwright_ux_checks-dafa55?style=flat-square\&labelColor=171816)](#quality-checks)

<br/>

<img
width="820"
alt="Lunim Scope landing page — a warm editorial hero with the prompt to scope an idea"
src="https://github.com/user-attachments/assets/17fbc05b-de6a-4e44-9a9c-274104beccc9"
/>

<br/><br/>

[`Case study`](./CASE_STUDY.md) · [`Process notes`](./PROCESS_NOTES.md) · [`UI/UX audit`](./UI_UX_AUDIT.md) · [`Source`](https://github.com/MOHAMED-EL-HADDIOUI/lunim-scoping-agent)

</div>

---

## Why this exists

Creative IP originators often arrive with a compelling concept — and no structure for deciding what to do next. Open-ended chat makes it worse: more words, less clarity.

**Lunim Scope is the counter-proposal.** Instead of another chatbot, it asks four high-signal questions, thinks out loud with visible reasoning, and hands back a shared object you can question, refine and act on:

| You receive                     | What it looks like                                                                |
| ------------------------------- | --------------------------------------------------------------------------------- |
| **Project framing**             | A stage verdict (Explore / Validate / Shape) and a one-line direction             |
| **Audience & value hypothesis** | Who it serves and the proposition worth testing                                   |
| **Readiness profile**           | Qualitative signal levels — Strong, Developing or Early — each with its rationale |
| **Assumptions & risks**         | The three beliefs your idea depends on, kept deliberately visible                 |
| **30-day action plan**          | Four phases that end in something you can observe, share or decide                |

Everything runs **locally and deterministically** — reviewers can test the complete flow without an API key.

## How it works

```text
 The spark          The people         The signal          The tension
    │                   │                  │                   │
  Idea              Audience           Evidence           Constraint
    │                   │                  │                   │
    └───────────────────┴────────┬─────────┴───────────────────┘
                                 ▼
                    buildScope() · local analysis engine
                                 ▼
              Brief · readiness profile · assumptions · 30-day plan
                                 ▼
                    Copy or download · discuss with humans
```

Along the way, **Scope Guide** — a built-in assistant — explains what each question means, offers strong examples you can adapt, and reviews your draft on request. It runs on local rules, not a model call, so nothing leaves the browser.

## Highlights

<table>
<tr>
<td width="50%" align="center">

<img
width="400"
alt="Guided scoping question"
src="https://github.com/user-attachments/assets/9b7d8f48-e7d0-4636-97ff-2a806c82e9f1"
/>

<br/>

<em>Four prompts replace blank-page anxiety with visible progress.</em>

</td>
<td width="50%" align="center">

<img
width="400"
alt="Generated readiness overview"
src="https://github.com/user-attachments/assets/72271d23-c567-42b2-a8b2-cb9eaab8f730"
/>

<br/>

<em>Directional signal profile — prompts for discussion, never scores.</em>

</td>
</tr>

<tr>
<td width="50%" align="center">

<img
width="400"
alt="Visible AI assumptions section"
src="https://github.com/user-attachments/assets/36af55a8-c22a-4dd0-b951-7682d9b99d74"
/>

<br/>

<em>AI inference is labelled as such — evidence and assumption never blur.</em>

</td>
<td width="50%" align="center">

<img
width="400"
alt="Mobile guided question view"
src="https://github.com/user-attachments/assets/f7533c98-f96a-4372-abd1-e2e45f5d27d0"
/>

<br/>

<em>Responsive at every breakpoint, with light and dark themes.</em>

</td>
</tr>
</table>

* **Four prompts, not a chatbot** — progress stays visible; blank-page anxiety stays out.
* **A guide, not a gimmick** — context-aware help on every step, honest about being local.
* **Light & dark themes** — one tap to switch; your choice is remembered.
* **Immediate utility** — copy or download the brief as plain text for any stakeholder conversation.
* **Human handoff** — the end state points to a focused discovery session, not autonomous decisions.

## Quick start

```bash
git clone https://github.com/MOHAMED-EL-HADDIOUI/lunim-scoping-agent.git
cd lunim-scoping-agent
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Deploy `dist/` to Netlify, Vercel or any static host — config for both is included, and no environment variables are required.

## Quality checks

`npm test` runs the Vitest unit suite (`src/engine.test.js`) over the pure analysis core — validation gates, stage classification, profile levels, brief rendering and the assistant's reply routing.

The Playwright-driven UX regression suite (`scripts/verify-ux.mjs`) validates step gating, hash routing and back-button traversal, draft persistence across reloads, clipboard and download behaviour, responsive layouts from 375px to 1440px, and accessibility affordances — plus a screenshot generator for the five reviewed captures above.

```bash
npm test
npm run verify:ux
npm run screenshots
```

The Playwright scripts prefer system Chrome headless via `playwright-core`: they use `CHROME_PATH` when set, fall back to the default Windows install path, and otherwise download Playwright's own chromium (what CI does). Every push runs unit tests → build → UX checks in GitHub Actions.

## Project structure

```text
src/
  engine.js            # Pure analysis core (validation, buildScope, briefText)
  engine.test.js       # Vitest unit suite
  App.jsx              # Views, wizard, hash routing
  AssistantGuide.jsx   # Local "Scope Guide" assistant dialog
  ConfirmDialog.jsx    # In-app confirmation dialog
  ErrorBoundary.jsx    # Render-crash recovery shell
  telemetry.js         # track() event seam
  main.jsx             # React entry, wraps App in ErrorBoundary
  styles.css           # Design tokens + all styling ([data-theme] light/dark)
scripts/
  verify-ux.mjs        # Playwright UX regression suite
  capture-screenshots.mjs
.github/workflows/
  ci.yml               # unit tests → build → UX checks on every push
```

## Product principles

* **Clarity over theatre.** Readiness is directional, never pseudo-precise — there are no invented scores out of 100.
* **Assumptions stay visible.** Generated content is labelled as a starting point so users can separate evidence from inference.
* **Privacy by default.** No login, no uploads, nothing stored remotely; drafts live only in your browser session.
* **Design system discipline.** SVG icons only, visible focus states, reduced-motion support, WCAG-conscious contrast in both themes.

## Production path

1. Replace `buildScope()` with a serverless `/api/scope` endpoint returning schema-validated model output — the function is already isolated as a pure seam.
2. Ground recommendations in approved Lunim service and case-study content via retrieval.
3. Add consent-based brief persistence and CRM handoff.
4. Instrument completion, export and consultation-conversion events.
5. Test output quality and accessibility with real creative practitioners.

---

<div align="center">

### Built by Mohamed El Haddioui

*Designed and prototyped end-to-end — interface, UX flow and local analysis engine.*

<br/>

<a href="https://mohamedelhaddioui.netlify.app/">Portfolio</a> · <a href="https://www.linkedin.com/in/mohamed-el-haddioui-ba8ba8170/">LinkedIn</a> · <a href="https://github.com/MOHAMED-EL-HADDIOUI">GitHub</a> · <a href="mailto:mohamedelhaddioui99@gmail.com">Email</a>

<br/><br/>

**Lunim Scope** · Clarity before complexity.

</div>
