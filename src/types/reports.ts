import type { PaymentMethod, PaymentStatus, SaleSource } from "@prisma/client";
import type { PaginatedResult } from "@/types/pagination";

export interface DailyTrendPoint {
  date: string;
  sales: number;
  expenses: number;
  profit: number;
}

export interface TopMedicineStat {
  medicineId: string;
  name: string;
  unitsSold: number;
  revenue: number;
}

export interface AlertBatchItem {
  id: string;
  medicineName: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
}

export interface RecentSaleStat {
  id: string;
  invoiceNo: string;
  source: SaleSource;
  customerName: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface DashboardSummary {
  todaySales: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  monthlyNetProfit: number;
  totalMedicines: number;
  lowStockCount: number;
  expiringSoonCount: number;
  dailyTrend: DailyTrendPoint[];
  topMedicines: TopMedicineStat[];
  expiringBatches: AlertBatchItem[];
  recentSales: RecentSaleStat[];
}

export interface ProfitLossSummary {
  grossSales: number;
  cogs: number;
  grossProfit: number;
  totalPurchases: number;
  totalExpenses: number;
  netProfit: number;
}

export interface BreakdownStat {
  label: string;
  count: number;
  amount: number;
}

export interface ReportSaleRow {
  id: string;
  invoiceNo: string;
  source: SaleSource;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customerName: string;
  totalAmount: number;
  createdAt: string;
}

export interface ReportPurchaseRow {
  id: string;
  invoiceNo: string;
  supplierName: string;
  itemCount: number;
  totalAmount: number;
  purchaseDate: string;
}

export interface ReportExpenseRow {
  id: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
}

export interface ReportSummary {
  startDate: string;
  endDate: string;
  profitLoss: ProfitLossSummary;
  bySource: BreakdownStat[];
  byPaymentMethod: BreakdownStat[];
  sales: PaginatedResult<ReportSaleRow>;
  purchases: PaginatedResult<ReportPurchaseRow>;
  expenses: PaginatedResult<ReportExpenseRow>;
}
