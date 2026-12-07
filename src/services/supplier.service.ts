import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import type { SupplierInput } from "@/lib/validations/purchase";
import type { SupplierDTO } from "@/types/inventory";

export async function listSuppliers(): Promise<SupplierDTO[]> {
  return prisma.supplier.findMany({
    select: {
      id: true,
      name: true,
      contactPerson: true,
      phone: true,
      email: true,
      address: true,
      _count: { select: { purchases: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function createSupplier(input: SupplierInput): Promise<SupplierDTO> {
  const existing = await prisma.supplier.findUnique({
    where: { name: input.name },
    select: { id: true },
  });
  if (existing) {
    throw new ServiceError("A supplier with this name already exists", 409);
  }

  return prisma.supplier.create({
    data: {
      name: input.name,
      contactPerson: input.contactPerson || null,
      phone: input.phone || null,
      email: input.email || null,
      address: input.address || null,
    },
    select: {
      id: true,
      name: true,
      contactPerson: true,
      phone: true,
      email: true,
      address: true,
      _count: { select: { purchases: true } },
    },
  });
}
