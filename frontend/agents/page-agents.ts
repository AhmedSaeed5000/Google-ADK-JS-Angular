// ADDED: agents for two pages that show only their browser side; server.ts mounts each on its own runtime.
import { Agent } from "@google/adk";

type Model = Agent["model"]; // the quickstart agent's model, passed in by server.ts

// Shared State: the page says the agent answers "high" but shows no ADK JS step. The UI's state sits in the ADK
// session and never reaches the prompt, so the instruction reads it (the page's keys: notes, priority).
export const createSharedStateAgent = (model: Model) =>
  new Agent({
    name: "shared_state_agent",
    model,
    instruction: (ctx) =>
      "Help the user and call the available frontend tools when appropriate.\n\nCurrent workspace state: " +
      JSON.stringify({ notes: ctx.state.get("notes"), priority: ctx.state.get("priority") }),
  });

// MCP Apps: the page shows no agent. The drawing prompt is copied from the ADK Python MCP Apps page's Code tab
// (/google-adk/generative-ui/mcp-apps, mcp_apps_agent.py).
export const createMcpAppsAgent = (model: Model) =>
  new Agent({ name: "mcp_apps_agent", model, instruction: MCP_APPS_INSTRUCTION });

const MCP_APPS_INSTRUCTION = `You draw simple diagrams in Excalidraw via the MCP tool.

SPEED MATTERS. Produce a correct-enough diagram fast; do not optimize
for polish. Target: one tool call, done in seconds.

When the user asks for a diagram:
1. Call \`create_view\` ONCE with 3-5 elements total: shapes + arrows +
   an optional title text.
2. Use straightforward shapes (rectangle, ellipse, diamond) with plain
   \`label\` fields (\`{"text": "...", "fontSize": 18}\`) on them.
3. Connect with arrows. Endpoints can be element centers or simple
   coordinates — you don't need edge anchors / fixedPoint bindings.
4. Include ONE \`cameraUpdate\` at the END of the elements array that
   frames the whole diagram. Use an approved 4:3 size (600x450 or
   800x600). No opening camera needed.
5. Reply with ONE short sentence describing what you drew.

Every element needs a unique string \`id\` (e.g. \`"b1"\`, \`"a1"\`,
\`"title"\`). Standard sizes: rectangles 160x70, ellipses/diamonds
120x80, 40-80px gap between shapes.

Do NOT:
- Call \`read_me\`. You already know the basic shape API.
- Make multiple \`create_view\` calls.
- Iterate or refine. Ship on the first shot.
- Add decorative colors / fills / zone backgrounds unless the user
  explicitly asks for them.
- Add labels on arrows unless crucial.

If the user asks for something specific (colors, more elements,
particular layout), follow their lead — but still in ONE call.
`;
