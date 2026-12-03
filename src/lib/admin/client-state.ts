import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useDeliveryStore } from "@/app/store/useDeliveryStore";
import type { DeliveryRoute, DeliveryStop, Driver, Shop } from "@/src/domain/types";

type RouteResponse = DeliveryRoute & { stopsDetail: DeliveryStop[] };
type DriverOption = { id: string; name: string };

export async function refreshAdminRoutes() {
  const response = await fetch("/api/admin/routes", { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load saved route data.");

  const routeData = await response.json() as RouteResponse[];
  const routes: DeliveryRoute[] = routeData.map((route) => ({
    routeId: route.routeId,
    name: route.name,
    driverId: route.driverId,
    shops: route.shops,
    stops: route.stops,
    status: route.status,
    progress: route.progress,
    totalDistanceKm: route.totalDistanceKm,
    nextStopId: route.nextStopId,
  }));
  const stops = routeData.flatMap((route) => route.stopsDetail);
  useRouteStore.setState({ routes, stops });
  return routes;
}

export async function refreshAdminRouteData() {
  useRouteStore.setState({ routes: [], stops: [] });
  useShopStore.setState({ shops: [] });
  useDriverStore.setState({ drivers: [] });
  useOrderStore.setState({ orders: [] });
  useDeliveryStore.setState({ deliveries: [] });

  const [routeResponse, shopResponse, driverResponse] = await Promise.all([
    fetch("/api/admin/routes", { cache: "no-store" }),
    fetch("/api/admin/shops", { cache: "no-store" }),
    fetch("/api/admin/drivers", { cache: "no-store" }),
  ]);
  if (!routeResponse.ok || !shopResponse.ok || !driverResponse.ok) {
    throw new Error("Unable to load saved route and shop data.");
  }

  const [routeData, shops, driverData] = await Promise.all([
    routeResponse.json() as Promise<RouteResponse[]>,
    shopResponse.json() as Promise<Shop[]>,
    driverResponse.json() as Promise<Array<{ id: string; driverId: string; name: string; username: string | null; phone: string; status: Driver["status"] }>>,
  ]);
  const routes: DeliveryRoute[] = routeData.map((route) => ({
    routeId: route.routeId,
    name: route.name,
    driverId: route.driverId,
    shops: route.shops,
    stops: route.stops,
    status: route.status,
    progress: route.progress,
    totalDistanceKm: route.totalDistanceKm,
    nextStopId: route.nextStopId,
  }));
  const stops = routeData.flatMap((route) => route.stopsDetail);
  const drivers: Driver[] = driverData.map((driver) => ({
    driverId: driver.driverId || driver.id,
    name: driver.name,
    username: driver.username ?? "",
    phone: driver.phone,
    status: driver.status,
    assignedRoutes: routes.filter((route) => route.driverId === (driver.driverId || driver.id)).map((route) => route.routeId),
  }));
  useRouteStore.setState({ routes, stops });
  useShopStore.setState({ shops });
  useDriverStore.setState({ drivers });

  return drivers.map((driver): DriverOption => ({ id: driver.driverId, name: driver.name }));
}
