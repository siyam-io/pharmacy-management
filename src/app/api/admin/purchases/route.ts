import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { parsePaginationParams } from "@/lib/pagination";
import { purchaseSchema } from "@/lib/validations/purchase";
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
    return NextResponse.json({ purchase }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record purchase" }, { status: 500 });
  }
}
