import type { UnitType } from "@prisma/client";

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  _count: { medicines: number };
}

export interface MedicineDTO {
  id: string;
  name: string;
  genericName: string;
  slug: string;
  manufacturer: string;
  sku: string;
  description: string | null;
  unitType: UnitType;
  piecesPerStrip: number;
  sellingPrice: number;
  imageUrl: string | null;
  lowStockThreshold: number;
  isActive: boolean;
  categoryId: string;
  categoryName: string;
  availableStock: number;
  nearestExpiry: string | null;
}

export interface BatchDTO {
  id: string;
  medicineId: string;
  medicineName: string;
  medicineSku: string;
  lowStockThreshold: number;
  supplierId: string | null;
  supplierName: string | null;
  batchNumber: string;
  expiryDate: string;
  purchasePrice: number;
  initialQuantity: number;
  quantity: number;
  receivedAt: string;
}

export interface SupplierDTO {
  id: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  _count?: { purchases: number };
}

export interface PurchaseDTO {
  id: string;
  invoiceNo: string;
  supplierId: string;
  supplierName: string;
  totalAmount: number;
  note: string | null;
  purchaseDate: string;
  createdByName: string;
  itemCount: number;
}
