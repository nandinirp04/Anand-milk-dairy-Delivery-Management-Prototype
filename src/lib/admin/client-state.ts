import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { useDeliveryStore } from "@/app/store/useDeliveryStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import type { DeliveryOrderItem, DeliveryRoute, DeliveryStop, Shop } from "@/src/domain/types";

type RouteResponse = DeliveryRoute & { stopsDetail: DeliveryStop[] };
type DriverOption = { id: string; name: string };

export async function refreshAdminRouteData() {
  const [routeResponse, shopResponse, driverResponse] = await Promise.all([
    fetch("/api/admin/routes", { cache: "no-store" }),
    fetch("/api/admin/shops", { cache: "no-store" }),
    fetch("/api/admin/drivers", { cache: "no-store" }),
  ]);
  if (!routeResponse.ok || !shopResponse.ok || !driverResponse.ok) {
    throw new Error("Unable to load saved route and shop data.");
  }

  const [routeData, shops, drivers] = await Promise.all([
    routeResponse.json() as Promise<RouteResponse[]>,
    shopResponse.json() as Promise<Shop[]>,
    driverResponse.json() as Promise<Array<{ id: string; driverId: string; name: string }>>,
  ]);
  const routes = routeData.map(({ stopsDetail: _stopsDetail, ...route }) => route);
  const stops = routeData.flatMap((route) => route.stopsDetail);
  useRouteStore.setState({ routes, stops });
  useShopStore.setState({ shops });

  const driverStore = useDriverStore.getState();
  const orderStore = useOrderStore.getState();
  const deliveryStore = useDeliveryStore.getState();
  for (const route of routes) {
    driverStore.drivers.forEach((driver) => {
      if (driver.driverId !== route.driverId && driver.assignedRoutes.includes(route.routeId)) {
        driverStore.unassignRoute(driver.driverId, route.routeId);
      }
    });
    driverStore.assignRoute(route.driverId, route.routeId);

    const routeStops = stops.filter((stop) => stop.routeId === route.routeId);
    const currentStopIds = new Set(routeStops.map((stop) => stop.stopId));
    orderStore.orders
      .filter((order) => order.routeId === route.routeId && !currentStopIds.has(order.stopId))
      .forEach((order) => orderStore.deleteOrdersByStop(order.stopId));
    routeStops.forEach((stop) => {
      if (useOrderStore.getState().orders.some((order) => order.stopId === stop.stopId)) return;
      orderStore.createOrder({
        shopId: stop.shopId,
        stopId: stop.stopId,
        routeId: route.routeId,
        assignedDriverId: route.driverId,
        items: (stop.items ?? []) as DeliveryOrderItem[],
      });
    });
    deliveryStore.upsertDeliveryFromRoute(route, routeStops);
  }

  return drivers.map((driver): DriverOption => ({ id: driver.driverId || driver.id, name: driver.name }));
}
