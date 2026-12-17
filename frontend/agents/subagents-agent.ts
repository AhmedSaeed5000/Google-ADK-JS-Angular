// Sub-agents page (docs.copilotkit.ai/angular/google-adk-js/multi-agent/subagents), "Expose each sub-agent as a tool".
// CHANGED: doc file app/api/copilotkit/[[...slug]]/route.ts (a Next.js route on an Angular page); the agent code is verbatim,
// kept here and registered in server.ts as the page says ("Register `agent` with `ADKJSAgent`, as in the quickstart").
import { randomUUID } from "node:crypto";
import { Agent, AgentTool } from "@google/adk";

const researchAgent = new Agent({
  name: "research_agent",
  model: "gemini-3.8-flash",
  description: "Gathers three to five key facts about a topic.",
  instruction: "Return three to five short, factual bullet points about the request.",
});

const writingAgent = new Agent({
  name: "writing_agent",
  model: "gemini-3.8-flash",
  description: "Writes a short paragraph from a brief and facts.",
  instruction: "Write one clear paragraph from the facts in the request.",
});

const critiqueAgent = new Agent({
  name: "critique_agent",
  model: "gemini-3.8-flash",
  description: "Reviews a draft and suggests two improvements.",
  instruction: "Suggest two concrete improvements to the draft in the request.",
});

type Delegation = { id: string; agent: string; task: string; result: string };

const agent = new Agent({
  name: "supervisor",
  model: "gemini-3.8-flash",
  instruction: `You coordinate three sub-agents. For a writing request, call
research_agent, then writing_agent with the facts, then critique_agent with
the draft. Then give the user the final text.`,
  tools: [
    new AgentTool({ agent: researchAgent }),
    new AgentTool({ agent: writingAgent }),
    new AgentTool({ agent: critiqueAgent }),
  ],
  afterToolCallback: ({ tool, args, context, response }) => {
    const id = context.functionCallId ?? randomUUID();
    const log = context.state.get<Delegation[]>("delegations") ?? [];
    context.state.set("delegations", [
      ...log.filter((entry) => entry.id !== id),
      {
        id,
        agent: tool.name,
        task: String(args.request ?? ""),
        result: String(response.result ?? ""),
      },
    ]);
    return undefined;
  },
});
export { agent as subagentsAgent }; // ADDED: the page never exports the supervisor
