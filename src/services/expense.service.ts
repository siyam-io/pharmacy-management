import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { ExpenseInput } from "@/lib/validations/expense";
import type { ExpenseDTO } from "@/types/sales";

export interface ExpenseQuery {
  search?: string;
  category?: string;
  from?: string;
  to?: string;
}

export async function listExpenses(query: ExpenseQuery = {}) {
  const q = query.search?.trim();
  const where: Prisma.ExpenseWhereInput = {
    ...(query.category && { category: query.category }),
    ...(q && { title: { contains: q, mode: "insensitive" } }),
    ...((query.from || query.to) && {
      expenseDate: {
        ...(query.from && { gte: new Date(query.from) }),
        ...(query.to && { lte: new Date(`${query.to}T23:59:59.999Z`) }),
      },
    }),
  };

  const rows = await prisma.expense.findMany({
    where,
    include: { recordedBy: { select: { name: true } } },
    orderBy: { expenseDate: "desc" },
  });

  const expenses: ExpenseDTO[] = rows.map((e) => ({
    id: e.id,
    title: e.title,
    category: e.category,
    amount: Number(e.amount),
    expenseDate: e.expenseDate.toISOString(),
    note: e.note,
    recordedByName: e.recordedBy.name,
  }));

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  return { expenses, totalAmount };
}

export async function createExpense(
  input: ExpenseInput,
  recordedById: string
): Promise<ExpenseDTO> {
  const created = await prisma.expense.create({
    data: {
      title: input.title,
      category: input.category,
      amount: input.amount,
      expenseDate: input.expenseDate ? new Date(input.expenseDate) : new Date(),
      note: input.note || null,
      recordedById,
    },
    include: { recordedBy: { select: { name: true } } },
  });

  return {
    id: created.id,
    title: created.title,
    category: created.category,
    amount: Number(created.amount),
    expenseDate: created.expenseDate.toISOString(),
    note: created.note,
    recordedByName: created.recordedBy.name,
  };
}

export async function deleteExpense(id: string): Promise<void> {
  const existing = await prisma.expense.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ServiceError("Expense not found", 404);
  await prisma.expense.delete({ where: { id } });
}
