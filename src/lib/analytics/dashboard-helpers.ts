import type { DailyTrendPoint, TopMedicineStat } from "@/types/reports";

export interface SaleTrendInput {
  createdAt: Date;
  totalAmount: unknown;
  items: {
    medicineId: string;
    quantity: number;
    costPrice: unknown;
    subtotal: unknown;
    medicine: { name: string };
  }[];
}

export interface ExpenseTrendInput {
  expenseDate: Date;
  amount: unknown;
}

export function buildDailyTrend(
  days: number,
  sales: SaleTrendInput[],
  expenses: ExpenseTrendInput[]
): DailyTrendPoint[] {
  const now = new Date();
  const map = new Map<string, { sales: number; cogs: number; expenses: number }>();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    map.set(key, { sales: 0, cogs: 0, expenses: 0 });
  }

  for (const s of sales) {
    const key = s.createdAt.toISOString().slice(0, 10);
    const bucket = map.get(key);
    if (!bucket) continue;
    bucket.sales += Number(s.totalAmount);
    for (const item of s.items) {
      bucket.cogs += Number(item.costPrice) * item.quantity;
    }
  }

  for (const e of expenses) {
    const key = e.expenseDate.toISOString().slice(0, 10);
    const bucket = map.get(key);
    if (bucket) bucket.expenses += Number(e.amount);
  }

  return Array.from(map.entries()).map(([date, val]) => ({
    date: date.slice(5),
    sales: Number(val.sales.toFixed(2)),
    expenses: Number(val.expenses.toFixed(2)),
    profit: Number((val.sales - val.cogs - val.expenses).toFixed(2)),
  }));
}

export function computeTopMedicines(sales: SaleTrendInput[]): TopMedicineStat[] {
  const map = new Map<string, TopMedicineStat>();
  for (const s of sales) {
    for (const item of s.items) {
      const existing = map.get(item.medicineId) ?? {
        medicineId: item.medicineId,
        name: item.medicine.name,
        unitsSold: 0,
        revenue: 0,
      };
      existing.unitsSold += item.quantity;
      existing.revenue = Number((existing.revenue + Number(item.subtotal)).toFixed(2));
      map.set(item.medicineId, existing);
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
    .slice(0, 5);
}
