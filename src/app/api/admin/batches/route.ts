import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { parsePaginationParams } from "@/lib/pagination";
import { batchCreateSchema } from "@/lib/validations/batch";
import { logActivity } from "@/services/audit.service";
import {
  createBatch,
  listBatches,
  type BatchFilter,
} from "@/services/batch.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePaginationParams(searchParams, 15);
  const status = (searchParams.get("status") ?? searchParams.get("filter") ?? "all") as BatchFilter;

  const data = await listBatches({
    search: searchParams.get("search") ?? undefined,
    status,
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
    const parsed = batchCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid batch data" },
        { status: 400 }
      );
    }

    const batch = await createBatch(parsed.data);
    await logActivity({
      actor: auth.user,
      action: "BATCH_CREATE",
      entity: "Batch",
      entityId: batch.id,
      summary: `${auth.user.name} added batch ${batch.batchNumber} (${batch.quantity} pcs) for ${batch.medicineName}`,
      request,
    });
    return NextResponse.json({ batch }, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to add batch" }, { status: 500 });
  }
}
