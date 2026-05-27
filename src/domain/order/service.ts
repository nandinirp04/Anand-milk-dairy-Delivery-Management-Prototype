import type { OrderInput } from "@/src/domain/order/types";
import type { OrderStatus } from "@/src/domain/shared/status";

export function createOrderId() {
  return `ord-${Date.now()}`;
}

export function createOrder(input: OrderInput, orderId = createOrderId()) {
  return {
    ...input,
    orderId,
    status: "Pending" as OrderStatus,
    createdAt: new Date().toISOString(),
  };
}

export const orderService = {
  createOrder,
};
