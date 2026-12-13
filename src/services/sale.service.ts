import crypto from "node:crypto";
import { OrderStatus, PaymentMethod, PaymentStatus, type Prisma, SaleSource } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import { mapSale, SALE_INCLUDE } from "@/lib/mappers/sale.mapper";
import { deductStockFEFO, restoreStockFromSale } from "@/services/stock-deduction.service";
import type { PosSaleInput, SaleUpdateInput } from "@/lib/validations/sale";
import type { PaginatedResult } from "@/types/pagination";
import type { SaleDTO } from "@/types/sales";

function generateSaleInvoice(): string {
  return `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function createPosSale(input: PosSaleInput, staffUserId: string): Promise<SaleDTO> {
  const created = await prisma.$transaction(async (tx) => {
    const setting = await tx.systemSetting.findFirst({ select: { taxRate: true } });
    const taxRate = setting ? Number(setting.taxRate) : 0;
    const { allocations, subtotal } = await deductStockFEFO(tx, input.items);
    const discount = Math.min(input.discount, subtotal);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Number(((taxable * taxRate) / 100).toFixed(2));
    return tx.sale.create({
      data: {
        invoiceNo: generateSaleInvoice(), source: SaleSource.POS,
        customerId: input.customerId || null, customerName: input.customerName || "Walk-in Customer",
        customerPhone: input.customerPhone || null, subtotal, discount, tax,
        totalAmount: Number((taxable + tax).toFixed(2)), paymentMethod: PaymentMethod.CASH,
        paymentStatus: PaymentStatus.PAID, orderStatus: OrderStatus.DELIVERED,
        processedById: staffUserId, items: { create: allocations },
      },
      include: SALE_INCLUDE,
    });
  }, { maxWait: 10000, timeout: 15000 });
  return mapSale(created);
}

export async function listSales(query: {
  search?: string;
  source?: SaleSource;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  processedById?: string;
  page?: number;
  limit?: number;
} = {}): Promise<PaginatedResult<SaleDTO>> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 15));
  const search = query.search?.trim();

  const where: Prisma.SaleWhereInput = {
    ...(query.source && { source: query.source }),
    ...(query.paymentMethod && { paymentMethod: query.paymentMethod }),
    ...(query.paymentStatus && { paymentStatus: query.paymentStatus }),
    ...(query.orderStatus && { orderStatus: query.orderStatus }),
    ...(query.processedById && { processedById: query.processedById }),
    ...(search && {
      OR: [
        { invoiceNo: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerPhone: { contains: search, mode: "insensitive" } },
        { customerEmail: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.sale.findMany({ where, include: SALE_INCLUDE, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
    prisma.sale.count({ where }),
  ]);

  return { items: items.map(mapSale), total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getSaleById(id: string): Promise<SaleDTO | null> {
  const sale = await prisma.sale.findUnique({ where: { id }, include: SALE_INCLUDE });
  return sale ? mapSale(sale) : null;
}

export async function updateSaleStatus(id: string, input: SaleUpdateInput): Promise<SaleDTO> {
  const existing = await prisma.sale.findUnique({ where: { id }, select: { id: true, orderStatus: true } });
  if (!existing) throw new ServiceError("Sale record not found", 404);

  const updated = await prisma.$transaction(async (tx) => {
    if (input.orderStatus === OrderStatus.CANCELLED && existing.orderStatus !== OrderStatus.CANCELLED) {
      await restoreStockFromSale(tx, id);
    }
    return tx.sale.update({
      where: { id },
      data: {
        ...(input.customerName !== undefined && { customerName: input.customerName || "Walk-in Customer" }),
        ...(input.customerPhone !== undefined && { customerPhone: input.customerPhone || null }),
        ...(input.customerEmail !== undefined && { customerEmail: input.customerEmail || null }),
        ...(input.shippingAddress !== undefined && { shippingAddress: input.shippingAddress || null }),
        ...(input.orderStatus && { orderStatus: input.orderStatus }),
        ...(input.paymentStatus && { paymentStatus: input.paymentStatus }),
      },
      include: SALE_INCLUDE,
    });
  });
  return mapSale(updated);
}

export async function deleteSale(id: string): Promise<void> {
  const existing = await prisma.sale.findUnique({ where: { id }, select: { id: true, orderStatus: true } });
  if (!existing) throw new ServiceError("Sale record not found", 404);

  await prisma.$transaction(async (tx) => {
    if (existing.orderStatus !== OrderStatus.CANCELLED) {
      await restoreStockFromSale(tx, id);
    }
    await tx.sale.delete({ where: { id } });
  });
}
