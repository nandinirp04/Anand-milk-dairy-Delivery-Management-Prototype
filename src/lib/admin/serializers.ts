import type { Prisma } from "@prisma/client";

export const routeWithStops = {
  driver: { select: { name: true } },
  stops: {
    orderBy: { sequence: "asc" as const },
    select: {
      id: true,
      shopId: true,
      quantity: true,
      items: true,
      status: true,
      sequence: true,
      etaMinutes: true,
      distanceFromPreviousKm: true,
      completedAt: true,
    },
  },
};

export function serializeRoute(
  route: Prisma.RouteGetPayload<{ include: typeof routeWithStops }>,
) {
  return {
    routeId: route.id,
    id: route.id,
    name: route.name,
    routeName: route.name,
    driverId: route.driverId,
    driverName: route.driver.name,
    shops: route.stops.map((stop) => stop.shopId),
    stops: route.stops.map((stop) => stop.id),
    stopsDetail: route.stops.map((stop) => ({
      stopId: stop.id,
      routeId: route.id,
      shopId: stop.shopId,
      quantity: stop.quantity,
      items: stop.items,
      status: stop.status,
      sequence: stop.sequence,
      etaMinutes: stop.etaMinutes,
      distanceFromPreviousKm: stop.distanceFromPreviousKm,
      completedAt: stop.completedAt?.toISOString(),
    })),
    status: route.status,
    progress: route.progress,
    totalDistanceKm: route.totalDistanceKm,
    nextStopId: route.nextStopId,
  };
}

export function serializeShop(shop: {
  id: string;
  name: string;
  owner: string;
  phone: string;
  address: string;
  googleMapUrl: string | null;
  mapUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  dailyDemandLiters: number;
  status: "Active" | "Inactive";
  routeId: string | null;
}) {
  return {
    shopId: shop.id,
    id: shop.id,
    name: shop.name,
    shopName: shop.name,
    owner: shop.owner,
    ownerName: shop.owner,
    phone: shop.phone,
    contactNumber: shop.phone,
    address: shop.address,
    location: shop.address,
    googleMapUrl: shop.googleMapUrl,
    mapUrl: shop.mapUrl,
    lat: shop.latitude ?? 0,
    lng: shop.longitude ?? 0,
    milkRequirement: shop.dailyDemandLiters,
    dailyDemandLiters: shop.dailyDemandLiters,
    orderItems: [],
    status: shop.status,
    routeId: shop.routeId,
  };
}

export function validMapUrl(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
