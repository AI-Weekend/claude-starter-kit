// PreToolUse: keep Claude away from secret files.
import { readFileSync } from "node:fs";

let target = "";
try {
  const { tool_input: toolInput = {} } = JSON.parse(readFileSync(0, "utf8"));
  target = toolInput.file_path ?? toolInput.command ?? "";
} catch {
  process.exit(0);
}

if (target.includes(".env") || target.includes("secrets")) {
  process.stderr.write("Blocked: secrets are off-limits — don't work around it\n");
  process.exit(2);
}
