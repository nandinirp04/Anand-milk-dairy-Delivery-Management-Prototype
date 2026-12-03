import type { Delivery, DeliveryRoute, DeliveryStop, Driver, Shop } from "@/src/domain/types";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDeliveryStore } from "@/app/store/useDeliveryStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";

type DriverResponse = {
  driver: { driverId: string; name: string; username: string | null; phone: string; status: Driver["status"] };
  routes: Array<DeliveryRoute & { stopsDetail: Array<DeliveryStop> }>;
  shops: Shop[];
  runs: Array<{ deliveryId: string; routeId: string; driverId: string; status: string; stops: Array<{ status: string }> }>;
};

export async function refreshDriverClientState() {
  const response = await fetch("/api/driver/me", { cache: "no-store" });
  const result = await response.json().catch(() => null) as DriverResponse | { error?: string } | null;
  if (!response.ok || !result || !("driver" in result)) throw new Error(result && "error" in result ? result.error ?? "Unable to load driver data." : "Unable to load driver data.");

  const { driver, routes, shops, runs } = result;
  const stops: DeliveryStop[] = routes.flatMap((route) => route.stopsDetail).map((stop) => ({
    stopId: stop.stopId,
    routeId: stop.routeId,
    shopId: stop.shopId,
    sequence: stop.sequence,
    status: stop.status,
    etaMinutes: stop.etaMinutes,
    distanceFromPreviousKm: stop.distanceFromPreviousKm,
    completedAt: stop.completedAt,
  }));
  const driverRecord: Driver = {
    driverId: driver.driverId,
    name: driver.name,
    username: driver.username ?? "",
    phone: driver.phone,
    status: driver.status,
    assignedRoutes: routes.map((route) => route.routeId),
  };
  const deliveries: Delivery[] = runs.map((run) => {
    const completedStops = run.stops.filter((stop) => ["DELIVERED", "SKIPPED", "FAILED"].includes(stop.status.toUpperCase())).length;
    const totalStops = run.stops.length;
    const status = run.status.toUpperCase() === "COMPLETED" ? "Completed" : run.status.toUpperCase() === "IN_PROGRESS" ? "InProgress" : "Pending";
    return { deliveryId: run.deliveryId, routeId: run.routeId, driverId: run.driverId, completedStops, totalStops, progress: totalStops ? Math.round(completedStops / totalStops * 100) : 0, status };
  });

  useAuthStore.getState().setDriverSession(driver.driverId);
  useDriverStore.setState({ drivers: [driverRecord] });
  useRouteStore.setState({ routes, stops });
  useShopStore.setState({ shops });
  useDeliveryStore.setState({ deliveries });
  return { driver: driverRecord, routes, shops, stops, deliveries };
}
