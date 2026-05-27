import type { DeliveryRoute, DeliveryStop } from "@/app/types";

export function getRouteById(routes: DeliveryRoute[], routeId: string) {
  return routes.find((route) => route.routeId === routeId);
}

export function getDriverRoutes(routes: DeliveryRoute[], driverId: string) {
  return routes.filter((route) => route.driverId === driverId);
}

export function getRouteStops(stops: DeliveryStop[], routeId: string) {
  return stops
    .filter((stop) => stop.routeId === routeId)
    .sort((a, b) => a.sequence - b.sequence);
}
