import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SAFE_USER_SELECT } from "@/lib/auth";
import { ServiceError } from "@/lib/errors";
import type { StaffCreateInput, StaffUpdateInput } from "@/lib/validations/auth";
import type { SafeUser } from "@/types/auth";
import type { PaginatedResult } from "@/types/pagination";

const STAFF_ROLES: Role[] = [Role.ADMIN, Role.PHARMACIST, Role.STAFF];
export { ServiceError as StaffServiceError };

export async function listStaff(
  query: { search?: string; page?: number; limit?: number } = {}
): Promise<PaginatedResult<SafeUser>> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 15));
  const q = query.search?.trim();

  const where: Prisma.UserWhereInput = {
    role: { in: STAFF_ROLES },
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({ where, select: SAFE_USER_SELECT, orderBy: [{ role: "asc" }, { createdAt: "desc" }], skip: (page - 1) * limit, take: limit }),
    prisma.user.count({ where }),
  ]);

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function createStaff(input: StaffCreateInput): Promise<SafeUser> {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw new ServiceError("A user with this email already exists", 409);

  const passwordHash = await bcrypt.hash(input.password, 12);
  return prisma.user.create({
    data: {
      name: input.name,
      email,
      phone: input.phone || null,
      address: input.address || null,
      passwordHash,
      role: input.role,
      isActive: input.isActive,
    },
    select: SAFE_USER_SELECT,
  });
}

export async function updateStaff(
  id: string,
  input: StaffUpdateInput,
  actorId: string
): Promise<SafeUser> {
  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target || !STAFF_ROLES.includes(target.role)) {
    throw new ServiceError("Staff member not found", 404);
  }
  if (id === actorId && input.isActive === false) {
    throw new ServiceError("You cannot deactivate your own account", 400);
  }

  const passwordHash = input.password ? await bcrypt.hash(input.password, 12) : undefined;
  return prisma.user.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.phone !== undefined && { phone: input.phone || null }),
      ...(input.address !== undefined && { address: input.address || null }),
      ...(input.role !== undefined && { role: input.role }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
      ...(passwordHash && { passwordHash }),
    },
    select: SAFE_USER_SELECT,
  });
}

export async function deleteStaff(id: string, actorId: string): Promise<void> {
  if (id === actorId) throw new ServiceError("You cannot delete your own account", 400);

  const target = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      role: true,
      _count: { select: { purchasesCreated: true, salesProcessed: true, expensesRecorded: true } },
    },
  });
  if (!target || !STAFF_ROLES.includes(target.role)) {
    throw new ServiceError("Staff member not found", 404);
  }

  const hasRecords =
    target._count.purchasesCreated > 0 ||
    target._count.salesProcessed > 0 ||
    target._count.expensesRecorded > 0;

  if (hasRecords) {
    await prisma.user.update({ where: { id }, data: { isActive: false } });
    return;
  }
  await prisma.user.delete({ where: { id } });
}
