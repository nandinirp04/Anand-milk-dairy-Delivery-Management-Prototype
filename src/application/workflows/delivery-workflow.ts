"use client";

import {
  useDeliveryStore,
  useHistoryStore,
  useNotificationStore,
  useOrderStore,
  useRouteStore,
} from "@/src/infrastructure/store/zustand-adapters";
import { isCompletedStopStatus, orderStatusFromStopStatus, type StopStatus } from "@/src/domain/shared/status";

export type DeliveryCompletionStatus = Extract<StopStatus, "Delivered" | "Cancelled">;

export function startRouteSessionWorkflow(routeId: string) {
  if (!routeId.trim()) return;

  const route = useRouteStore.getState().routes.find((item) => item.routeId === routeId);
  if (!route) return;

  useHistoryStore.getState().startSession(route.driverId, routeId);
  useNotificationStore.getState().addNotification({
    type: "info",
    message: `${route.name} session started`,
    driverId: route.driverId,
    routeId,
  });
}

export function completeDeliveryWorkflow(stopId: string, status: DeliveryCompletionStatus, comment?: string) {
  if (!stopId.trim()) return;

  const routeStore = useRouteStore.getState();
  const targetStop = routeStore.stops.find((stop) => stop.stopId === stopId);
  if (!targetStop) return;

  routeStore.updateStopStatus(stopId, status);
  useOrderStore.getState().updateOrdersByStop(stopId, orderStatusFromStopStatus(status));

  const nextRouteStore = useRouteStore.getState();
  const route = nextRouteStore.routes.find((item) => item.routeId === targetStop.routeId);

  if (route) {
    useDeliveryStore.getState().upsertDeliveryFromRoute(route, nextRouteStore.stops);
  }

  if (comment?.trim() && route) {
    useHistoryStore.getState().addComment({
      stopId,
      routeId: targetStop.routeId,
      driverId: route.driverId,
      comment: `${status === "Delivered" ? "Delivery Comment" : "Cancellation Comment"}: ${comment.trim()}`,
    });
  }

  useNotificationStore.getState().addNotification({
    type: status === "Delivered" ? "success" : "warning",
    message: status === "Delivered" ? "Stop delivered successfully" : "Delivery cancelled",
    driverId: route?.driverId,
    routeId: targetStop.routeId,
    stopId,
  });

  if (route?.status === "Completed") {
    useNotificationStore.getState().addNotification({
      type: "success",
      message: `${route.name} completed`,
      driverId: route.driverId,
      routeId: route.routeId,
      stopId,
    });
  }
}

export function finishRouteSessionWorkflow(routeId: string) {
  if (!routeId.trim()) return;

  const routeStore = useRouteStore.getState();
  const route = routeStore.routes.find((item) => item.routeId === routeId);
  if (!route) return;

  const routeStops = routeStore.stops.filter((stop) => stop.routeId === routeId);
  if (!routeStops.length || routeStops.some((stop) => !isCompletedStopStatus(stop.status))) return;

  useHistoryStore.getState().saveSession({
    driverId: route.driverId,
    routeId,
    completedStops: routeStops.filter((stop) => stop.status === "Delivered" || stop.status === "Cancelled").length,
    totalOrders: useOrderStore.getState().orders.filter((order) => order.routeId === routeId).length,
    totalDistance: route.totalDistanceKm,
  });

  useNotificationStore.getState().addNotification({
    type: "success",
    message: `${route.name} daily session finished`,
    driverId: route.driverId,
    routeId,
  });
}

export const startRouteSession = startRouteSessionWorkflow;
export const completeDelivery = completeDeliveryWorkflow;
export const finishRouteSession = finishRouteSessionWorkflow;
