"use client";

import {
  useDeliveryStore,
  useDriverStore,
  useNotificationStore,
  useOrderStore,
  useRouteStore,
  useShopStore,
} from "@/src/infrastructure/store/zustand-adapters";
import type { DriverInput, RouteInput, ShopInput, StopInput } from "@/src/domain/types";

export function createDriverWorkflow(input: DriverInput) {
  if (!input.name.trim() || !input.phone.trim()) return "";
  return useDriverStore.getState().addDriver(input);
}

export function updateDriverWorkflow(driverId: string, updates: Partial<DriverInput>) {
  if (!driverId) return;
  useDriverStore.getState().updateDriver(driverId, updates);
}

export function deleteDriverWorkflow(driverId: string) {
  if (!driverId) return;
  useDriverStore.getState().deleteDriver(driverId);
}

export function assignRouteWorkflow(driverId: string, routeId: string) {
  if (!driverId || !routeId) return;
  useDriverStore.getState().assignRoute(driverId, routeId);
  useRouteStore.getState().updateRoute(routeId, { driverId });
  useOrderStore.getState().assignOrdersByRoute(routeId, driverId);

  const route = useRouteStore.getState().routes.find((item) => item.routeId === routeId);
  if (route) useDeliveryStore.getState().upsertDeliveryFromRoute(route, useRouteStore.getState().stops);
}

export function unassignRouteWorkflow(driverId: string, routeId: string) {
  if (!driverId || !routeId) return;
  useDriverStore.getState().unassignRoute(driverId, routeId);
  useRouteStore.getState().updateRoute(routeId, { driverId: "" });
  useOrderStore.getState().assignOrdersByRoute(routeId, "");
}

export function createShopWorkflow(input: ShopInput) {
  if (!input.name.trim() || !input.location.trim()) return "";
  return useShopStore.getState().addShop(input);
}

export function updateShopWorkflow(shopId: string, updates: Partial<ShopInput>) {
  if (!shopId) return;
  useShopStore.getState().updateShop(shopId, updates);
}

export function deleteShopWorkflow(shopId: string) {
  if (!shopId) return;
  useShopStore.getState().deleteShop(shopId);
}

export function createRouteWorkflow(input: RouteInput) {
  if (!input.name.trim()) return "";
  const routeId = useRouteStore.getState().addRoute(input);
  if (input.driverId) assignRouteWorkflow(input.driverId, routeId);
  return routeId;
}

export function updateRouteDriverWorkflow(routeId: string, driverId: string) {
  assignRouteWorkflow(driverId, routeId);
}

export function deleteRouteWorkflow(routeId: string) {
  if (!routeId) return;
  useRouteStore.getState().deleteRoute(routeId);
  useDeliveryStore.getState().deleteDeliveryByRoute(routeId);
}

export function addStopWorkflow(routeId: string, input: StopInput) {
  if (!routeId || !input.shopId || input.quantity <= 0) return "";

  const routeStore = useRouteStore.getState();
  const stopId = routeStore.addStop(routeId, input);
  const route = useRouteStore.getState().routes.find((item) => item.routeId === routeId);

  if (route) {
    useOrderStore.getState().createOrder({
      shopId: input.shopId,
      stopId,
      routeId,
      assignedDriverId: route.driverId,
      items: input.items ?? [],
    });
    useDeliveryStore.getState().upsertDeliveryFromRoute(route, useRouteStore.getState().stops);
    useNotificationStore.getState().addNotification({
      type: "info",
      message: `Order ${stopId} assigned`,
      driverId: route.driverId,
      routeId,
      stopId,
    });
  }

  return stopId;
}

export function removeStopWorkflow(routeId: string, stopId: string) {
  if (!routeId || !stopId) return;
  useRouteStore.getState().removeStop(routeId, stopId);
  useOrderStore.getState().deleteOrdersByStop(stopId);
  const route = useRouteStore.getState().routes.find((item) => item.routeId === routeId);
  if (route) useDeliveryStore.getState().upsertDeliveryFromRoute(route, useRouteStore.getState().stops);
}

export function reorderStopsWorkflow(routeId: string, stopIds: string[]) {
  if (!routeId || stopIds.length === 0) return;
  useRouteStore.getState().reorderStops(routeId, stopIds);
  const route = useRouteStore.getState().routes.find((item) => item.routeId === routeId);
  if (route) useDeliveryStore.getState().upsertDeliveryFromRoute(route, useRouteStore.getState().stops);
}
