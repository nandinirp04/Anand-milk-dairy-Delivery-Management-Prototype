import type { OrderStatus } from "@/src/domain/shared/status";

export type DeliveryOrderItem = {
  name: string;
  qty: number;
  unit?: string;
};

export type DeliveryOrder = {
  orderId: string;
  shopId: string;
  stopId: string;
  routeId: string;
  assignedDriverId: string;
  items: DeliveryOrderItem[];
  status: OrderStatus;
  createdAt: string;
};

export type OrderInput = {
  shopId: string;
  stopId: string;
  routeId: string;
  assignedDriverId: string;
  items: DeliveryOrderItem[];
};
