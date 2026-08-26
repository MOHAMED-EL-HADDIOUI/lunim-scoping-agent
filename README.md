# Lunim Scope

A one-day AI + UX case study prototype for Lunim Studio. Lunim Scope turns a rough media concept into a clear, decision-ready project brief in minutes.

- **Live demo:** https://lunim-scoping-agent.vercel.app
- **Source:** https://github.com/MOHAMED-EL-HADDIOUI/lunim-scoping-agent
- **Case study:** [`CASE_STUDY.md`](./CASE_STUDY.md)
- **Process notes:** [`PROCESS_NOTES.md`](./PROCESS_NOTES.md)
- **UI/UX audit:** [`UI_UX_AUDIT.md`](./UI_UX_AUDIT.md)

## The idea

Creative IP originators often have a compelling concept but not the structure needed to decide what to do next. This prototype captures four high-signal inputs and produces:

- a concise project framing;
- an audience and value hypothesis;
- a qualitative readiness profile with visible rationale;
- explicit assumptions and risks;
- a practical 30-day action plan.

The current demo uses a deterministic local analysis engine so reviewers can test the full flow without an API key. A production version could replace `buildScope()` with a structured LLM call and retrieval from Lunim's service and case-study knowledge base.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to Netlify, Vercel, or any static host. No environment variables are required.

## Submission screenshots

Five reviewed screenshots are included in [`screenshots/`](./screenshots):

1. Landing-page value proposition
2. Guided scoping question
3. Generated readiness overview
4. Visible AI assumptions
5. Responsive mobile experience

On Windows with Chrome installed in its standard location, validate and regenerate them with:

```bash
npm run verify:ux
npm run screenshots
```

## Product decisions

- **Four prompts, not a chatbot:** lowers blank-page anxiety and makes progress visible.
- **Assumptions are explicit:** users can distinguish evidence from AI inference.
- **Readiness is directional:** qualitative signals explain what is strong and what still needs validation without implying false precision.
- **Immediate utility:** copy or download the generated brief for a stakeholder conversation.
- **Human handoff:** the end state points toward a focused discovery session, not autonomous decision-making.

## Production path

1. Add a serverless `/api/scope` endpoint with schema-validated model output.
2. Ground recommendations in approved Lunim service and case-study content using retrieval.
3. Add consent-based brief persistence and CRM handoff.
4. Instrument completion, export, and consultation-conversion events.
5. Test output quality and accessibility with real creative practitioners.

## Responsible AI

The interface labels generated content as a starting point, exposes assumptions, and avoids presenting commercial viability as fact. Sensitive project data should not be retained without explicit consent.
