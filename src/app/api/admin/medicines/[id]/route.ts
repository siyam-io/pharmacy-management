import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { medicineSchema } from "@/lib/validations/medicine";
import {
  deleteMedicine,
  getMedicineById,
  updateMedicine,
} from "@/services/medicine.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const medicine = await getMedicineById(id);
  if (!medicine) {
    return NextResponse.json({ error: "Medicine not found" }, { status: 404 });
  }
  return NextResponse.json({ medicine });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = medicineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid medicine data" },
        { status: 400 }
      );
    }

    const medicine = await updateMedicine(id, parsed.data);
    revalidateTag("medicines", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/shop/${medicine.slug}`);
    return NextResponse.json({ medicine });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to update medicine" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteMedicine(id);
    revalidateTag("medicines", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");
    return NextResponse.json({ message: "Medicine deleted or deactivated" });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete medicine" }, { status: 500 });
  }
}
