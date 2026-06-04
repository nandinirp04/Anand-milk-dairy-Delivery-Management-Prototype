"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { anandLassiShops } from "@/src/lib/anand-lassi-seed-data";
import { shopService } from "@/src/domain/shop/service";
import type { DutyStatus, Shop, ShopInput } from "@/src/domain/types";

type ShopStore = {
  shops: Shop[];
  search: string;
  statusFilter: "All" | DutyStatus;
  setSearch: (search: string) => void;
  setStatusFilter: (status: "All" | DutyStatus) => void;
  addShop: (shop: ShopInput) => string;
  upsertShop: (shop: Shop) => void;
  updateShop: (shopId: string, updates: Partial<ShopInput>) => void;
  deleteShop: (shopId: string) => void;
};

function mergeShops(savedShops?: Shop[]) {
  const normalizeShop = (shop: Shop): Shop => ({
    ...shop,
    mapUrl: shop.mapUrl ?? shop.googleMapUrl,
  });
  const shopsById = new Map(anandLassiShops.map((shop) => [shop.shopId, normalizeShop(shop)]));
  savedShops?.forEach((shop) => shopsById.set(shop.shopId, normalizeShop(shop)));
  return Array.from(shopsById.values());
}

export const useShopStore = create<ShopStore>()(
  persist(
    (set) => ({
      shops: anandLassiShops,
      search: "",
      statusFilter: "All",
      setSearch: (search) => set({ search }),
      setStatusFilter: (statusFilter) => set({ statusFilter }),
      addShop: (shop) => {
        const nextShop = shopService.createShop(shop);
        set((state) => ({
          shops: [...state.shops, nextShop],
        }));
        return nextShop.shopId;
      },
      upsertShop: (shop) =>
        set((state) => ({
          shops: state.shops.some((item) => item.shopId === shop.shopId)
            ? state.shops.map((item) => (item.shopId === shop.shopId ? shop : item))
            : [...state.shops, shop],
        })),
      updateShop: (shopId, updates) =>
        set((state) => ({
          shops: state.shops.map((shop) => (shop.shopId === shopId ? { ...shop, ...updates } : shop)),
        })),
      deleteShop: (shopId) =>
        set((state) => ({
          shops: state.shops.filter((shop) => shop.shopId !== shopId),
        })),
    }),
    {
      name: "anand-dairy-shops",
      partialize: (state) => ({ shops: state.shops }),
      merge: (persistedState, currentState) => {
        const savedState = persistedState as Partial<ShopStore> | undefined;
        return {
          ...currentState,
          ...savedState,
          shops: mergeShops(savedState?.shops),
        };
      },
    },
  ),
);
