"use client";

import { MapPinned } from "lucide-react";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import type { DeliveryRoute } from "@/app/types";
import { mapRouteToCard } from "@/src/lib/view-models";

export function RouteCard({ route }: { route: DeliveryRoute }) {
  const drivers = useDriverStore((state) => state.drivers);
  const shops = useShopStore((state) => state.shops);
  const stops = useRouteStore((state) => state.stops);
  const vm = mapRouteToCard({ route, stops, drivers, shops });

  return (
    <article className="rounded-xl border border-dairy-line bg-white p-3.5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-dairy-wash text-dairy-green">
            <MapPinned aria-hidden="true" size={18} />
          </div>
          <div>
            <h2 className="text-sm font-black">{vm.routeLabel}</h2>
            <p className="mt-1 text-xs font-semibold text-dairy-muted">{vm.driverName}</p>
          </div>
        </div>
        <StatusBadge status={vm.status} />
      </div>
      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-dairy-muted">
          <span>
            {vm.completedStops}/{vm.totalStops} stops
          </span>
          <span>{vm.progress}%</span>
        </div>
        <ProgressBar value={vm.progress} />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {vm.shopLabels.map((shopName) => (
          <span
            className="rounded-full border border-dairy-line bg-white px-2 py-0.5 text-[11px] font-semibold text-dairy-muted"
            key={shopName}
          >
            {shopName}
          </span>
        ))}
      </div>
    </article>
  );
}
