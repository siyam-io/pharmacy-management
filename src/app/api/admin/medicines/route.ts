import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { Role, type UnitType } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { parsePaginationParams } from "@/lib/pagination";
import { medicineSchema } from "@/lib/validations/medicine";
import { logActivity } from "@/services/audit.service";
import {
  createMedicine,
  listMedicines,
  type MedicineStockStatus,
} from "@/services/medicine.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePaginationParams(
    searchParams,
    Number(searchParams.get("pageSize") ?? 15)
  );

  const data = await listMedicines({
    search: searchParams.get("search") ?? undefined,
    categoryId: searchParams.get("categoryId") ?? undefined,
    unitType: (searchParams.get("unitType") as UnitType | null) ?? undefined,
    stockStatus: (searchParams.get("stockStatus") as MedicineStockStatus | null) ?? undefined,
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
    const parsed = medicineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid medicine data" },
        { status: 400 }
      );
    }

    const medicine = await createMedicine(parsed.data);
    revalidateTag("medicines", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");
    await logActivity({
      actor: auth.user,
      action: "MEDICINE_CREATE",
      entity: "Medicine",
      entityId: medicine.id,
      summary: `${auth.user.name} created medicine ${medicine.name} (${medicine.sku})`,
      request,
    });
    return NextResponse.json({ medicine }, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to create medicine" }, { status: 500 });
  }
}
