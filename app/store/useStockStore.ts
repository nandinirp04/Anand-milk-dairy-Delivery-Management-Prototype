"use client";

import { create } from "zustand";

export type StockItem = {
  itemId: string;
  name: string;
  unit: string;
  quantity: number;
  reorderLevel: number;
};

type StockStore = {
  items: StockItem[];
  addItem: (item: Omit<StockItem, "itemId">) => void;
  updateItem: (itemId: string, updates: Omit<StockItem, "itemId">) => void;
  deleteItem: (itemId: string) => void;
};

const stockSeed: StockItem[] = [
  { itemId: "stock-1", name: "Milk Packet", unit: "crates", quantity: 120, reorderLevel: 40 },
  { itemId: "stock-2", name: "Curd", unit: "trays", quantity: 55, reorderLevel: 20 },
  { itemId: "stock-3", name: "Paneer", unit: "kg", quantity: 28, reorderLevel: 10 },
  { itemId: "stock-4", name: "Taak", unit: "crates", quantity: 75, reorderLevel: 25 },
];

export const useStockStore = create<StockStore>((set) => ({
  items: stockSeed,
  addItem: (item) =>
    set((state) => ({
      items: [...state.items, { ...item, itemId: `stock-${Date.now()}` }],
    })),
  updateItem: (itemId, updates) =>
    set((state) => ({
      items: state.items.map((item) => (item.itemId === itemId ? { ...item, ...updates } : item)),
    })),
  deleteItem: (itemId) =>
    set((state) => ({
      items: state.items.filter((item) => item.itemId !== itemId),
    })),
}));
