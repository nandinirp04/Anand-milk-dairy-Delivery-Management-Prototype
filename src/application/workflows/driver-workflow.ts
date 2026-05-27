"use client";

import { useDriverStore, useNotificationStore } from "@/src/infrastructure/store/zustand-adapters";

export function startDutyWorkflow(driverId: string) {
  if (!driverId) return;
  const driver = useDriverStore.getState().drivers.find((item) => item.driverId === driverId);
  if (!driver) return;
  useDriverStore.getState().startDuty(driverId);
  useNotificationStore.getState().addNotification({
    type: "info",
    message: `${driver.name} started duty`,
    driverId,
  });
}

export function endDutyWorkflow(driverId: string) {
  if (!driverId) return;
  const driver = useDriverStore.getState().drivers.find((item) => item.driverId === driverId);
  if (!driver) return;
  useDriverStore.getState().endDuty(driverId);
  useNotificationStore.getState().addNotification({
    type: "success",
    message: `${driver.name} ended duty`,
    driverId,
  });
}
