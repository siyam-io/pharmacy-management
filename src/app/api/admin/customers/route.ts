import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import { parsePaginationParams } from "@/lib/pagination";
import { customerCreateSchema } from "@/lib/validations/customer";
import { createCustomer, listCustomers } from "@/services/customer.service";

export async function GET(request: Request) {
  const auth = await requireRole([Role.ADMIN, Role.PHARMACIST, Role.STAFF]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const { page, limit } = parsePaginationParams(searchParams, 15);
  const data = await listCustomers({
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
    const parsed = customerCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid customer data" },
        { status: 400 }
      );
    }

    const customer = await createCustomer(parsed.data);
    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 });
  }
}
