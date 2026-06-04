import type { DutyStatus } from "@/src/domain/shared/status";
import type { DeliveryOrderItem } from "@/src/domain/order/types";

export type Shop = {
  shopId: string;
  name: string;
  address?: string;
  location: string;
  googleMapUrl?: string;
  mapUrl?: string;
  owner: string;
  phone: string;
  routeId?: string;
  lat: number;
  lng: number;
  milkRequirement: number;
  orderItems: DeliveryOrderItem[];
  status: DutyStatus;
};

export type ShopInput = {
  name: string;
  address?: string;
  location: string;
  googleMapUrl?: string;
  mapUrl?: string;
  owner?: string;
  phone?: string;
  routeId?: string;
  lat?: number;
  lng?: number;
  milkRequirement: number;
  orderItems?: DeliveryOrderItem[];
  status: DutyStatus;
};
