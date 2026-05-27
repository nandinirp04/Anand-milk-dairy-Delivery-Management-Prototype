import type { Delivery, DeliveryStop } from "@/app/types";

export function getDeliveryById(deliveries: Delivery[], deliveryId: string) {
  return deliveries.find((delivery) => delivery.deliveryId === deliveryId);
}

export function getDeliveriesByRoute(deliveries: Delivery[], routeId: string) {
  return deliveries.filter((delivery) => delivery.routeId === routeId);
}

export function getDeliveriesByDriver(deliveries: Delivery[], driverId: string) {
  return deliveries.filter((delivery) => delivery.driverId === driverId);
}

export function getPendingStops(stops: DeliveryStop[], routeId: string) {
  return stops.filter((stop) => stop.routeId === routeId && stop.status === "Pending");
}

export function getCompletedStops(stops: DeliveryStop[], routeId: string) {
  return stops.filter(
    (stop) => stop.routeId === routeId && (stop.status === "Delivered" || stop.status === "Cancelled"),
  );
}
