import type { Delivery } from "@/src/domain/delivery/types";
import type { DeliveryRoute, DeliveryStop } from "@/src/domain/route/types";
import { isCompletedStopStatus } from "@/src/domain/shared/status";

export function syncDeliveryFromRoute(route: DeliveryRoute, stops: DeliveryStop[]): Delivery {
  const routeStops = stops.filter((stop) => stop.routeId === route.routeId);
  const completedStops = routeStops.filter((stop) => isCompletedStopStatus(stop.status)).length;

  return {
    deliveryId: `del-${route.routeId}`,
    routeId: route.routeId,
    driverId: route.driverId,
    progress: route.progress,
    completedStops,
    totalStops: routeStops.length,
    status: route.status,
  };
}

export const deliveryService = {
  syncDeliveryFromRoute,
};
