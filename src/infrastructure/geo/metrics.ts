import type { DeliveryStop } from "@/src/domain/route/types";
import type { Shop } from "@/src/domain/shop/types";

const AVERAGE_SPEED_KMPH = 30;
const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(from: Pick<Shop, "lat" | "lng">, to: Pick<Shop, "lat" | "lng">) {
  if (from.lat === null || from.lng === null || to.lat === null || to.lng === null) return 0;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calculateRouteMetrics(stops: DeliveryStop[], shops: Shop[]) {
  const shopById = new Map(shops.map((shop) => [shop.shopId, shop]));
  const orderedStops = [...stops].sort((a, b) => a.sequence - b.sequence);
  let totalDistanceKm = 0;
  let etaMinutes = 0;
  let previousShop: Shop | undefined;

  const nextStops = orderedStops.map((stop) => {
    const shop = shopById.get(stop.shopId);
    const distanceFromPreviousKm = previousShop && shop ? haversineDistanceKm(previousShop, shop) : 0;
    totalDistanceKm += distanceFromPreviousKm;
    etaMinutes += Math.round((distanceFromPreviousKm / AVERAGE_SPEED_KMPH) * 60);
    if (shop) previousShop = shop;

    return {
      ...stop,
      distanceFromPreviousKm: Number(distanceFromPreviousKm.toFixed(2)),
      etaMinutes,
    };
  });

  return {
    stops: nextStops,
    totalDistanceKm: Number(totalDistanceKm.toFixed(2)),
  };
}
