import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UnitType } from "@prisma/client";
import type { MedicineDTO } from "@/types/inventory";

export interface ShopCartItem {
  medicineId: string;
  slug: string;
  name: string;
  genericName: string;
  imageUrl: string | null;
  unitType: UnitType;
  unitPrice: number;
  availableStock: number;
  quantity: number;
}

interface ShopCartState {
  items: ShopCartItem[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (medicine: MedicineDTO, qty?: number) => void;
  updateQuantity: (medicineId: string, quantity: number) => void;
  removeItem: (medicineId: string) => void;
  clearCart: () => void;
}

export const useShopCartStore = create<ShopCartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      setOpen: (open) => set({ isOpen: open }),

      addItem: (medicine, qty = 1) => {
        if (medicine.availableStock <= 0) return;
        set((state) => {
          const existing = state.items.find((i) => i.medicineId === medicine.id);
          if (existing) {
            const nextQty = Math.min(existing.quantity + qty, medicine.availableStock);
            return {
              isOpen: true,
              items: state.items.map((i) =>
                i.medicineId === medicine.id ? { ...i, quantity: nextQty } : i
              ),
            };
          }
          return {
            isOpen: true,
            items: [
              ...state.items,
              {
                medicineId: medicine.id,
                slug: medicine.slug,
                name: medicine.name,
                genericName: medicine.genericName,
                imageUrl: medicine.imageUrl,
                unitType: medicine.unitType,
                unitPrice: medicine.sellingPrice,
                availableStock: medicine.availableStock,
                quantity: Math.min(Math.max(1, qty), medicine.availableStock),
              },
            ],
          };
        });
      },

      updateQuantity: (medicineId, quantity) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.medicineId === medicineId
              ? { ...i, quantity: Math.min(Math.max(1, quantity), i.availableStock) }
              : i
          ),
        }));
      },

      removeItem: (medicineId) => {
        set((state) => ({
          items: state.items.filter((i) => i.medicineId !== medicineId),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "pharma-shop-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
