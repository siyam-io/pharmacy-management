import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { buildDailyTrend, computeTopMedicines } from "@/lib/analytics/dashboard-helpers";
import type { DashboardSummary } from "@/types/reports";

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const fourteenDaysAgo = new Date(startOfDay);
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
  const in30Days = new Date(now);
  in30Days.setDate(in30Days.getDate() + 30);

  const [
    monthlySales,
    trendSales,
    monthlyExpenses,
    trendExpenses,
    medicines,
    expiringBatches,
    recentSales,
  ] = await Promise.all([
    prisma.sale.findMany({
      where: { createdAt: { gte: startOfMonth }, orderStatus: { not: OrderStatus.CANCELLED } },
      include: { items: { include: { medicine: { select: { name: true } } } } },
    }),
    prisma.sale.findMany({
      where: { createdAt: { gte: fourteenDaysAgo }, orderStatus: { not: OrderStatus.CANCELLED } },
      include: { items: { include: { medicine: { select: { name: true } } } } },
    }),
    prisma.expense.findMany({ where: { expenseDate: { gte: startOfMonth } } }),
    prisma.expense.findMany({ where: { expenseDate: { gte: fourteenDaysAgo } } }),
    prisma.medicine.findMany({
      where: { isActive: true },
      select: {
        lowStockThreshold: true,
        batches: { where: { quantity: { gt: 0 }, expiryDate: { gt: now } }, select: { quantity: true } },
      },
    }),
    prisma.medicineBatch.findMany({
      where: { quantity: { gt: 0 }, expiryDate: { gt: now, lte: in30Days } },
      include: { medicine: { select: { name: true } } },
      orderBy: { expiryDate: "asc" },
      take: 5,
    }),
    prisma.sale.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true, invoiceNo: true, source: true, customerName: true,
        totalAmount: true, paymentStatus: true, createdAt: true,
      },
    }),
  ]);

  let todaySales = 0;
  let monthlyRevenue = 0;
  let monthlyCogs = 0;
  for (const s of monthlySales) {
    const amt = Number(s.totalAmount);
    monthlyRevenue += amt;
    if (s.createdAt >= startOfDay) todaySales += amt;
    for (const item of s.items) monthlyCogs += Number(item.costPrice) * item.quantity;
  }

  const totalMonthExp = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const lowStockCount = medicines.filter(
    (m) => m.batches.reduce((s, b) => s + b.quantity, 0) <= m.lowStockThreshold
  ).length;

  return {
    todaySales: Number(todaySales.toFixed(2)),
    monthlyRevenue: Number(monthlyRevenue.toFixed(2)),
    monthlyExpenses: Number(totalMonthExp.toFixed(2)),
    monthlyNetProfit: Number((monthlyRevenue - monthlyCogs - totalMonthExp).toFixed(2)),
    totalMedicines: medicines.length,
    lowStockCount,
    expiringSoonCount: expiringBatches.length,
    dailyTrend: buildDailyTrend(14, trendSales, trendExpenses),
    topMedicines: computeTopMedicines(monthlySales),
    expiringBatches: expiringBatches.map((b) => ({
      id: b.id, medicineName: b.medicine.name, batchNumber: b.batchNumber,
      expiryDate: b.expiryDate.toISOString(), quantity: b.quantity,
    })),
    recentSales: recentSales.map((s) => ({
      id: s.id, invoiceNo: s.invoiceNo, source: s.source,
      customerName: s.customerName ?? "Walk-in", totalAmount: Number(s.totalAmount),
      paymentStatus: s.paymentStatus, createdAt: s.createdAt.toISOString(),
    })),
  };
}
