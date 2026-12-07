import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { parsePaginationParams } from "@/lib/pagination";
import { purchaseSchema } from "@/lib/validations/purchase";
import { logActivity } from "@/services/audit.service";
import { createPurchase, listPurchases } from "@/services/purchase.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePaginationParams(searchParams, 15);
  const data = await listPurchases({
    search: searchParams.get("search") ?? undefined,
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
    const parsed = purchaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid purchase data" },
        { status: 400 }
      );
    }

    const purchase = await createPurchase(parsed.data, auth.user.id);
    await logActivity({
      actor: auth.user,
      action: "PURCHASE_CREATE",
      entity: "Purchase",
      entityId: purchase.id,
      summary: `${auth.user.name} recorded purchase ${purchase.invoiceNo} (BDT ${purchase.totalAmount})`,
      request,
    });
    return NextResponse.json({ purchase }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record purchase" }, { status: 500 });
  }
}
