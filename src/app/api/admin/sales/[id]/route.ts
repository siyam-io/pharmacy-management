import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { saleUpdateSchema } from "@/lib/validations/sale";
import { logActivity } from "@/services/audit.service";
import { replaceSaleItemsInPos } from "@/services/sale-edit.service";
import { deleteSale, getSaleById, updateSaleStatus } from "@/services/sale.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const sale = await getSaleById(id);
  if (!sale) return NextResponse.json({ error: "Sale not found" }, { status: 404 });
  return NextResponse.json({ sale });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = saleUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid sale update" },
        { status: 400 }
      );
    }

    const sale = parsed.data.items
      ? await replaceSaleItemsInPos(id, parsed.data)
      : await updateSaleStatus(id, parsed.data);
    await logActivity({
      actor: auth.user,
      action: parsed.data.items ? "SALE_ITEMS_UPDATE" : "SALE_UPDATE",
      entity: "Sale",
      entityId: sale.id,
      summary: `${auth.user.name} updated sale ${sale.invoiceNo} (${sale.orderStatus} / ${sale.paymentStatus})`,
      request,
    });
    return NextResponse.json({ sale });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to update sale" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteSale(id);
    await logActivity({
      actor: auth.user,
      action: "SALE_DELETE",
      entity: "Sale",
      entityId: id,
      summary: `${auth.user.name} deleted sale ${id} and restored stock`,
      request,
    });
    return NextResponse.json({ message: "Sale deleted and stock restored" });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete sale" }, { status: 500 });
  }
}
