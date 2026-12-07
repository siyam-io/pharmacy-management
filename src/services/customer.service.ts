import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { OrderStatus, type Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { CustomerCreateInput, CustomerUpdateInput } from "@/lib/validations/customer";
import type { PaginatedResult } from "@/types/pagination";
import type { CustomerDTO } from "@/types/sales";

export async function listCustomers(
  query: { search?: string; page?: number; limit?: number } = {}
): Promise<PaginatedResult<CustomerDTO>> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 15));
  const q = query.search?.trim();

  const where: Prisma.UserWhereInput = {
    role: Role.CUSTOMER,
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { address: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const [customers, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, phone: true, address: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  const customerIds = customers.map((c) => c.id);
  const stats = customerIds.length
    ? await prisma.sale.groupBy({
        by: ["customerId"],
        where: { customerId: { in: customerIds }, orderStatus: { not: OrderStatus.CANCELLED } },
        _count: { _all: true },
        _sum: { totalAmount: true },
      })
    : [];

  const statsMap = new Map(stats.map((s) => [s.customerId, { count: s._count._all, total: Number(s._sum.totalAmount ?? 0) }]));

  return {
    items: customers.map((c) => {
      const st = statsMap.get(c.id);
      return {
        id: c.id, name: c.name, email: c.email, phone: c.phone, address: c.address,
        isActive: c.isActive, createdAt: c.createdAt.toISOString(),
        orderCount: st?.count ?? 0, totalSpent: st?.total ?? 0,
      };
    }),
    total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function createCustomer(input: CustomerCreateInput): Promise<CustomerDTO> {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw new ServiceError("A user with this email already exists", 409);

  const rawPassword = input.password || crypto.randomBytes(8).toString("hex");
  const passwordHash = await bcrypt.hash(rawPassword, 12);

  const created = await prisma.user.create({
    data: {
      name: input.name,
      email,
      phone: input.phone || null,
      address: input.address || null,
      passwordHash,
      role: Role.CUSTOMER,
      isActive: true,
    },
  });

  return {
    id: created.id, name: created.name, email: created.email,
    phone: created.phone, address: created.address, isActive: created.isActive,
    createdAt: created.createdAt.toISOString(), orderCount: 0, totalSpent: 0,
  };
}

export async function updateCustomer(id: string, input: CustomerUpdateInput): Promise<void> {
  const existing = await prisma.user.findFirst({ where: { id, role: Role.CUSTOMER }, select: { id: true } });
  if (!existing) throw new ServiceError("Customer not found", 404);

  await prisma.user.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.phone !== undefined && { phone: input.phone || null }),
      ...(input.address !== undefined && { address: input.address || null }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
  });
}

export async function deleteCustomer(id: string): Promise<void> {
  const existing = await prisma.user.findFirst({
    where: { id, role: Role.CUSTOMER },
    select: { id: true, _count: { select: { salesAsCustomer: true } } },
  });
  if (!existing) throw new ServiceError("Customer not found", 404);
  if (existing._count.salesAsCustomer > 0) {
    throw new ServiceError("Customer has linked sales. Block the account instead of deleting.", 409);
  }
  await prisma.user.delete({ where: { id } });
}
