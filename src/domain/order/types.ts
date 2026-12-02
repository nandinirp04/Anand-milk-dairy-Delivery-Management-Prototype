import type { OrderStatus } from "@/src/domain/shared/status";

export type DeliveryOrder = {
  orderId: string;
  shopId: string;
  stopId: string;
  routeId: string;
  assignedDriverId: string;
  status: OrderStatus;
  createdAt: string;
};

export type OrderInput = {
  shopId: string;
  stopId: string;
  routeId: string;
  assignedDriverId: string;
};
