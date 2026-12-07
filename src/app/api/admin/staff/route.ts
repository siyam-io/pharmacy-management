import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { staffCreateSchema } from "@/lib/validations/auth";
import { logActivity } from "@/services/audit.service";
import {
  createStaff,
  listStaff,
  StaffServiceError,
} from "@/services/staff.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const result = await listStaff({
    search: searchParams.get("search") ?? undefined,
    page: Number(searchParams.get("page") ?? 1),
    limit: Number(searchParams.get("limit") ?? 15),
  });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const auth = await requireRole([Role.ADMIN]);
  if (auth.error) return auth.error;

  try {
    const body: unknown = await request.json();
    const parsed = staffCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid staff data" },
        { status: 400 }
      );
    }

    const member = await createStaff(parsed.data);
    await logActivity({
      actor: auth.user,
      action: "STAFF_CREATE",
      entity: "Staff",
      entityId: member.id,
      summary: `${auth.user.name} created staff ${member.name} (${member.role})`,
      request,
    });
    return NextResponse.json({ staff: member }, { status: 201 });
  } catch (error) {
    if (error instanceof StaffServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Failed to create staff member" },
      { status: 500 }
    );
  }
}
