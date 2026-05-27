import type { Delivery, DeliveryRoute, Driver } from "@/app/types";

export type DeliveryCardVM = {
  deliveryId: string;
  routeLabel: string;
  driverName: string;
  status: Delivery["status"];
  progress: number;
  completedStops: number;
  totalStops: number;
};

export function mapDeliveryToCard({
  delivery,
  routes,
  drivers,
}: {
  delivery: Delivery;
  routes: DeliveryRoute[];
  drivers: Driver[];
}): DeliveryCardVM {
  const route = routes.find((item) => item.routeId === delivery.routeId);
  const driver = drivers.find((item) => item.driverId === delivery.driverId);

  return {
    deliveryId: delivery.deliveryId,
    routeLabel: route?.name ?? "Unknown Route",
    driverName: driver?.name ?? "Unassigned",
    status: delivery.status,
    progress: delivery.progress,
    completedStops: delivery.completedStops,
    totalStops: delivery.totalStops,
  };
}

export const mapDeliveryToDeliveryCard = mapDeliveryToCard;
