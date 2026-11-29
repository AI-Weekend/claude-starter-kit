// SubagentStop: save the agent's "## Karar" block as one file in the shared memory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const input = JSON.parse(readFileSync(0, "utf8"));
const decision = /^## Karar[ \t]*$([\s\S]*)/m.exec(input.last_assistant_message ?? "")?.[1].trim();
if (!decision) process.exit(0);

const safe = (value) => String(value).replace(/[^a-zA-Z0-9_-]/g, "_");
const dir = join(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), ".claude", "decisions");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");

mkdirSync(dir, { recursive: true });
writeFileSync(
  join(dir, `${stamp}-${safe(input.agent_type)}-${safe(input.agent_id)}.md`),
  `agent: ${safe(input.agent_type)}\n\n${decision}\n`,
);
