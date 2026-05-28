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

function mapPoint(shop: Shop) {
  if (shop.googleMapUrl && isUrl(shop.googleMapUrl)) return shop.googleMapUrl;
  if (shop.location && isUrl(shop.location)) return shop.location;
  if (shop.address && isUrl(shop.address)) return shop.address;
  if (shop.address && !isUrl(shop.address)) return `${shop.name}, ${shop.address}`;
  if (shop.location && !isUrl(shop.location)) return shop.location;
  if (shop.name) return shop.name;
  return `${shop.lat},${shop.lng}`;
}

export function getGoogleRouteUrl(stops: DeliveryStop[], shops: Shop[]) {
  const ordered = [...stops].sort((a, b) => a.sequence - b.sequence);
  const points = ordered
    .map((stop) => shops.find((shop) => shop.shopId === stop.shopId))
    .filter(Boolean) as Shop[];

  if (!points.length) return "#";
  if (points.length === 1) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapPoint(points[0]))}`;
  }

  const path = points.map((shop) => encodeURIComponent(mapPoint(shop))).join("/");
  return `https://www.google.com/maps/dir/${path}`;
}

export function RouteMap({ stops, shops, currentStopId }: RouteMapProps) {
  const orderedStops = [...stops].sort((a, b) => a.sequence - b.sequence);

  if (!orderedStops.length) {
    return (
      <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
        <h2 className="text-base font-black text-dairy-ink">Live Route</h2>
        <div className="mt-3 rounded-lg bg-dairy-wash p-4 text-center text-sm font-bold text-dairy-muted">
          Add stops to see the live route.
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-black text-dairy-ink">Live Route</h2>
        <a
          className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-black text-white hover:bg-blue-700"
          href={getGoogleRouteUrl(orderedStops, shops)}
          rel="noreferrer"
          target="_blank"
        >
          <Navigation aria-hidden="true" size={15} />
          Navigate
        </a>
      </div>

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
