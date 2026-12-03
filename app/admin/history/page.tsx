"use client";

import { useEffect, useMemo, useState } from "react";
import { History } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { BackButton } from "@/app/components/ui/BackButton";
import { StatusBadge } from "@/app/components/ui/StatusBadge";

type HistoryRun = {
  sessionId: string;
  routeId: string;
  routeName: string;
  driverId: string;
  driverName: string;
  date: string;
  status: "Pending" | "InProgress" | "Completed";
  completedStops: number;
  totalStops: number;
  startTime: string;
  endTime: string | null;
};

export default function AdminHistoryPage() {
  const today = new Date().toLocaleDateString("en-CA");
  const month = today.slice(0, 7);
  const [filter, setFilter] = useState<"day" | "month">("day");
  const [runs, setRuns] = useState<HistoryRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/history", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error ?? "Unable to load delivery history.");
        if (active) setRuns(data as HistoryRun[]);
      })
      .catch((cause: unknown) => { if (active) setLoadError(cause instanceof Error ? cause.message : "Unable to load delivery history."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleRuns = useMemo(() => runs.filter((run) => filter === "day" ? run.date === today : run.date.startsWith(month)), [filter, month, runs, today]);

  return (
    <AdminShell description="Saved delivery run history" title="History">
      <BackButton />
      <div className="grid gap-3 sm:grid-cols-2">
        <button className={`min-h-12 rounded-2xl text-sm font-black ${filter === "day" ? "bg-blue-600 text-white" : "border border-dairy-line bg-white text-dairy-ink"}`} onClick={() => setFilter("day")} type="button">Today</button>
        <button className={`min-h-12 rounded-2xl text-sm font-black ${filter === "month" ? "bg-blue-600 text-white" : "border border-dairy-line bg-white text-dairy-ink"}`} onClick={() => setFilter("month")} type="button">This Month</button>
      </div>

      <section className="mt-5 grid gap-5">
        <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2"><History className="text-dairy-green" size={24} /><h2 className="text-2xl font-black">Delivery Runs</h2></div>
          <div className="mt-4 grid gap-3">
            {visibleRuns.map((run) => (
              <article className="rounded-2xl border border-dairy-line p-4" key={run.sessionId}>
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-sm font-black text-blue-700">{run.date}</p><h3 className="mt-1 text-xl font-black">{run.driverName}</h3><p className="mt-1 text-sm font-semibold text-dairy-muted">{run.routeName}</p></div>
                  <StatusBadge status={run.status} />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-dairy-wash p-3"><p className="text-xs font-black uppercase text-dairy-muted">Stops delivered</p><p className="mt-1 text-xl font-black">{run.completedStops} / {run.totalStops}</p></div>
                  <div className="rounded-xl bg-dairy-wash p-3"><p className="text-xs font-black uppercase text-dairy-muted">Started</p><p className="mt-1 text-sm font-bold">{new Date(run.startTime).toLocaleString()}</p></div>
                </div>
              </article>
            ))}
            {loading ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">Loading history…</p> : null}
            {loadError ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">{loadError}</p> : null}
            {!loading && !loadError && !visibleRuns.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No persisted delivery runs for this period.</p> : null}
          </div>
        </article>
      </section>
    </AdminShell>
  );
}
