import assert from "node:assert/strict";
import { test } from "node:test";

import { expenseInSchema } from "../app/models.ts";

test("amount must be positive", () => {
  assert.equal(expenseInSchema.safeParse({ description: "Refund?", amount: 0 }).success, false);
});

test("description must not be empty", () => {
  assert.equal(expenseInSchema.safeParse({ description: "", amount: 10 }).success, false);
});

test("category defaults to other", () => {
  const parsed = expenseInSchema.parse({ description: "Bus ticket", amount: 20 });
  assert.equal(parsed.category, "other");
});
