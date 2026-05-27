import type { RouteStatus } from "@/src/domain/shared/status";

export type Delivery = {
  deliveryId: string;
  routeId: string;
  driverId: string;
  progress: number;
  completedStops: number;
  totalStops: number;
  status: RouteStatus;
};
