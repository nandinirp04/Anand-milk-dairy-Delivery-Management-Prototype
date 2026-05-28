import type { SessionStatus } from "@/src/domain/shared/status";

export type RouteSession = {
  sessionId: string;
  driverId: string;
  routeId: string;
  completedStops: number;
  totalOrders: number;
  totalDistance: number;
  status: SessionStatus;
  date: string;
  startTime: string;
  endTime?: string;
};
