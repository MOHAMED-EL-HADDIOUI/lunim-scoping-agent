# Process notes

Use this file as the captions/source for a maximum of five submission screenshots.

## 1. Opportunity framing

**Decision:** focus on the gap between a creative spark and a commercially discussable brief.

I reviewed Lunim's public positioning and noted a repeated theme: strong media ideas fail when they lack structure, direction, the right team, and a viable path to execution. I asked AI to challenge several one-day concepts against relevance, speed to value, differentiation, and demoability. A scoping copilot ranked highest because it creates value for both creators and Lunim's discovery team.

**Submission screenshot:** [`screenshots/01-landing-page.png`](./screenshots/01-landing-page.png) — the selected opportunity translated into a concise value proposition.

## 2. Scope control

**Decision:** build one excellent end-to-end journey rather than a broad platform.

AI helped reduce the MVP to four inputs and one useful output. Authentication, persistence, document upload, live CRM integration, and real model calls were deliberately deferred. This keeps the prototype credible within 6–8 hours and lets every reviewer complete it without credentials.

**Submission screenshot:** [`screenshots/02-guided-question.png`](./screenshots/02-guided-question.png) — the constrained four-step input flow in use.

## 3. Human-centred AI interaction

**Decision:** replace a blank chatbot with guided disclosure and visible assumptions.

Open chat asks users to know what to ask. The progressive form gives each step a clear purpose, examples, and an optional sample. The result separates user-provided facts from generated hypotheses, and uses qualitative signals rather than an authoritative-looking numeric score.

**Submission screenshot:** [`screenshots/04-visible-assumptions.png`](./screenshots/04-visible-assumptions.png) — generated hypotheses kept explicit and testable.

## 4. Iteration and UX refinement

**Decision:** optimise for confidence, not novelty.

The first concept exposed too much output at once. I iterated toward a strong hierarchy: recommended focus first, then framing, qualitative signals, risks, and a time-boxed plan. Copy and download actions make the result useful beyond the demo. Responsive layouts and reduced-motion support were included from the start.

**Submission screenshots:** [`screenshots/03-result-overview.png`](./screenshots/03-result-overview.png) and [`screenshots/05-mobile-guided-question.png`](./screenshots/05-mobile-guided-question.png) — result hierarchy and responsive refinement.

## 5. Production thinking

**Decision:** simulate intelligence locally, document the real architecture honestly.

The demo's deterministic analysis engine avoids hidden cost, latency, data retention, and API-key friction. A production version would call a secure serverless endpoint, validate structured model output, ground recommendations in approved Lunim content, and require consent before storing or sending a brief to the CRM.

**Evidence:** the local analysis is implemented in `buildScope()` in `src/App.jsx`; the production architecture and responsible-AI path are documented in `README.md`.

## AI tools used

- ChatGPT / coding agent: opportunity synthesis, scope challenge, implementation, copy refinement, and documentation.
- Browser research: validation against Lunim's current public positioning and service language.
- Vite + React: rapid implementation and static deployment.

## One-day effort model

| Activity | Time |
| --- | ---: |
| Research and concept selection | 45 min |
| User flow and content model | 45 min |
| Visual system and implementation | 3 hr 15 min |
| Interaction, responsive, accessibility | 1 hr 15 min |
| Testing and documentation | 1 hr |
| Deployment and submission buffer | 1 hr |
| **Total** | **8 hr** |
