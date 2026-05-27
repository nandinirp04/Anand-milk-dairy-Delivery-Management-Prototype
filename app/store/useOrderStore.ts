"use client";

import { create } from "zustand";
import { ordersSeed } from "@/app/data/dummy-data";
import { orderService } from "@/src/domain/order/service";
import type { DeliveryOrder, OrderInput, OrderStatus } from "@/src/domain/types";

type OrderStore = {
  orders: DeliveryOrder[];
  createOrder: (order: OrderInput) => string;
  assignOrder: (orderId: string, assignedDriverId: string, routeId: string, stopId: string) => void;
  assignOrdersByRoute: (routeId: string, assignedDriverId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrdersByStop: (stopId: string, status: OrderStatus) => void;
  deleteOrdersByStop: (stopId: string) => void;
};

export const useOrderStore = create<OrderStore>((set) => ({
  orders: ordersSeed,
  createOrder: (order) => {
    const nextOrder = orderService.createOrder(order);
    set((state) => ({
      orders: [nextOrder, ...state.orders],
    }));
    return nextOrder.orderId;
  },
  assignOrder: (orderId, assignedDriverId, routeId, stopId) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order.orderId === orderId ? { ...order, assignedDriverId, routeId, stopId } : order,
      ),
    })),
  assignOrdersByRoute: (routeId, assignedDriverId) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order.routeId === routeId ? { ...order, assignedDriverId } : order,
      ),
    })),
  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((order) => (order.orderId === orderId ? { ...order, status } : order)),
    })),
  updateOrdersByStop: (stopId, status) =>
    set((state) => ({
      orders: state.orders.map((order) => (order.stopId === stopId ? { ...order, status } : order)),
    })),
  deleteOrdersByStop: (stopId) =>
    set((state) => ({
      orders: state.orders.filter((order) => order.stopId !== stopId),
    })),
}));
