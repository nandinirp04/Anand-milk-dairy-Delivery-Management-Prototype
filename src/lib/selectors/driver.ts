import type { Driver } from "@/app/types";

export function getDriverById(drivers: Driver[], driverId: string) {
  return drivers.find((driver) => driver.driverId === driverId);
}
