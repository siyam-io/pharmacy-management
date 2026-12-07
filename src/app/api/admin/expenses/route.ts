import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { parsePaginationParams } from "@/lib/pagination";
import { expenseSchema } from "@/lib/validations/expense";
import { logActivity } from "@/services/audit.service";
import { createExpense, listExpenses } from "@/services/expense.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePaginationParams(searchParams, 15);
  const data = await listExpenses({
    search: searchParams.get("search") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    page,
    limit,
  });

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  try {
    const body: unknown = await request.json();
    const parsed = expenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid expense data" },
        { status: 400 }
      );
    }

    const expense = await createExpense(parsed.data, auth.user.id);
    await logActivity({
      actor: auth.user,
      action: "EXPENSE_CREATE",
      entity: "Expense",
      entityId: expense.id,
      summary: `${auth.user.name} recorded expense "${expense.title}" (BDT ${expense.amount})`,
      request,
    });
    return NextResponse.json({ expense }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record expense" }, { status: 500 });
  }
}
