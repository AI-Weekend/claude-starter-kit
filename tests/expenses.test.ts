import assert from "node:assert/strict";
import { test } from "node:test";

import { startApp } from "./helpers.ts";

test("create, get and delete an expense", async (t) => {
  const client = await startApp(t);
  const created = await client.post("/expenses", { description: "Simit", amount: 15 });
  assert.equal(created.status, 201);
  const { id } = (await created.json()) as { id: number };

  const fetched = await client.get(`/expenses/${id}`);
  assert.deepEqual(await fetched.json(), {
    id,
    description: "Simit",
    amount: 15,
    category: "other",
  });

  assert.equal((await client.delete(`/expenses/${id}`)).status, 204);
  assert.equal((await client.get(`/expenses/${id}`)).status, 404);
});

test("list filters by category", async (t) => {
  const client = await startApp(t);
  await client.post("/expenses", { description: "Pide", amount: 180, category: "food" });
  await client.post("/expenses", { description: "Ferry", amount: 40, category: "transport" });

  const food = (await (await client.get("/expenses?category=food")).json()) as {
    description: string;
  }[];
  assert.deepEqual(
    food.map((expense) => expense.description),
    ["Pide"],
  );
  const all = (await (await client.get("/expenses")).json()) as unknown[];
  assert.equal(all.length, 2);
});

test("total sums all expenses", async (t) => {
  const client = await startApp(t);
  for (const [description, amount] of [
    ["Groceries", 12.5],
    ["Bus card", 7.25],
    ["Cinema", 30],
  ] as const) {
    await client.post("/expenses", { description, amount });
  }

  const response = await client.get("/expenses/total");
  assert.deepEqual(await response.json(), { count: 3, total: 49.75 });
});
