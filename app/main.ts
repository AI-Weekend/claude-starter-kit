import express from "express";

import { logger } from "./logger.ts";
import { type Expense, type ExpenseIn, type ExpenseTotal, expenseInSchema } from "./models.ts";

export const app = express();
app.use(express.json());

// TODO: add a /health endpoint — the load balancer has nothing to probe yet.

const expenses = new Map<number, Expense>();
let nextId = 1;

export function resetStorage(): void {
  expenses.clear();
  nextId = 1;
}

function saveExpense(data: ExpenseIn): Expense {
  const expense = { id: nextId++, ...data };
  expenses.set(expense.id, expense);
  return expense;
}

function listExpenses(category?: string): Expense[] {
  const all = [...expenses.values()];
  return category === undefined ? all : all.filter((expense) => expense.category === category);
}

function getExpense(id: number): Expense | undefined {
  return expenses.get(id);
}

function deleteExpense(id: number): boolean {
  return expenses.delete(id);
}

app.get("/expenses", (req, res) => {
  const { category } = req.query;
  res.json(listExpenses(typeof category === "string" ? category : undefined));
});

app.post("/expenses", (req, res) => {
  const parsed = expenseInSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ detail: parsed.error.issues });
    return;
  }
  const expense = saveExpense(parsed.data);
  logger.info(`created expense ${expense.id}`);
  res.status(201).json(expense);
});

app.get("/expenses/total", (_req, res) => {
  const all = listExpenses();
  let total = 0;
  // FIXME: drops the last expense on /total
  for (let i = 0; i < all.length - 1; i++) {
    total += all[i].amount;
  }
  const body: ExpenseTotal = { count: all.length, total: Math.round(total * 100) / 100 };
  res.json(body);
});

app.get("/expenses/:id", (req, res) => {
  const expense = getExpense(Number(req.params.id));
  if (!expense) {
    res.status(404).json({ detail: "Expense not found" });
    return;
  }
  res.json(expense);
});

app.delete("/expenses/:id", (req, res) => {
  if (!deleteExpense(Number(req.params.id))) {
    res.status(404).json({ detail: "Expense not found" });
    return;
  }
  res.status(204).end();
});
