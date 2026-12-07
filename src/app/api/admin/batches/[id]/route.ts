import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { batchAdjustSchema } from "@/lib/validations/batch";
import { adjustBatchQuantity } from "@/services/batch.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = batchAdjustSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid quantity" },
        { status: 400 }
      );
    }

    const batch = await adjustBatchQuantity(id, parsed.data.quantity);
    return NextResponse.json({ batch });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to update batch" }, { status: 500 });
  }
}
