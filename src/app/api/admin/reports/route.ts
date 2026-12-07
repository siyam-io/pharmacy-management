import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { getReportSummary } from "@/services/report.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const report = await getReportSummary(
    searchParams.get("startDate") ?? undefined,
    searchParams.get("endDate") ?? undefined,
    {
      salesPage: Number(searchParams.get("salesPage") ?? 1),
      purchasesPage: Number(searchParams.get("purchasesPage") ?? 1),
      expensesPage: Number(searchParams.get("expensesPage") ?? 1),
      limit: Number(searchParams.get("limit") ?? 15),
    }
  );

  return NextResponse.json(report);
}
