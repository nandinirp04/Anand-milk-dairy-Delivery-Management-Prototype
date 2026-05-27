import type { DeliveryStop } from "@/app/types";

export function getStopById(stops: DeliveryStop[], stopId: string) {
  return stops.find((stop) => stop.stopId === stopId);
}

export function getStopByShopIdAndStopId(stops: DeliveryStop[], shopId: string, stopId: string) {
  return stops.find((stop) => stop.stopId === stopId && stop.shopId === shopId);
}

export function getCurrentStop(stops: DeliveryStop[], routeId: string) {
  return stops
    .filter((stop) => stop.routeId === routeId && stop.status === "Pending")
    .sort((a, b) => a.sequence - b.sequence)[0];
}
