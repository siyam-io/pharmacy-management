import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { type Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { CustomerCreateInput } from "@/lib/validations/customer";
import type { CustomerDTO } from "@/types/sales";

export async function listCustomers(search?: string): Promise<CustomerDTO[]> {
  const q = search?.trim();
  const where: Prisma.UserWhereInput = {
    role: Role.CUSTOMER,
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ],
    }),
  };

  const customers = await prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      address: true,
      isActive: true,
      createdAt: true,
      salesAsCustomer: { select: { totalAmount: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return customers.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    address: c.address,
    isActive: c.isActive,
    createdAt: c.createdAt.toISOString(),
    orderCount: c.salesAsCustomer.length,
    totalSpent: c.salesAsCustomer.reduce((sum, s) => sum + Number(s.totalAmount), 0),
  }));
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
    id: created.id,
    name: created.name,
    email: created.email,
    phone: created.phone,
    address: created.address,
    isActive: created.isActive,
    createdAt: created.createdAt.toISOString(),
    orderCount: 0,
    totalSpent: 0,
  };
}
