import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface StaffRecentSale {
  id: string;
  invoiceNo: string;
  customerName: string;
  totalAmount: number;
  paymentMethod: string;
  orderStatus: string;
  createdAt: string;
}

export interface StaffPerformanceSummary {
  todaySalesCount: number;
  todaySalesTotal: number;
  monthSalesCount: number;
  monthSalesTotal: number;
  allTimeSalesCount: number;
  allTimeSalesTotal: number;
  averageOrderValue: number;
  recentSales: StaffRecentSale[];
}

export async function getStaffPerformance(
  staffUserId: string
): Promise<StaffPerformanceSummary> {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const baseWhere = {
    processedById: staffUserId,
    orderStatus: { not: OrderStatus.CANCELLED },
  };

  const [todayAgg, monthAgg, allAgg, recentRows] = await Promise.all([
    prisma.sale.aggregate({
      where: { ...baseWhere, createdAt: { gte: startOfDay } },
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.sale.aggregate({
      where: { ...baseWhere, createdAt: { gte: startOfMonth } },
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.sale.aggregate({
      where: baseWhere,
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.sale.findMany({
      where: { processedById: staffUserId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        invoiceNo: true,
        customerName: true,
        totalAmount: true,
        paymentMethod: true,
        orderStatus: true,
        createdAt: true,
      },
    }),
  ]);

  const allCount = allAgg._count._all;
  const allTotal = Number(allAgg._sum.totalAmount ?? 0);

  return {
    todaySalesCount: todayAgg._count._all,
    todaySalesTotal: Number(todayAgg._sum.totalAmount ?? 0),
    monthSalesCount: monthAgg._count._all,
    monthSalesTotal: Number(monthAgg._sum.totalAmount ?? 0),
    allTimeSalesCount: allCount,
    allTimeSalesTotal: allTotal,
    averageOrderValue: allCount > 0 ? Number((allTotal / allCount).toFixed(2)) : 0,
    recentSales: recentRows.map((row) => ({
      id: row.id,
      invoiceNo: row.invoiceNo,
      customerName: row.customerName ?? "Walk-in Customer",
      totalAmount: Number(row.totalAmount),
      paymentMethod: row.paymentMethod,
      orderStatus: row.orderStatus,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}
