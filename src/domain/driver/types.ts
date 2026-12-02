import type { DutyStatus } from "@/src/domain/shared/status";

export type Driver = {
  driverId: string;
  name: string;
  username: string;
  password?: string;
  phone: string;
  status: DutyStatus;
  assignedRoutes: string[];
  dutyStartedAt?: string;
  dutyEndedAt?: string;
};

export type DriverInput = {
  name: string;
  username?: string;
  password?: string;
  phone: string;
  status: DutyStatus;
};
