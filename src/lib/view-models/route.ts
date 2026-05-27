import type { DeliveryRoute, DeliveryStop, Driver, Shop } from "@/app/types";
import { getCurrentStop, getRouteStops } from "@/src/lib/selectors";

export type RouteCardVM = {
  routeId: string;
  routeLabel: string;
  driverName: string;
  status: DeliveryRoute["status"];
  progress: number;
  totalStops: number;
  completedStops: number;
  currentStopId?: string;
  currentStopShopName?: string;
  shopLabels: string[];
};

export function mapRouteToCard({
  route,
  stops,
  drivers,
  shops,
}: {
  route: DeliveryRoute;
  stops: DeliveryStop[];
  drivers: Driver[];
  shops: Shop[];
}): RouteCardVM {
  const routeStops = getRouteStops(stops, route.routeId);
  const currentStop = getCurrentStop(stops, route.routeId);
  const driver = drivers.find((item) => item.driverId === route.driverId);
  const completedStops = routeStops.filter(
    (stop) => stop.status === "Delivered" || stop.status === "Cancelled",
  ).length;

  return {
    routeId: route.routeId,
    routeLabel: route.name,
    driverName: driver?.name ?? "Unassigned",
    status: route.status,
    progress: route.progress,
    totalStops: routeStops.length,
    completedStops,
    currentStopId: currentStop?.stopId,
    currentStopShopName: shops.find((shop) => shop.shopId === currentStop?.shopId)?.name,
    shopLabels: routeStops.map((stop) => shops.find((shop) => shop.shopId === stop.shopId)?.name ?? "Unknown Shop"),
  };
}

export const mapRouteToRouteCard = mapRouteToCard;
