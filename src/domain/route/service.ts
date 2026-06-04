import type { Shop } from "@/src/domain/shop/types";
import type { DeliveryRoute, DeliveryStop, RouteInput, StopInput } from "@/src/domain/route/types";
import { isCompletedStopStatus, routeStatusFromProgress, type StopStatus } from "@/src/domain/shared/status";
import { calculateRouteMetrics } from "@/src/infrastructure/geo/metrics";

export function createRouteId() {
  return `rt-${Date.now()}`;
}

export function createStopId() {
  return `stop-${Date.now()}`;
}

export function createRoute(input: RouteInput, routeId = createRouteId()): DeliveryRoute {
  return {
    routeId,
    name: input.name,
    driverId: input.driverId,
    shops: input.shops ?? [],
    stops: [],
    status: "Pending",
    progress: 0,
    totalDistanceKm: 0,
  };
}

export function createStop(routeId: string, input: StopInput, sequence: number, stopId = createStopId()): DeliveryStop {
  return {
    stopId,
    routeId,
    shopId: input.shopId,
    quantity: input.quantity,
    items: input.items,
    status: "Pending",
    sequence,
    etaMinutes: 0,
    distanceFromPreviousKm: 0,
  };
}

export function calculateRouteProgress(stops: DeliveryStop[]) {
  const completedStops = stops.filter((stop) => isCompletedStopStatus(stop.status)).length;
  return stops.length ? Math.round((completedStops / stops.length) * 100) : 0;
}

export function getCurrentStop(stops: DeliveryStop[]) {
  return [...stops].sort((a, b) => a.sequence - b.sequence).find((stop) => stop.status === "Pending");
}

export function recalcRouteMetrics(route: DeliveryRoute, allStops: DeliveryStop[], shops: Shop[]): {
  route: DeliveryRoute;
  stops: DeliveryStop[];
} {
  const externalStops = allStops.filter((stop) => stop.routeId !== route.routeId);
  const routeStops = calculateRouteMetrics(
    allStops.filter((stop) => stop.routeId === route.routeId),
    shops,
  ).stops;
  const progress = calculateRouteProgress(routeStops);

  return {
    stops: [...externalStops, ...routeStops].sort((a, b) => a.sequence - b.sequence),
    route: {
      ...route,
      stops: routeStops.sort((a, b) => a.sequence - b.sequence).map((stop) => stop.stopId),
      shops: routeStops.sort((a, b) => a.sequence - b.sequence).map((stop) => stop.shopId),
      progress,
      status: routeStatusFromProgress(progress),
      totalDistanceKm: calculateRouteMetrics(routeStops, shops).totalDistanceKm,
      nextStopId: getCurrentStop(routeStops)?.stopId,
    },
  };
}

export function updateStopStatus(stops: DeliveryStop[], stopId: string, status: StopStatus, completedAt = new Date().toISOString()) {
  return stops.map((stop) =>
    stop.stopId === stopId
      ? { ...stop, status, completedAt: status === "Pending" ? undefined : completedAt }
      : stop,
  );
}

export const routeService = {
  calculateRouteProgress,
  createRoute,
  createStopId,
  createStop,
  getCurrentStop,
  recalcRouteMetrics,
  updateStopStatus,
};
