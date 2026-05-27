"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { driversSeed } from "@/app/data/dummy-data";
import { driverService } from "@/src/domain/driver/service";
import type { Driver, DriverInput, DutyStatus } from "@/src/domain/types";

type DriverStore = {
  drivers: Driver[];
  search: string;
  statusFilter: "All" | DutyStatus;
  selectedDriverId: string;
  setSearch: (search: string) => void;
  setStatusFilter: (status: "All" | DutyStatus) => void;
  selectDriver: (driverId: string) => void;
  addDriver: (driver: DriverInput) => string;
  updateDriver: (driverId: string, updates: Partial<DriverInput>) => void;
  deleteDriver: (driverId: string) => void;
  assignRoute: (driverId: string, routeId: string) => void;
  unassignRoute: (driverId: string, routeId: string) => void;
  startDuty: (driverId: string) => void;
  endDuty: (driverId: string) => void;
};

export const useDriverStore = create<DriverStore>()(
  persist(
    (set) => ({
      drivers: driversSeed,
      search: "",
      statusFilter: "All",
      selectedDriverId: driversSeed[0]?.driverId ?? "",
      setSearch: (search) => set({ search }),
      setStatusFilter: (statusFilter) => set({ statusFilter }),
      selectDriver: (selectedDriverId) => set({ selectedDriverId }),
      addDriver: (driver) => {
        const nextDriver = driverService.createDriver(driver);
        set((state) => ({
          drivers: [...state.drivers, nextDriver],
          selectedDriverId: nextDriver.driverId,
        }));
        return nextDriver.driverId;
      },
      updateDriver: (driverId, updates) =>
        set((state) => ({
          drivers: state.drivers.map((driver) =>
            driver.driverId === driverId ? { ...driver, ...updates } : driver,
          ),
        })),
      deleteDriver: (driverId) =>
        set((state) => ({
          drivers: state.drivers.filter((driver) => driver.driverId !== driverId),
          selectedDriverId:
            state.selectedDriverId === driverId
              ? state.drivers.find((driver) => driver.driverId !== driverId)?.driverId ?? ""
              : state.selectedDriverId,
        })),
      assignRoute: (driverId, routeId) =>
        set((state) => ({
          drivers: state.drivers.map((driver) =>
            driver.driverId === driverId && !driver.assignedRoutes.includes(routeId)
              ? driverService.assignRoute(driver, routeId)
              : driver,
          ),
        })),
      unassignRoute: (driverId, routeId) =>
        set((state) => ({
          drivers: state.drivers.map((driver) =>
            driver.driverId === driverId ? driverService.unassignRoute(driver, routeId) : driver,
          ),
        })),
      startDuty: (driverId) =>
        set((state) => ({
          drivers: state.drivers.map((driver) =>
            driver.driverId === driverId ? driverService.startDuty(driver) : driver,
          ),
        })),
      endDuty: (driverId) =>
        set((state) => ({
          drivers: state.drivers.map((driver) =>
            driver.driverId === driverId ? driverService.endDuty(driver) : driver,
          ),
        })),
    }),
    {
      name: "anand-dairy-drivers",
      partialize: (state) => ({
        drivers: state.drivers,
        selectedDriverId: state.selectedDriverId,
      }),
    },
  ),
);
