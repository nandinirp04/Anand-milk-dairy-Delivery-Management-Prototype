import type { DutyStatus } from "@/src/domain/shared/status";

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
  lat: number | null;
  lng: number | null;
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
  lat?: number | null;
  lng?: number | null;
  status: DutyStatus;
};
