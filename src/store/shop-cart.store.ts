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
  unitMode: UnitType;
  piecesPerStrip: number;
  unitPrice: number;
  stripPrice?: number;
  availableStock: number;
  quantity: number;
}

interface ShopCartState {
  items: ShopCartItem[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (medicine: MedicineDTO, qty?: number, unitMode?: UnitType) => void;
  setUnitMode: (medicineId: string, fromMode: UnitType, toMode: UnitType) => void;
  updateQuantity: (medicineId: string, unitMode: UnitType, quantity: number) => void;
  removeItem: (medicineId: string, unitMode: UnitType) => void;
  clearCart: () => void;
}

function getOtherPiecesUsed(items: ShopCartItem[], medicineId: string, unitMode: UnitType): number {
  return items
    .filter((i) => i.medicineId === medicineId && i.unitMode !== unitMode)
    .reduce((sum, i) => sum + i.quantity * (i.unitMode === "STRIP" ? i.piecesPerStrip : 1), 0);
}

export const useShopCartStore = create<ShopCartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      setOpen: (open) => set({ isOpen: open }),

      addItem: (medicine, qty = 1, requestedMode) => {
        if (medicine.availableStock <= 0) return;
        const pps = Math.max(1, Number(medicine.piecesPerStrip) || 1);
        const mode: UnitType = medicine.unitType === "PIECE" || pps <= 1 ? "PIECE" : (requestedMode ?? "STRIP");
        const perUnitPcs = mode === "STRIP" ? pps : 1;
        const basePrice = Number(medicine.sellingPrice) || 0;
        const unitPrice = mode === "STRIP" ? basePrice : Number((basePrice / pps).toFixed(2));

        set((state) => {
          const otherPcs = getOtherPiecesUsed(state.items, medicine.id, mode);
          const maxUnits = Math.floor(Math.max(0, medicine.availableStock - otherPcs) / perUnitPcs);
          if (maxUnits <= 0) return state;

          const existing = state.items.find((i) => i.medicineId === medicine.id && i.unitMode === mode);
          if (existing) {
            return {
              isOpen: true,
              items: state.items.map((i) =>
                i.medicineId === medicine.id && i.unitMode === mode
                  ? { ...i, quantity: Math.min(i.quantity + qty, maxUnits) }
                  : i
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
                unitMode: mode,
                piecesPerStrip: pps,
                unitPrice,
                stripPrice: medicine.sellingPrice,
                availableStock: medicine.availableStock,
                quantity: Math.min(Math.max(1, qty), maxUnits),
              },
            ],
          };
        });
      },

      setUnitMode: (medicineId, fromMode, toMode) => {
        if (fromMode === toMode) return;
        set((state) => {
          const src = state.items.find((i) => i.medicineId === medicineId && i.unitMode === fromMode);
          if (!src || src.unitType === "PIECE" || src.piecesPerStrip <= 1) return state;
          const stripPrice = src.stripPrice ?? (src.unitMode === "STRIP" ? src.unitPrice : Number((src.unitPrice * src.piecesPerStrip).toFixed(2)));
          const unitPrice = toMode === "STRIP" ? stripPrice : Number((stripPrice / src.piecesPerStrip).toFixed(2));
          const perUnitPcs = toMode === "STRIP" ? src.piecesPerStrip : 1;
          const target = state.items.find((i) => i.medicineId === medicineId && i.unitMode === toMode);
          const maxUnits = Math.max(1, Math.floor(src.availableStock / perUnitPcs));
          if (target) {
            const mergedQty = Math.min(maxUnits, target.quantity + (toMode === "STRIP" ? 1 : src.quantity * src.piecesPerStrip));
            return {
              items: state.items
                .filter((i) => !(i.medicineId === medicineId && i.unitMode === fromMode))
                .map((i) => (i.medicineId === medicineId && i.unitMode === toMode ? { ...i, quantity: mergedQty } : i)),
            };
          }
          return {
            items: state.items.map((i) =>
              i.medicineId === medicineId && i.unitMode === fromMode
                ? { ...i, unitMode: toMode, unitPrice, stripPrice, quantity: Math.min(i.quantity, maxUnits) }
                : i
            ),
          };
        });
      },

      updateQuantity: (medicineId, unitMode, quantity) => {
        set((state) => {
          const otherPcs = getOtherPiecesUsed(state.items, medicineId, unitMode);
          return {
            items: state.items.map((i) => {
              if (i.medicineId !== medicineId || i.unitMode !== unitMode) return i;
              const perUnitPcs = unitMode === "STRIP" ? i.piecesPerStrip : 1;
              const maxUnits = Math.max(1, Math.floor(Math.max(0, i.availableStock - otherPcs) / perUnitPcs));
              return { ...i, quantity: Math.min(Math.max(1, quantity), maxUnits) };
            }),
          };
        });
      },

      removeItem: (medicineId, unitMode) => {
        set((state) => ({
          items: state.items.filter((i) => !(i.medicineId === medicineId && i.unitMode === unitMode)),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    { name: "pharma-shop-cart", partialize: (state) => ({ items: state.items }) }
  )
);
