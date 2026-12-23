# Findings: CopilotKit docs, Google ADK JS + Angular

Open doc defects for https://docs.copilotkit.ai/angular/google-adk-js (Angular pages). Numbers are stable IDs (code cites `FINDINGS.md #N`).

Every in-scope page is ✅ by the owner's decision (2026-12-17), not probed. The defects below are recorded without changing any status.

Stack: @copilotkit/angular 0.7.0, @copilotkit/runtime 1.93.0, @ag-ui/adk-js 0.0.1, @google/adk 2.6.0, @angular/core 22.1.4 · ADK JS runs inside the Copilot Runtime (`ADKJSAgent`, `frontend/server.ts`), model `gemini-3.8-flash` (GOOGLE_API_KEY) · Node v24.21.0 · Microsoft Windows 11 Pro · docs snapshot 2026-12-17. CI installs npm `latest` CopilotKit / AG-UI each run (`VERSIONS.md`).

## Dev blockers

None recorded (no probing).

## Minor notes

- **#1 Sub-Agents** ([page](https://docs.copilotkit.ai/angular/google-adk-js/multi-agent/subagents)): the page opens with a "Not available for ADK JS yet" banner, puts the ADK JS supervisor in a Next.js route file (`app/api/copilotkit/[[...slug]]/route.ts`) and shows React's `useAgent` (`app/delegation-log.tsx`) on an Angular page. HARNESS: the agent code is kept verbatim in `frontend/agents/subagents-agent.ts` and registered as `subagents` in `server.ts`.
- **#2 Shared State** ([page](https://docs.copilotkit.ai/angular/google-adk-js/shared-state)): no ADK-side code; the agent that answers "high" and the priority state are never shown. The quickstart agent never sees the state. ADDED: an agent whose instruction reads it (`frontend/agents/page-agents.ts`).
- **#3 Pausing the Agent for Input** ([page](https://docs.copilotkit.ai/angular/google-adk-js/human-in-the-loop/useInterrupt)): no ADK-side code emits the interrupt the page waits for.
- Quickstart: prerequisites ask for an OpenAI key, the backend step uses Gemini (`GOOGLE_API_KEY`); runtime port 8200 overridden with `PORT=8660` (HARNESS).
- Voice: the "Voice backend setup" (transcription) is a Next.js route from the generic page; ported to `server.ts` under `/voice`, needs an OpenAI key (`OPENAI_API_KEY`).
- Tool Call Rendering: the `registerFrontendTool` handler fetches `/api/weather`, which the page never defines. ADDED: a fixed-text `/api/weather` in `server.ts`, proxied from ng serve (`proxy.conf.json`).
- MCP Apps: the page shows only `provideMCPApps()` and never configures an MCP server on the runtime. ADDED: `mcpApps.servers` (Excalidraw, `https://mcp.excalidraw.com/mcp`) in `server.ts`, and an agent with a drawing prompt (`frontend/agents/page-agents.ts`). Excalidraw's server sometimes hangs (1 of 12 direct calls on 2026-12-23): the call then times out after 60 s and no app appears; run it again.
- Open Generative UI: the page shows only the browser's `openGenerativeUI` config; the runtime option `openGenerativeUI` that applies the middleware is never shown. ADDED in `server.ts`.
