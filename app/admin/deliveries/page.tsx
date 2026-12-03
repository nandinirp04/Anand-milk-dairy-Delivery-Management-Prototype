"use client";

import { useEffect, useMemo, useState } from "react";
import { PackageCheck } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { SearchBar } from "@/app/components/ui/SearchBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";

type DeliveryRun = {
  deliveryId: string;
  routeId: string;
  routeName: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  runDate: string;
  startedAt: string | null;
  status: "Pending" | "InProgress" | "Completed" | "Cancelled";
  progress: number;
  completedStops: number;
  totalStops: number;
};

export default function AdminDeliveriesPage() {
  const [deliveries, setDeliveries] = useState<DeliveryRun[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch("/api/admin/deliveries", { cache: "no-store" }).then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error ?? "Unable to load delivery records.");
        return data as DeliveryRun[];
      }),
      refreshAdminRouteData(),
    ]).then(([runs]) => { if (active) setDeliveries(runs); })
      .catch((cause: unknown) => { if (active) setLoadError(cause instanceof Error ? cause.message : "Unable to load delivery records."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredDeliveries = useMemo(() => {
    const term = search.trim().toLowerCase();
    return deliveries.filter((delivery) => delivery.routeName.toLowerCase().includes(term));
  }, [deliveries, search]);

  return (
    <AdminShell description="Persisted delivery runs and progress" title="Deliveries">
      <SearchBar onChange={setSearch} placeholder="Search by route" value={search} />
      {loadError ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{loadError}</p> : null}
      <section className="mt-5 grid gap-4 lg:grid-cols-3">
        {filteredDeliveries.map((delivery) => (
          <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft" key={delivery.deliveryId}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dairy-wash text-dairy-green"><PackageCheck aria-hidden="true" size={20} /></div>
                <div><h2 className="font-bold">{delivery.routeName}</h2><p className="mt-1 text-sm text-dairy-muted">{delivery.driverName}</p><a className="text-sm font-semibold text-blue-700" href={`tel:${delivery.driverPhone.replace(/\s/g, "")}`}>{delivery.driverPhone}</a><p className="mt-1 text-xs text-dairy-muted">{delivery.startedAt ? new Date(delivery.startedAt).toLocaleString() : delivery.runDate}</p></div>
              </div>
              <StatusBadge status={delivery.status} />
            </div>
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-dairy-muted"><span>{delivery.completedStops}/{delivery.totalStops} stops</span><span>{delivery.progress}%</span></div>
              <ProgressBar value={delivery.progress} />
            </div>
          </article>
        ))}
        {loading ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted lg:col-span-3">Loading deliveries…</p> : null}
        {!loading && !loadError && !filteredDeliveries.length ? <div className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted lg:col-span-3"><p>No deliveries have been assigned yet.</p><p className="mt-1">Assigned deliveries will appear here when a route is assigned to a driver and a delivery run is created.</p></div> : null}
      </section>
    </AdminShell>
  );
}
