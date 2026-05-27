"use client";

import { Navigation } from "lucide-react";
import type { DeliveryStop, Shop } from "@/app/types";

type RouteMapProps = {
  stops: DeliveryStop[];
  shops: Shop[];
  currentStopId?: string;
};

function markerClass(stop: DeliveryStop, currentStopId?: string) {
  if (stop.stopId === currentStopId) return "bg-red-600 text-white";
  if (stop.status === "Delivered") return "bg-dairy-green text-white";
  if (stop.status === "Cancelled") return "bg-red-100 text-red-700";
  return "bg-blue-600 text-white";
}

export function getGoogleRouteUrl(stops: DeliveryStop[], shops: Shop[]) {
  const ordered = [...stops].sort((a, b) => a.sequence - b.sequence);
  const points = ordered
    .map((stop) => shops.find((shop) => shop.shopId === stop.shopId))
    .filter(Boolean) as Shop[];

  if (!points.length) return "#";

  const origin = points[0];
  const destination = points[points.length - 1];
  const waypoints = points.slice(1, -1).map((shop) => `${shop.lat},${shop.lng}`).join("|");
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}${
    waypoints ? `&waypoints=${waypoints}` : ""
  }`;
}

export function RouteMap({ stops, shops, currentStopId }: RouteMapProps) {
  const orderedStops = [...stops].sort((a, b) => a.sequence - b.sequence);
  const stopShops = orderedStops
    .map((stop) => ({ stop, shop: shops.find((item) => item.shopId === stop.shopId) }))
    .filter((item): item is { stop: DeliveryStop; shop: Shop } => Boolean(item.shop));

  if (!stopShops.length) {
    return (
      <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
        <h2 className="text-lg font-black text-dairy-ink">Live Route Map</h2>
        <div className="mt-3 rounded-xl bg-dairy-wash p-6 text-center text-sm font-bold text-dairy-muted">
          Add stops to see the route map.
        </div>
      </article>
    );
  }

  const lats = stopShops.map((item) => item.shop.lat);
  const lngs = stopShops.map((item) => item.shop.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const toPoint = (shop: Shop) => {
    const x = maxLng === minLng ? 50 : 8 + ((shop.lng - minLng) / (maxLng - minLng)) * 84;
    const y = maxLat === minLat ? 50 : 8 + ((maxLat - shop.lat) / (maxLat - minLat)) * 84;
    return { x, y };
  };
  const points = stopShops.map((item) => toPoint(item.shop));
  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black text-dairy-ink">Live Route Map</h2>
        <a
          className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-black text-white hover:bg-blue-700"
          href={getGoogleRouteUrl(orderedStops, shops)}
          rel="noreferrer"
          target="_blank"
        >
          <Navigation aria-hidden="true" size={15} />
          Start Navigation
        </a>
      </div>
      <div className="relative mt-3 h-56 overflow-hidden rounded-xl bg-dairy-wash">
        <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <polyline fill="none" points={polyline} stroke="#2563eb" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
        </svg>
        {stopShops.map(({ stop, shop }) => {
          const point = toPoint(shop);
          return (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2"
              key={stop.stopId}
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              title={shop.name}
            >
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black shadow-sm ${markerClass(stop, currentStopId)}`}>
                {stop.sequence}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-black">
        <span className="rounded-full bg-dairy-green px-2.5 py-1 text-white">Completed</span>
        <span className="rounded-full bg-red-600 px-2.5 py-1 text-white">Current</span>
        <span className="rounded-full bg-blue-600 px-2.5 py-1 text-white">Pending</span>
      </div>
    </article>
  );
}
