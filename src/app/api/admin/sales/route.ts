import { NextResponse } from "next/server";
import { OrderStatus, PaymentMethod, PaymentStatus, Role, SaleSource } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { parsePaginationParams } from "@/lib/pagination";
import { posSaleSchema } from "@/lib/validations/sale";
import { logActivity } from "@/services/audit.service";
import { createPosSale, listSales } from "@/services/sale.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePaginationParams(searchParams, 15);

  const data = await listSales({
    search: searchParams.get("search") ?? undefined,
    source: (searchParams.get("source") as SaleSource | null) ?? undefined,
    paymentMethod: (searchParams.get("paymentMethod") as PaymentMethod | null) ?? undefined,
    paymentStatus: (searchParams.get("paymentStatus") as PaymentStatus | null) ?? undefined,
    orderStatus: (searchParams.get("orderStatus") as OrderStatus | null) ?? undefined,
    processedById: auth.user.role === Role.STAFF ? auth.user.id : undefined,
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
    const parsed = posSaleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid POS sale data" },
        { status: 400 }
      );
    }

    const sale = await createPosSale(parsed.data, auth.user.id);
    await logActivity({
      actor: auth.user,
      action: "POS_SALE_CREATE",
      entity: "Sale",
      entityId: sale.id,
      summary: `${auth.user.name} completed POS sale ${sale.invoiceNo} (BDT ${sale.totalAmount})`,
      request,
    });
    return NextResponse.json({ sale }, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("[POST /api/admin/sales]", error);
    return NextResponse.json({ error: "Failed to complete sale" }, { status: 500 });
  }
}
