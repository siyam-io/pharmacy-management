import { create } from "zustand";
import type { UnitType } from "@prisma/client";
import type { MedicineDTO } from "@/types/inventory";
import type { PosCartItem, SaleDTO } from "@/types/sales";

interface PosCartState {
  items: PosCartItem[];
  discount: number;
  customerId: string;
  customerName: string;
  customerPhone: string;
  addItem: (medicine: MedicineDTO, unitMode?: UnitType) => void;
  setUnitMode: (medicineId: string, fromMode: UnitType, toMode: UnitType) => void;
  updateQuantity: (medicineId: string, unitMode: UnitType, quantity: number) => void;
  removeItem: (medicineId: string, unitMode: UnitType) => void;
  setDiscount: (discount: number) => void;
  setCustomer: (info: { customerId?: string; customerName?: string; customerPhone?: string }) => void;
  loadFromSale: (sale: SaleDTO, medicines: MedicineDTO[]) => void;
  clearCart: () => void;
  getSubtotal: () => number;
}

function otherPiecesUsed(items: PosCartItem[], medicineId: string, unitMode: UnitType): number {
  return items
    .filter((i) => i.medicineId === medicineId && i.unitMode !== unitMode)
    .reduce((sum, i) => sum + i.quantity * (i.unitMode === "STRIP" ? i.piecesPerStrip : 1), 0);
}

export const usePosCartStore = create<PosCartState>((set, get) => ({
  items: [],
  discount: 0,
  customerId: "",
  customerName: "",
  customerPhone: "",

  addItem: (medicine, requestedMode) => {
    if (medicine.availableStock <= 0) return;
    const pps = Math.max(1, medicine.piecesPerStrip);
    const canSplit = medicine.unitType === "STRIP" && pps > 1;
    const mode: UnitType = canSplit ? (requestedMode ?? "STRIP") : "PIECE";
    const unitPrice = mode === "STRIP" ? medicine.sellingPrice : Number((medicine.sellingPrice / pps).toFixed(2));
    const perUnitPcs = mode === "STRIP" ? pps : 1;

    set((state) => {
      const otherPcs = otherPiecesUsed(state.items, medicine.id, mode);
      const maxUnits = Math.floor(Math.max(0, medicine.availableStock - otherPcs) / perUnitPcs);
      if (maxUnits <= 0) return state;

      const existing = state.items.find((i) => i.medicineId === medicine.id && i.unitMode === mode);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.medicineId === medicine.id && i.unitMode === mode
              ? { ...i, quantity: Math.min(i.quantity + 1, maxUnits) }
              : i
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
            unitMode: mode,
            piecesPerStrip: pps,
            unitPrice,
            stripPrice: medicine.sellingPrice,
            availableStock: medicine.availableStock,
            quantity: 1,
          },
        ],
      };
    });
  },

  setUnitMode: (medicineId, fromMode, toMode) => {
    if (fromMode === toMode) return;
    set((state) => {
      const source = state.items.find((i) => i.medicineId === medicineId && i.unitMode === fromMode);
      if (!source || source.unitType === "PIECE" || source.piecesPerStrip <= 1) return state;

      const unitPrice = toMode === "STRIP" ? source.stripPrice : Number((source.stripPrice / source.piecesPerStrip).toFixed(2));
      const perUnitPcs = toMode === "STRIP" ? source.piecesPerStrip : 1;
      const targetExists = state.items.find((i) => i.medicineId === medicineId && i.unitMode === toMode);

      if (targetExists) {
        const maxUnits = Math.max(1, Math.floor(source.availableStock / perUnitPcs));
        const mergedQty = Math.min(maxUnits, targetExists.quantity + (toMode === "STRIP" ? 1 : source.quantity * source.piecesPerStrip));
        return {
          items: state.items
            .filter((i) => !(i.medicineId === medicineId && i.unitMode === fromMode))
            .map((i) => (i.medicineId === medicineId && i.unitMode === toMode ? { ...i, quantity: mergedQty } : i)),
        };
      }

      const maxUnits = Math.max(1, Math.floor(source.availableStock / perUnitPcs));
      return {
        items: state.items.map((i) =>
          i.medicineId === medicineId && i.unitMode === fromMode
            ? { ...i, unitMode: toMode, unitPrice, quantity: Math.min(i.quantity, maxUnits) }
            : i
        ),
      };
    });
  },

  updateQuantity: (medicineId, unitMode, quantity) => {
    set((state) => {
      const otherPcs = otherPiecesUsed(state.items, medicineId, unitMode);
      return {
        items: state.items
          .map((i) => {
            if (i.medicineId !== medicineId || i.unitMode !== unitMode) return i;
            const perUnitPcs = i.unitMode === "STRIP" ? i.piecesPerStrip : 1;
            const maxUnits = Math.floor(Math.max(0, i.availableStock - otherPcs) / perUnitPcs);
            return { ...i, quantity: Math.min(Math.max(0, quantity), maxUnits) };
          })
          .filter((i) => i.quantity > 0),
      };
    });
  },

  removeItem: (medicineId, unitMode) => {
    set((state) => ({
      items: state.items.filter((i) => !(i.medicineId === medicineId && i.unitMode === unitMode)),
    }));
  },

  setDiscount: (discount) => set({ discount: Math.max(0, discount) }),

  setCustomer: (info) =>
    set((state) => ({
      customerId: info.customerId ?? state.customerId,
      customerName: info.customerName ?? state.customerName,
      customerPhone: info.customerPhone ?? state.customerPhone,
    })),

  loadFromSale: (sale, medicines) => {
    const medMap = new Map(medicines.map((m) => [m.id, m]));
    const loaded: PosCartItem[] = sale.items.map((it) => {
      const med = medMap.get(it.medicineId);
      const pps = Math.max(1, med?.piecesPerStrip ?? 1);
      return {
        medicineId: it.medicineId,
        name: it.medicineName,
        unitType: med?.unitType ?? it.unitMode,
        unitMode: it.unitMode,
        piecesPerStrip: pps,
        unitPrice: it.unitPrice,
        stripPrice: med?.sellingPrice ?? it.unitPrice * (it.unitMode === "PIECE" ? pps : 1),
        availableStock: (med?.availableStock ?? 0) + it.piecesDeducted,
        quantity: it.quantity,
      };
    });
    set({
      items: loaded,
      discount: sale.discount,
      customerId: sale.customerId ?? "",
      customerName: sale.customerName ?? "",
      customerPhone: sale.customerPhone ?? "",
    });
  },

  clearCart: () => set({ items: [], discount: 0, customerId: "", customerName: "", customerPhone: "" }),

  getSubtotal: () => get().items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
}));
