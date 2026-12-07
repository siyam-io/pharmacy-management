import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { ExpenseInput } from "@/lib/validations/expense";
import type { PaginatedResult } from "@/types/pagination";
import type { ExpenseDTO } from "@/types/sales";

export interface ExpenseQuery {
  search?: string;
  category?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export async function listExpenses(
  query: ExpenseQuery = {}
): Promise<PaginatedResult<ExpenseDTO> & { totalAmount: number }> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 15));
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

  const [rows, total, agg] = await prisma.$transaction([
    prisma.expense.findMany({
      where,
      include: { recordedBy: { select: { name: true } } },
      orderBy: { expenseDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.expense.count({ where }),
    prisma.expense.aggregate({ where, _sum: { amount: true } }),
  ]);

  return {
    items: rows.map((e) => ({
      id: e.id,
      title: e.title,
      category: e.category,
      amount: Number(e.amount),
      expenseDate: e.expenseDate.toISOString(),
      note: e.note,
      recordedByName: e.recordedBy.name,
    })),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    totalAmount: Number(agg._sum.amount ?? 0),
  };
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
