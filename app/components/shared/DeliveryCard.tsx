"use client";

import { ClipboardCheck } from "lucide-react";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import type { Delivery } from "@/app/types";
import { mapDeliveryToCard } from "@/src/lib/view-models";

export function DeliveryCard({ delivery }: { delivery: Delivery }) {
  const routes = useRouteStore((state) => state.routes);
  const drivers = useDriverStore((state) => state.drivers);
  const vm = mapDeliveryToCard({ delivery, routes, drivers });

  return (
    <article className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dairy-wash text-dairy-green">
            <ClipboardCheck aria-hidden="true" size={20} />
          </div>
          <div>
            <h2 className="font-bold">{vm.routeLabel}</h2>
            <p className="mt-1 text-sm text-dairy-muted">{vm.driverName}</p>
          </div>
        </div>
        <StatusBadge status={vm.status} />
      </div>
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-dairy-muted">
          <span>
            {vm.completedStops}/{vm.totalStops} stops
          </span>
          <span>{vm.progress}%</span>
        </div>
        <ProgressBar value={vm.progress} />
      </div>
    </article>
  );
}
