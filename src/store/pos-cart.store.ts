import { create } from "zustand";
import type { MedicineDTO } from "@/types/inventory";
import type { PosCartItem } from "@/types/sales";

interface PosCartState {
  items: PosCartItem[];
  discount: number;
  customerId: string;
  customerName: string;
  customerPhone: string;
  addItem: (medicine: MedicineDTO) => void;
  updateQuantity: (medicineId: string, quantity: number) => void;
  removeItem: (medicineId: string) => void;
  setDiscount: (discount: number) => void;
  setCustomer: (info: { customerId?: string; customerName?: string; customerPhone?: string }) => void;
  clearCart: () => void;
  getSubtotal: () => number;
}

export const usePosCartStore = create<PosCartState>((set, get) => ({
  items: [],
  discount: 0,
  customerId: "",
  customerName: "",
  customerPhone: "",

  addItem: (medicine) => {
    if (medicine.availableStock <= 0) return;
    set((state) => {
      const existing = state.items.find((i) => i.medicineId === medicine.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + 1, medicine.availableStock);
        return {
          items: state.items.map((i) =>
            i.medicineId === medicine.id ? { ...i, quantity: nextQty } : i
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            medicineId: medicine.id,
            name: medicine.name,
            unitType: medicine.unitType,
            unitPrice: medicine.sellingPrice,
            availableStock: medicine.availableStock,
            quantity: 1,
          },
        ],
      };
    });
  },

  updateQuantity: (medicineId, quantity) => {
    set((state) => ({
      items: state.items
        .map((i) =>
          i.medicineId === medicineId
            ? { ...i, quantity: Math.min(Math.max(0, quantity), i.availableStock) }
            : i
        )
        .filter((i) => i.quantity > 0),
    }));
  },

  removeItem: (medicineId) => {
    set((state) => ({
      items: state.items.filter((i) => i.medicineId !== medicineId),
    }));
  },

  setDiscount: (discount) => set({ discount: Math.max(0, discount) }),

  setCustomer: (info) =>
    set((state) => ({
      customerId: info.customerId ?? state.customerId,
      customerName: info.customerName ?? state.customerName,
      customerPhone: info.customerPhone ?? state.customerPhone,
    })),

  clearCart: () =>
    set({ items: [], discount: 0, customerId: "", customerName: "", customerPhone: "" }),

  getSubtotal: () =>
    get().items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
}));
