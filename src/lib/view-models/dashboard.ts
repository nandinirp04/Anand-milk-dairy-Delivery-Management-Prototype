import type { DeliveryRoute, Driver } from "@/app/types";

export function mapRouteToDashboardWidget({
  route,
  driver,
}: {
  route: DeliveryRoute;
  driver?: Driver;
}) {
  return {
    routeId: route.routeId,
    routeLabel: route.name,
    driverName: driver?.name ?? "Unassigned",
    progress: route.progress,
    status: route.status,
  };
}
