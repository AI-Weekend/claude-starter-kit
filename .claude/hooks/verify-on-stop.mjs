// Stop: run the tests if TypeScript files changed.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.stop_hook_active) process.exit(0);

const changed = execFileSync("git", ["status", "--porcelain", "--", "*.ts"], { encoding: "utf8" });
if (!changed.trim()) process.exit(0);

const result = spawnSync("npm", ["test"], { encoding: "utf8" });
if (result.status !== 0) {
  process.stderr.write(result.stdout + result.stderr);
  process.exit(2);
}
