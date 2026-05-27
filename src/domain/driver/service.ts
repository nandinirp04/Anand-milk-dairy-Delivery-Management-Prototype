import type { Driver, DriverInput } from "@/src/domain/driver/types";

export function createDriverId() {
  return `drv-${Date.now()}`;
}

export function createDriver(input: DriverInput, driverId = createDriverId()): Driver {
  const username = input.username?.trim() || input.name.toLowerCase().split(" ")[0];
  return {
    ...input,
    username,
    password: input.password || `${username}123`,
    driverId,
    assignedRoutes: [],
  };
}

export function assignRoute(driver: Driver, routeId: string): Driver {
  if (driver.assignedRoutes.includes(routeId)) return driver;
  return { ...driver, assignedRoutes: [...driver.assignedRoutes, routeId] };
}

export function unassignRoute(driver: Driver, routeId: string): Driver {
  return { ...driver, assignedRoutes: driver.assignedRoutes.filter((id) => id !== routeId) };
}

export function startDuty(driver: Driver, timestamp = new Date().toISOString()): Driver {
  return { ...driver, status: "Active", dutyStartedAt: timestamp, dutyEndedAt: undefined };
}

export function endDuty(driver: Driver, timestamp = new Date().toISOString()): Driver {
  return { ...driver, status: "Inactive", dutyEndedAt: timestamp };
}

export const driverService = {
  assignRoute,
  createDriver,
  endDuty,
  startDuty,
  unassignRoute,
};
