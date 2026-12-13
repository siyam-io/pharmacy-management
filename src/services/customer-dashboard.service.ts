import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface CustomerDashboardOrder {
  id: string;
  invoiceNo: string;
  totalAmount: number;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  itemCount: number;
  createdAt: string;
}

export interface CustomerDashboardSummary {
  totalOrders: number;
  totalSpent: number;
  activeOrders: number;
  deliveredOrders: number;
  recentOrders: CustomerDashboardOrder[];
}

export async function getCustomerDashboard(
  customerId: string
): Promise<CustomerDashboardSummary> {
  const [nonCancelledAgg, activeCount, deliveredCount, recentRows] =
    await Promise.all([
      prisma.sale.aggregate({
        where: { customerId, orderStatus: { not: OrderStatus.CANCELLED } },
        _count: { _all: true },
        _sum: { totalAmount: true },
      }),
      prisma.sale.count({
        where: {
          customerId,
          orderStatus: {
            in: [
              OrderStatus.PENDING,
              OrderStatus.CONFIRMED,
              OrderStatus.PROCESSING,
            ],
          },
        },
      }),
      prisma.sale.count({
        where: { customerId, orderStatus: OrderStatus.DELIVERED },
      }),
      prisma.sale.findMany({
        where: { customerId },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          invoiceNo: true,
          totalAmount: true,
          orderStatus: true,
          paymentMethod: true,
          paymentStatus: true,
          createdAt: true,
          _count: { select: { items: true } },
        },
      }),
    ]);

  return {
    totalOrders: nonCancelledAgg._count._all,
    totalSpent: Number(nonCancelledAgg._sum.totalAmount ?? 0),
    activeOrders: activeCount,
    deliveredOrders: deliveredCount,
    recentOrders: recentRows.map((row) => ({
      id: row.id,
      invoiceNo: row.invoiceNo,
      totalAmount: Number(row.totalAmount),
      orderStatus: row.orderStatus,
      paymentMethod: row.paymentMethod,
      paymentStatus: row.paymentStatus,
      itemCount: row._count.items,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}
