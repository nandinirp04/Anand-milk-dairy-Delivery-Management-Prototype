"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, MapPinned, Phone, Play, SkipForward } from "lucide-react";
import { DriverShell } from "@/app/components/driver/DriverShell";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useRouteStore } from "@/app/store/useRouteStore";
import type { DeliveryRoute } from "@/src/domain/types";

type RunStop = { deliveryStopId: string; routeStopId: string; shopId: string; sequence: number; status: string; shop: { name: string; phone: string; address: string; googleMapUrl: string | null; mapUrl: string | null } };
type Run = { deliveryId: string; routeId: string; routeName: string; status: string; completedStops: number; totalStops: number; progress: number; stops: RunStop[] };

function badgeStatus(status: string) {
  const normalized = status.toUpperCase();
  if (normalized === "DELIVERED") return "Delivered" as const;
  if (normalized === "SKIPPED" || normalized === "FAILED" || normalized === "CANCELLED") return "Cancelled" as const;
  if (normalized === "COMPLETED") return "Completed" as const;
  if (normalized === "IN_PROGRESS") return "InProgress" as const;
  if (normalized === "ACTIVE") return "Active" as const;
  if (normalized === "INACTIVE") return "Inactive" as const;
  return "Pending" as const;
}

function mapsUrl(stop: RunStop) {
  const direct = stop.shop.googleMapUrl || stop.shop.mapUrl;
  if (direct?.startsWith("https://")) return direct;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stop.shop.address || stop.shop.name)}`;
}

export default function DriverDeliveriesPage() {
  const routes = useRouteStore((state) => state.routes);
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const loadRuns = useCallback(async () => {
    const response = await fetch("/api/driver/runs", { cache: "no-store" });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new Error(result?.error ?? "Unable to load delivery runs.");
    setRuns(result as Run[]);
  }, []);

  useEffect(() => {
    void loadRuns().catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Unable to load delivery runs.")).finally(() => setLoading(false));
  }, [loadRuns]);

  async function perform(key: string, url: string, method: string, body?: unknown) {
    setSaving(key); setError("");
    try {
      const response = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? "Unable to save delivery progress.");
      await loadRuns();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save delivery progress.");
    } finally { setSaving(""); }
  }

  return (
    <DriverShell description="Complete stops and update progress" title="Delivery Flow">
      {error ? <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
      <section className="grid gap-5">
        {routes.map((route: DeliveryRoute) => {
          const activeRun = runs.find((run) => run.routeId === route.routeId && ["PENDING", "IN_PROGRESS"].includes(run.status.toUpperCase()));
          return <article className="panel p-5" key={route.routeId}>
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{route.name}</h2><p className="mt-1 text-sm text-dairy-muted">{activeRun ? `${activeRun.completedStops} of ${activeRun.totalStops} stops delivered` : "Assigned route"}</p></div><StatusBadge status={badgeStatus(activeRun?.status ?? route.status)} /></div>
            {activeRun ? <div className="mt-4"><ProgressBar value={activeRun.progress} /></div> : null}
            {!activeRun ? <button className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white disabled:opacity-50" disabled={Boolean(saving) || loading} onClick={() => void perform(route.routeId, "/api/driver/runs", "POST", { routeId: route.routeId })} type="button"><Play size={17} />Start Route</button> : null}
            {activeRun ? <div className="mt-4 grid gap-3">{activeRun.stops.map((stop) => <div className="rounded-lg border border-dairy-line p-4" key={stop.deliveryStopId}>
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase text-dairy-muted">Stop {stop.sequence}</p><h3 className="mt-1 text-lg font-bold">{stop.shop.name}</h3><p className="mt-1 text-sm text-dairy-muted">{stop.shop.address}{stop.shop.phone ? ` · ${stop.shop.phone}` : ""}</p></div><StatusBadge status={badgeStatus(stop.status)} /></div>
              <div className="mt-3 flex flex-wrap gap-2">{stop.shop.phone ? <a className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-bold" href={`tel:${stop.shop.phone.replace(/\s/g, "")}`}><Phone size={16} />Call</a> : null}<a className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-bold" href={mapsUrl(stop)} rel="noreferrer" target="_blank"><MapPinned size={16} />Navigate</a>
              {stop.status.toUpperCase() === "PENDING" ? <><button className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-dairy-green px-3 text-sm font-bold text-white disabled:opacity-50" disabled={Boolean(saving)} onClick={() => void perform(stop.deliveryStopId, `/api/driver/runs/${encodeURIComponent(activeRun.deliveryId)}/stops/${encodeURIComponent(stop.deliveryStopId)}`, "PATCH", { status: "DELIVERED" })} type="button"><Check size={16} />Mark Delivered</button><button className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-bold disabled:opacity-50" disabled={Boolean(saving)} onClick={() => void perform(stop.deliveryStopId, `/api/driver/runs/${encodeURIComponent(activeRun.deliveryId)}/stops/${encodeURIComponent(stop.deliveryStopId)}`, "PATCH", { status: "SKIPPED" })} type="button"><SkipForward size={16} />Skip Stop</button></> : null}</div>
            </div>)}</div> : null}
          </article>;
        })}
        {loading ? <p className="panel p-4 text-sm font-semibold text-dairy-muted">Loading delivery runs…</p> : null}
        {!loading && !routes.length ? <p className="panel p-4 text-sm font-semibold text-dairy-muted">No routes are assigned to this driver.</p> : null}
        {!loading && routes.length > 0 && routes.every((route) => !runs.some((run) => run.routeId === route.routeId && ["PENDING", "IN_PROGRESS"].includes(run.status.toUpperCase()))) ? <p className="text-sm font-semibold text-dairy-muted">Completed runs: {runs.filter((run) => run.status.toUpperCase() === "COMPLETED").length}</p> : null}
      </section>
    </DriverShell>
  );
}
