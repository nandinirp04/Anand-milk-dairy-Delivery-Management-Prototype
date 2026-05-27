import type { SessionStatus } from "@/src/domain/shared/status";

export type StopComment = {
  commentId: string;
  stopId: string;
  routeId: string;
  driverId: string;
  comment: string;
  timestamp: string;
};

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
