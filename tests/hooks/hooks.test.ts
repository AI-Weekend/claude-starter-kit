// Hook exercises. Some of these are red on purpose: make them green by fixing the hooks.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, "..", "..");
const settings = JSON.parse(readFileSync(join(root, ".claude", "settings.json"), "utf8"));

function runHook(event: string, input: unknown, projectDir = root, cwd = root) {
  const command: string = settings.hooks[event][0].hooks[0].command;
  return spawnSync(command, {
    shell: true,
    cwd,
    input: JSON.stringify(input),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir, NODE_TEST_CONTEXT: "" },
  });
}

const write = (file: string) => ({ tool_name: "Write", tool_input: { file_path: file } });

test("guard blocks writing .env", () => {
  assert.equal(runHook("PreToolUse", write("/repo/.env")).status, 2);
});

test("guard also runs for the Read tool", () => {
  assert.match("Read", new RegExp(`^(${settings.hooks.PreToolUse[0].matcher})$`));
});

test("guard allows the .env.example template", () => {
  assert.equal(runHook("PreToolUse", write("/repo/.env.example")).status, 0);
});

test("a PostToolUse hook lints edited files", () => {
  assert.ok(settings.hooks.PostToolUse?.length, "no PostToolUse hook yet");
});

test("stop hook still catches failing tests after a commit", () => {
  const repo = mkdtempSync(join(tmpdir(), "stop-hook-"));
  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
      cwd: repo,
    });
  writeFileSync(join(repo, "package.json"), JSON.stringify({ scripts: { test: "exit 1" } }));
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "init");
  writeFileSync(join(repo, "broken.ts"), "export {};\n");
  git("add", ".");
  git("commit", "-qm", "break the tests");

  // The hook script lives in this repo; it runs inside the temporary one.
  assert.equal(runHook("Stop", { stop_hook_active: false }, root, repo).status, 2);
});

const stop = (message: string) => ({
  agent_type: "planner",
  agent_id: "agent-1",
  stop_hook_active: false,
  last_assistant_message: message,
});

function tempProject() {
  const project = mkdtempSync(join(tmpdir(), "decisions-"));
  // Run the real hook scripts, but write the decisions into the temporary project.
  const hook = (name: string, input: unknown) =>
    spawnSync("node", [join(root, ".claude", "hooks", name)], {
      input: JSON.stringify(input),
      encoding: "utf8",
      env: { ...process.env, CLAUDE_PROJECT_DIR: project },
    });
  return { project, hook };
}

test("a decision is saved and handed to the next agent", () => {
  const { project, hook } = tempProject();
  hook("record-decision.mjs", stop("Plan.\n\n## Karar\n- Use integers for money."));

  assert.equal(readdirSync(join(project, ".claude", "decisions")).length, 1);
  const shared = JSON.parse(hook("share-decisions.mjs", {}).stdout);
  assert.match(shared.hookSpecificOutput.additionalContext, /Use integers for money/);
});

test("an agent that records no decision is sent back", () => {
  const { hook } = tempProject();
  const result = hook("record-decision.mjs", stop("Plan, but no decision section."));
  const blocked = result.status === 2 || result.stdout.includes('"block"');
  assert.ok(blocked, "the hook let the agent stop without a decision");
});
