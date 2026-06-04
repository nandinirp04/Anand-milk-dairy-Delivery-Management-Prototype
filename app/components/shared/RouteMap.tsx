"use client";

import { Navigation } from "lucide-react";
import type { DeliveryStop, Shop } from "@/app/types";

type RouteMapProps = {
  stops: DeliveryStop[];
  shops: Shop[];
  currentStopId?: string;
};

function statusDotClass(stop: DeliveryStop, currentStopId?: string) {
  if (stop.stopId === currentStopId) return "border-blue-600 bg-blue-600 ring-2 ring-blue-100";
  if (stop.status === "Delivered") return "border-dairy-green bg-dairy-green";
  if (stop.status === "Cancelled") return "border-amber-400 bg-amber-400";
  return "border-dairy-line bg-white";
}

function isUrl(value?: string) {
  return Boolean(value?.startsWith("http://") || value?.startsWith("https://"));
}

function savedMapUrl(shop: Shop) {
  return shop.mapUrl && isUrl(shop.mapUrl) ? shop.mapUrl : "";
}

export function buildGoogleMapsRouteUrlFromLinks(routeShops: Shop[]) {
  const validShops = routeShops.filter((shop) => savedMapUrl(shop));

  if (validShops.length === 0) return "";
  if (validShops.length === 1) return savedMapUrl(validShops[0]);

  const encodeStop = (shop: Shop) => encodeURIComponent(savedMapUrl(shop));
  const origin = encodeStop(validShops[0]);
  const destination = encodeStop(validShops[validShops.length - 1]);
  const waypoints = validShops.slice(1, -1).map(encodeStop).join("|");

  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
    waypoints ? `&waypoints=${waypoints}` : ""
  }&travelmode=driving`;
}

export function getGoogleRouteUrl(stops: DeliveryStop[], shops: Shop[]) {
  const routeShops = [...stops]
    .sort((a, b) => a.sequence - b.sequence)
    .map((stop) => shops.find((shop) => shop.shopId === stop.shopId))
    .filter(Boolean) as Shop[];

  return buildGoogleMapsRouteUrlFromLinks(routeShops);
}

export function RouteMap({ stops, shops, currentStopId }: RouteMapProps) {
  const orderedStops = [...stops].sort((a, b) => a.sequence - b.sequence);
  const routeShops = orderedStops
    .map((stop) => shops.find((shop) => shop.shopId === stop.shopId))
    .filter(Boolean) as Shop[];
  const routeUrl = buildGoogleMapsRouteUrlFromLinks(routeShops);

  if (!orderedStops.length) {
    return (
      <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
        <h2 className="text-base font-black text-dairy-ink">Live Route</h2>
        <div className="mt-3 rounded-lg bg-dairy-wash p-4 text-center text-sm font-bold text-dairy-muted">
          No stops available.
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-black text-dairy-ink">Live Route</h2>
        <button
          className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-black text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!routeUrl}
          onClick={() => {
            if (routeUrl) window.open(routeUrl, "_blank", "noopener,noreferrer");
          }}
          type="button"
        >
          <Navigation aria-hidden="true" size={15} />
          Navigate
        </button>
      </div>
      {!routeUrl ? (
        <div className="mt-3 rounded-lg bg-dairy-wash p-3 text-center text-sm font-bold text-dairy-muted">
          No stops available.
        </div>
      ) : null}

      <div className="relative mt-4 flex h-5 w-full items-center">
        <div className="absolute left-1.5 right-1.5 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-dairy-line" />
        {orderedStops.map((stop) => {
          const shop = shops.find((item) => item.shopId === stop.shopId);
          return (
            <div className="relative z-10 flex min-w-0 flex-1 items-center justify-center" key={stop.stopId} title={`${shop?.name ?? `Stop ${stop.sequence}`}: ${stop.status}`}>
              <span className={`h-3.5 w-3.5 rounded-full border-2 bg-white shadow-sm sm:h-4 sm:w-4 ${statusDotClass(stop, currentStopId)}`} />
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-black text-dairy-muted">
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-600" /> Current</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-dairy-green" /> Delivered</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /> Cancelled</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full border border-dairy-line bg-white" /> Pending</span>
      </div>
    </article>
  );
}
