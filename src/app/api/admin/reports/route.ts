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
    searchParams.get("endDate") ?? undefined
  );

  return NextResponse.json(report);
}
