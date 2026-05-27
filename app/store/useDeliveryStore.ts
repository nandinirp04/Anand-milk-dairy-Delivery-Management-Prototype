"use client";

import { create } from "zustand";
import { deliveriesSeed } from "@/app/data/dummy-data";
import { deliveryService } from "@/src/domain/delivery/service";
import type { Delivery, DeliveryRoute, DeliveryStop } from "@/src/domain/types";

type DeliveryStore = {
  deliveries: Delivery[];
  search: string;
  setSearch: (search: string) => void;
  upsertDeliveryFromRoute: (route: DeliveryRoute, stops: DeliveryStop[]) => void;
  deleteDeliveryByRoute: (routeId: string) => void;
};

export const useDeliveryStore = create<DeliveryStore>((set) => ({
  deliveries: deliveriesSeed,
  search: "",
  setSearch: (search) => set({ search }),
  upsertDeliveryFromRoute: (route, stops) =>
    set((state) => {
      const nextDelivery = deliveryService.syncDeliveryFromRoute(route, stops);
      const exists = state.deliveries.some((delivery) => delivery.routeId === route.routeId);

      return {
        deliveries: exists
          ? state.deliveries.map((delivery) =>
              delivery.routeId === route.routeId ? nextDelivery : delivery,
            )
          : [...state.deliveries, nextDelivery],
      };
    }),
  deleteDeliveryByRoute: (routeId) =>
    set((state) => ({
      deliveries: state.deliveries.filter((delivery) => delivery.routeId !== routeId),
    })),
}));
