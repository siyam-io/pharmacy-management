import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { PaginatedResult } from "@/types/pagination";

export interface ActivityLogDTO {
  id: string;
  actorName: string | null;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  summary: string;
  ipAddress: string | null;
  createdAt: string;
}

export interface LogActivityParams {
  actor?: { id?: string; name?: string; email?: string; role?: string } | null;
  action: string;
  entity: string;
  entityId?: string | null;
  summary: string;
  request?: Request;
}

export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    const ipAddress =
      params.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      params.request?.headers.get("x-real-ip") ??
      null;

    await prisma.activityLog.create({
      data: {
        actorId: params.actor?.id ?? null,
        actorName: params.actor?.name ?? null,
        actorEmail: params.actor?.email ?? null,
        actorRole: params.actor?.role ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        summary: params.summary,
        ipAddress,
      },
    });
  } catch {
    // Audit logging must never break primary business operations
  }
}

export async function listActivityLogs(query: {
  search?: string;
  entity?: string;
  page?: number;
  limit?: number;
} = {}): Promise<PaginatedResult<ActivityLogDTO>> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const q = query.search?.trim();

  const where: Prisma.ActivityLogWhereInput = {
    ...(query.entity && { entity: query.entity }),
    ...(q && {
      OR: [
        { summary: { contains: q, mode: "insensitive" } },
        { action: { contains: q, mode: "insensitive" } },
        { actorName: { contains: q, mode: "insensitive" } },
        { actorEmail: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const [rows, total] = await prisma.$transaction([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.activityLog.count({ where }),
  ]);

  return {
    items: rows.map((r) => ({
      id: r.id,
      actorName: r.actorName,
      actorEmail: r.actorEmail,
      actorRole: r.actorRole,
      action: r.action,
      entity: r.entity,
      entityId: r.entityId,
      summary: r.summary,
      ipAddress: r.ipAddress,
      createdAt: r.createdAt.toISOString(),
    })),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
