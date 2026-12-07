import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { getDashboardSummary } from "@/services/dashboard.service";

export async function GET() {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const summary = await getDashboardSummary();
  return NextResponse.json(summary);
}
