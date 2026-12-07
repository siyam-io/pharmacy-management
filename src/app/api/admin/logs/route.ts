import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { parsePaginationParams } from "@/lib/pagination";
import { listActivityLogs } from "@/services/audit.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePaginationParams(searchParams, 20);
  const data = await listActivityLogs({
    search: searchParams.get("search") ?? undefined,
    entity: searchParams.get("entity") ?? undefined,
    page,
    limit,
  });

  return NextResponse.json(data);
}
