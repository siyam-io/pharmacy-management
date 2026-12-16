import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { categorySchema } from "@/lib/validations/category";
import { logActivity } from "@/services/audit.service";
import { createCategory, listCategories } from "@/services/category.service";

export async function GET() {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const categories = await listCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  try {
    const body: unknown = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category data" },
        { status: 400 }
      );
    }

    const category = await createCategory(parsed.data);
    revalidateTag("categories", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");
    await logActivity({
      actor: auth.user,
      action: "CATEGORY_CREATE",
      entity: "Category",
      entityId: category.id,
      summary: `${auth.user.name} created category ${category.name}`,
      request,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
