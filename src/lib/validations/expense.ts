import { z } from "zod";

export const expenseSchema = z.object({
  title: z.string().trim().min(2, "Expense title is required").max(120),
  category: z.string().trim().min(2, "Category is required").max(60),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  expenseDate: z.string().optional().or(z.literal("")),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;
