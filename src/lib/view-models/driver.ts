import type { DeliveryRoute, Driver } from "@/app/types";

export type DriverCardVM = {
  driverId: string;
  name: string;
  phone: string;
  status: Driver["status"];
  routeCount: number;
  routeLabels: string[];
  initials: string;
};

export function mapDriverToCard({
  driver,
  routes,
}: {
  driver: Driver;
  routes: DeliveryRoute[];
}): DriverCardVM {
  const assignedRoutes = routes.filter((route) => driver.assignedRoutes.includes(route.routeId));

  return {
    driverId: driver.driverId,
    name: driver.name,
    phone: driver.phone,
    status: driver.status,
    routeCount: assignedRoutes.length,
    routeLabels: assignedRoutes.map((route) => route.name),
    initials: driver.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  };
}

export const mapDriverToDriverCard = mapDriverToCard;
