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

export const useStockStore = create<StockStore>((set) => ({
  items: [],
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
