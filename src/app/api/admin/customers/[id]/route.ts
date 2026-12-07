import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { customerUpdateSchema } from "@/lib/validations/customer";
import { logActivity } from "@/services/audit.service";
import { deleteCustomer, updateCustomer } from "@/services/customer.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = customerUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid customer update" },
        { status: 400 }
      );
    }

    await updateCustomer(id, parsed.data);
    await logActivity({
      actor: auth.user,
      action: parsed.data.isActive === false ? "CUSTOMER_BLOCK" : parsed.data.isActive === true ? "CUSTOMER_UNBLOCK" : "CUSTOMER_UPDATE",
      entity: "Customer",
      entityId: id,
      summary: `${auth.user.name} updated customer ${id}`,
      request,
    });
    return NextResponse.json({ message: "Customer updated" });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteCustomer(id);
    await logActivity({ actor: auth.user, action: "CUSTOMER_DELETE", entity: "Customer", entityId: id, summary: `${auth.user.name} deleted customer ${id}`, request });
    return NextResponse.json({ message: "Customer deleted" });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete customer" }, { status: 500 });
  }
}
