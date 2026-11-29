// MCP exercises. Some of these are red on purpose: make them green by fixing the server.
import assert from "node:assert/strict";
import { join } from "node:path";
import { test, type TestContext } from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function connect(t: TestContext) {
  const client = new Client({ name: "test", version: "0.0.0" });
  const server = join(import.meta.dirname, "..", "..", "mcp", "expense-server.ts");
  await client.connect(new StdioClientTransport({ command: "node", args: [server] }));
  t.after(() => client.close());
  return client;
}

test("add_expense is listed and works", async (t) => {
  const client = await connect(t);
  const result = await client.callTool({
    name: "add_expense",
    arguments: { description: "Simit", amount: 15, category: "food", date: "2026-11-03" },
  });
  assert.match(JSON.stringify(result.content), /Simit/);
});

test("list_expenses explains itself", async (t) => {
  const { tools } = await (await connect(t)).listTools();
  const tool = tools.find((candidate) => candidate.name === "list_expenses");
  assert.ok((tool?.description ?? "").length >= 40, "the description says too little");
  assert.ok(tool?.inputSchema.properties?.category, "the argument should be named `category`");
});

test("monthly_summary exists", async (t) => {
  const { tools } = await (await connect(t)).listTools();
  assert.ok(tools.some((tool) => tool.name === "monthly_summary"));
});
