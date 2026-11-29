// SubagentStart: give the new agent every earlier decision.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), ".claude", "decisions");
const files = existsSync(dir)
  ? readdirSync(dir)
      .filter((name) => name.endsWith(".md") && name !== "README.md")
      .sort()
  : [];

if (files.length > 0) {
  const decisions = files.map((name) => `### ${name}\n${readFileSync(join(dir, name), "utf8")}`);
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "SubagentStart",
        additionalContext: `Earlier decisions by other agents:\n\n${decisions.join("\n")}`,
      },
    }),
  );
}
