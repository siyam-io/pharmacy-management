import type { OrderStatus, PaymentMethod, PaymentStatus, SaleSource, UnitType } from "@prisma/client";

export interface PosCartItem {
  medicineId: string;
  name: string;
  unitType: UnitType;
  unitMode: UnitType;
  piecesPerStrip: number;
  unitPrice: number;
  stripPrice: number;
  availableStock: number;
  quantity: number;
}

export interface SaleItemDTO {
  id: string;
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNumber: string;
  unitMode: UnitType;
  piecesDeducted: number;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  subtotal: number;
}

export interface SaleDTO {
  id: string;
  invoiceNo: string;
  source: SaleSource;
  customerId: string | null;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  shippingAddress: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  deliveryZone: string | null;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  processedByName: string | null;
  createdAt: string;
  items: SaleItemDTO[];
}

export interface CustomerDTO {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export interface ExpenseDTO {
  id: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  note: string | null;
  recordedByName: string;
}
