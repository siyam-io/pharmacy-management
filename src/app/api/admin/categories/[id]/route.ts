import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { categorySchema } from "@/lib/validations/category";
import { deleteCategory, updateCategory } from "@/services/category.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category data" },
        { status: 400 }
      );
    }

    const category = await updateCategory(id, parsed.data);
    revalidateTag("categories", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");
    return NextResponse.json({ category });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteCategory(id);
    revalidateTag("categories", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");
    return NextResponse.json({ message: "Category deleted" });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
