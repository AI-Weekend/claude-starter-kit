import { z } from "zod";

export const expenseInSchema = z.object({
  description: z.string().min(1).max(200),
  amount: z.number().positive().describe("Amount in TRY."),
  category: z.string().default("other"),
});

export type ExpenseIn = z.infer<typeof expenseInSchema>;

export type Expense = ExpenseIn & { id: number };

export type ExpenseTotal = { count: number; total: number };
