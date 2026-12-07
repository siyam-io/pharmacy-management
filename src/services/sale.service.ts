import crypto from "node:crypto";
import { OrderStatus, PaymentMethod, PaymentStatus, type Prisma, SaleSource } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/lib/errors";
import { mapSale, SALE_INCLUDE } from "@/lib/mappers/sale.mapper";
import { deductStockFEFO } from "@/services/stock-deduction.service";
import type { PosSaleInput, SaleStatusUpdateInput } from "@/lib/validations/sale";
import type { PaginatedResult } from "@/types/pagination";
import type { SaleDTO } from "@/types/sales";

export interface SaleListQuery {
  search?: string;
  source?: SaleSource;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  page?: number;
  limit?: number;
}

function generateSaleInvoice(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `INV-${datePart}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function createPosSale(input: PosSaleInput, staffUserId: string): Promise<SaleDTO> {
  const created = await prisma.$transaction(async (tx) => {
    const setting = await tx.systemSetting.findFirst({ select: { taxRate: true } });
    const taxRate = setting ? Number(setting.taxRate) : 0;

    const { allocations, subtotal } = await deductStockFEFO(tx, input.items);
    const discount = Math.min(input.discount, subtotal);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Number(((taxable * taxRate) / 100).toFixed(2));
    const totalAmount = Number((taxable + tax).toFixed(2));

    return tx.sale.create({
      data: {
        invoiceNo: generateSaleInvoice(),
        source: SaleSource.POS,
        customerId: input.customerId || null,
        customerName: input.customerName || "Walk-in Customer",
        customerPhone: input.customerPhone || null,
        subtotal,
        discount,
        tax,
        totalAmount,
        paymentMethod: PaymentMethod.CASH,
        paymentStatus: PaymentStatus.PAID,
        orderStatus: OrderStatus.DELIVERED,
        processedById: staffUserId,
        items: { create: allocations },
      },
      include: SALE_INCLUDE,
    });
  });

  return mapSale(created);
}

export async function listSales(query: SaleListQuery = {}): Promise<PaginatedResult<SaleDTO>> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 15));
  const search = query.search?.trim();

  const where: Prisma.SaleWhereInput = {
    ...(query.source && { source: query.source }),
    ...(query.paymentMethod && { paymentMethod: query.paymentMethod }),
    ...(query.paymentStatus && { paymentStatus: query.paymentStatus }),
    ...(query.orderStatus && { orderStatus: query.orderStatus }),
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
    prisma.sale.findMany({
      where,
      include: SALE_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.sale.count({ where }),
  ]);

  return {
    items: items.map(mapSale),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getSaleById(id: string): Promise<SaleDTO | null> {
  const sale = await prisma.sale.findUnique({ where: { id }, include: SALE_INCLUDE });
  return sale ? mapSale(sale) : null;
}

export async function updateSaleStatus(id: string, input: SaleStatusUpdateInput): Promise<SaleDTO> {
  const existing = await prisma.sale.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ServiceError("Sale record not found", 404);

  const updated = await prisma.sale.update({
    where: { id },
    data: {
      ...(input.orderStatus && { orderStatus: input.orderStatus }),
      ...(input.paymentStatus && { paymentStatus: input.paymentStatus }),
    },
    include: SALE_INCLUDE,
  });
  return mapSale(updated);
}
