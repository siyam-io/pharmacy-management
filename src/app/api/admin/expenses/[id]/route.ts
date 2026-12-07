import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { deleteExpense } from "@/services/expense.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteExpense(id);
    return NextResponse.json({ message: "Expense deleted" });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
