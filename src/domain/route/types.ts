import type { DeliveryOrderItem } from "@/src/domain/order/types";
import type { RouteStatus, StopStatus } from "@/src/domain/shared/status";

export type DeliveryRoute = {
  routeId: string;
  name: string;
  driverId: string;
  shops?: string[];
  stops: string[];
  status: RouteStatus;
  progress: number;
  totalDistanceKm: number;
  nextStopId?: string;
};

export type DeliveryStop = {
  stopId: string;
  shopId: string;
  routeId: string;
  quantity: number;
  items?: DeliveryOrderItem[];
  status: StopStatus;
  sequence: number;
  etaMinutes: number;
  distanceFromPreviousKm: number;
  completedAt?: string;
};

export type RouteInput = {
  name: string;
  driverId: string;
  shops?: string[];
};

export type StopInput = {
  shopId: string;
  quantity: number;
  items?: DeliveryOrderItem[];
};
