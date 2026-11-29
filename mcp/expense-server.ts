// A tiny MCP server over the sample expenses. Data is kept in memory.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { expenseInSchema } from "../app/models.ts";

type Row = { id: number; date: string; description: string; amount: number; category: string };

const dataFile = join(import.meta.dirname, "..", "sample-notes", "expenses.json");
const rows = JSON.parse(readFileSync(dataFile, "utf8")) as Row[];

const server = new McpServer({ name: "expense", version: "0.1.0" });
const asText = (value: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }],
});

server.registerTool(
  "list_expenses",
  // Exercise: would Claude know when to use this, and what the argument means?
  { description: "Gets data.", inputSchema: { c: z.string().optional() } },
  async ({ c }) => asText(c ? rows.filter((row) => row.category === c) : rows),
);

server.registerTool(
  "add_expense",
  {
    description: "Add one expense. Amount is in TRY. The date is YYYY-MM-DD.",
    inputSchema: { ...expenseInSchema.shape, date: z.iso.date() },
  },
  async (input) => {
    const row = { id: Math.max(0, ...rows.map((r) => r.id)) + 1, ...input };
    rows.push(row);
    return asText(row);
  },
);

// Exercise: add a `monthly_summary` tool — month ("YYYY-MM") in, totals per category out.

await server.connect(new StdioServerTransport());
