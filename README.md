# Google-ADK-JS-Angular: CopilotKit docs QA (Google ADK JS, Angular)

QA harness for https://docs.copilotkit.ai/angular/google-adk-js. Every reachable doc page has a route in a real Angular app with the doc's snippets pasted **verbatim** and a chrome-free `<route>/demo` that runs it; every page that works as documented gets a clip of a reader following it. Page statuses are set by the owner; defects are listed in [FINDINGS.md](FINDINGS.md). The only allowed edits are marked `CHANGED:`, `ADDED:` or `HARNESS`.


## Layout

```
frontend/           Angular 22 app (ng serve, 4660), one route per doc page; Copilot Runtime frontend/server.ts (8660)
frontend/doc-verbatim/  doc snippets kept as published that don't compile (or are React), outside src/ so the other pages build
frontend-headless/  the Headless UI page alone (ng serve, 4661): its code fails to compile today (isolated, as in the base harness)
autorecorder/       clip recorder (config/pages.config.ts, actions/); films only ✅ pages
doc-snapshot/       docs snapshot used by the drift check
assignment.json     per-page status, findings and clip links
start-all.sh        starts every server on the harness ports (never 3000 / 8000)
```

ADK JS runs inside the Copilot Runtime (`frontend/server.ts`, 8660) via `ADKJSAgent`; models run as published (Gemini, `GOOGLE_API_KEY`). No backend/.

## Run

1. `frontend/.env`: `GOOGLE_API_KEY=...`; for the Threads pages, `frontend/.env.intelligence`: `CPK_INTELLIGENCE_API_KEY=...` (see `.env.example`).
2. `cd frontend && npm install`, `cd frontend-headless && npm install`, then `bash start-all.sh`.
3. Open http://localhost:4660 (doc routes) or http://localhost:4660/<route>/demo. Health: http://localhost:8660/api/copilotkit/info.
4. Record: `cd autorecorder && npm ci && npx playwright install chromium`, then `npm run record -- --list` and `npm run record -- --<page-id>`.
