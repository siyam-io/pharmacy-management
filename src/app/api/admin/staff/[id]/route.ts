import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { staffUpdateSchema } from "@/lib/validations/auth";
import {
  deleteStaff,
  StaffServiceError,
  updateStaff,
} from "@/services/staff.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = staffUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update data" },
        { status: 400 }
      );
    }

    const updated = await updateStaff(id, parsed.data, auth.user.id);
    return NextResponse.json({ staff: updated });
  } catch (error) {
    if (error instanceof StaffServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Failed to update staff member" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteStaff(id, auth.user.id);
    return NextResponse.json({ message: "Staff member removed" });
  } catch (error) {
    if (error instanceof StaffServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Failed to remove staff member" },
      { status: 500 }
    );
  }
}
