import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { ExpenseInput } from "@/lib/validations/expense";
import type { PaginatedResult } from "@/types/pagination";
import type { ExpenseDTO } from "@/types/sales";

export async function listExpenses(
  query: { search?: string; category?: string; from?: string; to?: string; page?: number; limit?: number } = {}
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
    prisma.expense.findMany({ where, include: { recordedBy: { select: { name: true } } }, orderBy: { expenseDate: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.expense.count({ where }),
    prisma.expense.aggregate({ where, _sum: { amount: true } }),
  ]);

  return {
    items: rows.map(toDTO), total, page, limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    totalAmount: Number(agg._sum.amount ?? 0),
  };
}

function toDTO(e: {
  id: string;
  title: string;
  category: string;
  amount: unknown;
  expenseDate: Date;
  note: string | null;
  recordedBy: { name: string };
}): ExpenseDTO {
  return {
    id: e.id,
    title: e.title,
    category: e.category,
    amount: Number(e.amount),
    expenseDate: e.expenseDate.toISOString(),
    note: e.note,
    recordedByName: e.recordedBy.name,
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
  return toDTO(created);
}

export async function updateExpense(id: string, input: ExpenseInput): Promise<ExpenseDTO> {
  const existing = await prisma.expense.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ServiceError("Expense not found", 404);
  const updated = await prisma.expense.update({
    where: { id },
    data: {
      title: input.title,
      category: input.category,
      amount: input.amount,
      expenseDate: input.expenseDate ? new Date(input.expenseDate) : undefined,
      note: input.note || null,
    },
    include: { recordedBy: { select: { name: true } } },
  });
  return toDTO(updated);
}

export async function deleteExpense(id: string): Promise<void> {
  const existing = await prisma.expense.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ServiceError("Expense not found", 404);
  await prisma.expense.delete({ where: { id } });
}
