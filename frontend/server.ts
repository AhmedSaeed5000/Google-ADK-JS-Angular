/**
 * Copilot Runtime with the quickstart's in-process ADK JS agent (docs.copilotkit.ai/angular/google-adk-js,
 * "Connect the selected agent backend", server.ts). ADK JS runs inside this process: no separate agent server.
 * HARNESS: port 8660 via PORT (doc: 8200). ADK reads GOOGLE_API_KEY (local: frontend/.env, gitignored; CI: env).
 * `support` resolves to the same agent so doc snippets with agentId="support" run verbatim.
 */
// quickstart : copilot runtime
import { createServer } from "node:http";
import { ADKJSAgent } from "@ag-ui/adk-js";
import { CopilotKitIntelligence, CopilotRuntime, InMemoryAgentRunner } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { Agent, InMemorySessionService } from "@google/adk";
import { createTranscriptionService } from "./lib/transcription-service"; // CHANGED: doc path src/lib/transcription-service.ts (generic /voice page); kept outside the Angular src tree
import { subagentsAgent } from "./agents/subagents-agent"; // ADDED: Sub-agents page's supervisor agent
import { createMcpAppsAgent, createSharedStateAgent } from "./agents/page-agents"; // ADDED: MCP Apps and Shared State pages

try { process.loadEnvFile(".env"); } catch {} // HARNESS: local GOOGLE_API_KEY file (gitignored); CI passes the env var

// quickstart : copilot runtime start
const agent = new Agent({
  name: "assistant",
  model: "gemini-3.8-flash",
  instruction: "Help the user and call the available frontend tools when appropriate.",
});

// ADDED: one ADKJSAgent per runtime registration (an AG-UI agent instance holds per-run state).
const adk = (a: Agent, appName = "my_app") =>
  new ADKJSAgent({
    appName,
    agent: a,
    sessionService: new InMemorySessionService(),
    // ADK keeps sessions per user. Resolve the id from your own auth.
    userId: "demo_user",
  });

const runtime = new CopilotRuntime({
  agents: {
    // quickstart : connect selected agent backend
    default: adk(agent),
    // chat ui : support agent
    support: adk(agent),
    // ADDED: Sub-agents page ("Register `agent` with `ADKJSAgent`, as in the quickstart").
    subagents: adk(subagentsAgent, "subagents"),
  },
  // a2ui : enable a2ui middleware start
  a2ui: {},
  // a2ui : enable a2ui middleware end
  // ADDED: Open Generative UI page shows only the browser's openGenerativeUI config; the runtime applies
  // OpenGenerativeUIMiddleware only when CopilotRuntime has openGenerativeUI set, which the page never shows.
  openGenerativeUI: true,
  // ADDED: MCP Apps page shows only provideMCPApps() and says requests "travel through the selected
  // AG-UI agent", but never configures an MCP server. The runtime's mcpApps option supplies one.
  mcpApps: {
    servers: [
      {
        type: "http",
        url: process.env["MCP_SERVER_URL"] ?? "https://mcp.excalidraw.com/mcp",
        serverId: "excalidraw", // stable id, so persisted MCP Apps survive a URL change
      },
    ],
  },
});
// quickstart : copilot runtime end

const port = Number(process.env['PORT'] ?? 8200); // HARNESS: run with PORT=8660 (start-all.sh, CI)

// quickstart : create copilot node listener start
const copilotListener = createCopilotNodeListener({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});
// CHANGED: threads pages (Threads Drawer, Headless Threads) need CopilotKit Intelligence; neither page
// says where its key goes. Mounted under /threads only when CPK_INTELLIGENCE_API_KEY is set (QA-RULES 9a).
try { process.loadEnvFile(".env.intelligence"); } catch {} // CHANGED: local key file (gitignored); CI passes the env var
const threadsListener = process.env["CPK_INTELLIGENCE_API_KEY"]
  ? createCopilotNodeListener({
      runtime: new CopilotRuntime({
        agents: { default: adk(agent), support: adk(agent) },
        intelligence: new CopilotKitIntelligence({ apiKey: process.env["CPK_INTELLIGENCE_API_KEY"]! }),
        identifyUser: async () => ({ id: "adk-js-angular-qa-user", name: "ADK JS Angular QA" }), // CHANGED: no auth here
      }),
      basePath: "/api/copilotkit",
      cors: true,
    })
  : null;
if (!threadsListener) console.warn("CPK_INTELLIGENCE_API_KEY not set: /threads runtime not mounted");

// CHANGED: Voice page backend, from the generic /voice page's Backend section (its only server is a
// Next.js route `app/api/copilotkit-voice/[[...slug]]/route.ts`; ported to this Node listener under /voice).
// The doc's `createBuiltInAgent()` demo helper is replaced by the quickstart agent ("replace them with your own agent").
// Transcription uses OpenAI (OPENAI_TRANSCRIPTION_API_KEY, else OPENAI_API_KEY) as the voice page shows.
process.env["OPENAI_TRANSCRIPTION_API_KEY"] ??= process.env["OPENAI_API_KEY"];
const voiceRuntime = new CopilotRuntime({
  agents: { default: adk(agent) },
  runner: new InMemoryAgentRunner(),
  transcriptionService: createTranscriptionService(),
});
const voiceListener = createCopilotNodeListener({
  runtime: voiceRuntime,
  basePath: "/api/copilotkit-voice",
  cors: true,
});

// ADDED: MCP Apps and Shared State runtimes, each with its page's own agent (agents/page-agents.ts).
const pageListeners = Object.entries({
  "/mcp-apps/": new CopilotRuntime({
    agents: { default: adk(createMcpAppsAgent(agent.model), "mcp_apps") },
    mcpApps: {
      servers: [
        {
          type: "http",
          url: process.env["MCP_SERVER_URL"] ?? "https://mcp.excalidraw.com/mcp",
          serverId: "excalidraw",
        },
      ],
    },
  }),
  "/shared-state/": new CopilotRuntime({
    agents: { default: adk(createSharedStateAgent(agent.model), "shared_state") },
  }),
}).map(([prefix, runtime]) => ({
  prefix,
  listener: createCopilotNodeListener({ runtime, basePath: "/api/copilotkit", cors: true }),
}));

createServer((req, res) => {
  const page = pageListeners.find(({ prefix }) => req.url?.startsWith(prefix));
  if (page) {
    req.url = req.url!.slice(page.prefix.length - 1);
    page.listener(req, res);
    return;
  }
  if (threadsListener && req.url?.startsWith("/threads/")) {
    req.url = req.url.slice("/threads".length);
    threadsListener(req, res);
    return;
  }
  if (req.url?.startsWith("/voice/")) {
    req.url = req.url.slice("/voice".length);
    voiceListener(req, res);
    return;
  }
  // ADDED: Tool Call Rendering's handler fetches `/api/weather?city=...`, which the page never defines.
  // A fixed weather line stands in for the reader's own weather API; ng serve proxies /api/weather here (proxy.conf.json).
  if (req.url?.startsWith("/api/weather")) {
    const city = new URL(req.url, "http://localhost").searchParams.get("city") ?? "Unknown";
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*" });
    res.end(`${city}: 18°C, partly cloudy, wind 12 km/h`);
    return;
  }
  copilotListener(req, res);
}).listen(port, () => {
  console.log(`Copilot Runtime listening at http://localhost:${port}/api/copilotkit`);
});
// quickstart : create copilot node listener end
