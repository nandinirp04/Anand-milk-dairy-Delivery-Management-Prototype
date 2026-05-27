import type { Delivery, DeliveryRoute, Driver } from "@/app/types";

export function getDeliveryProgress(deliveries: Delivery[]) {
  if (!deliveries.length) return 0;
  const totalProgress = deliveries.reduce((sum, delivery) => sum + delivery.progress, 0);
  return Math.round(totalProgress / deliveries.length);
}

export function getAdminStats(drivers: Driver[], routes: DeliveryRoute[], deliveries: Delivery[]) {
  const activeDeliveries = deliveries.filter((delivery) => delivery.status === "InProgress").length;
  const completedDeliveries = deliveries.filter((delivery) => delivery.status === "Completed").length;
  const activeDrivers = drivers.filter((driver) => driver.status === "Active").length;

  return {
    totalDrivers: drivers.length,
    activeDrivers,
    totalRoutes: routes.length,
    activeDeliveries,
    completedDeliveries,
    completionRate: getDeliveryProgress(deliveries),
  };
}
