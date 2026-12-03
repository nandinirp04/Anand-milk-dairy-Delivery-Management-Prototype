"use client";

import { useEffect, useState } from "react";
import { DriverShell } from "@/app/components/driver/DriverShell";
import { BackButton } from "@/app/components/ui/BackButton";
import { StatusBadge } from "@/app/components/ui/StatusBadge";

type HistoryRun = { sessionId: string; routeId: string; routeName: string; date: string; status: string; completedStops: number; totalStops: number; startedAt: string | null; completedAt: string | null };

function historyBadge(status: string) {
  const normalized = status.toUpperCase();
  if (normalized === "COMPLETED") return "Completed" as const;
  if (normalized === "IN_PROGRESS") return "InProgress" as const;
  if (normalized === "CANCELLED") return "Cancelled" as const;
  return "Pending" as const;
}

export default function DriverHistoryPage() {
  const [runs, setRuns] = useState<HistoryRun[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void fetch("/api/driver/history", { cache: "no-store" }).then(async (response) => {
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Unable to load history.");
      setRuns(data as HistoryRun[]);
    }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Unable to load history.")).finally(() => setLoading(false));
  }, []);
  return <DriverShell description="Your completed route sessions" title="My History">
    <BackButton />
    {error ? <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
    <section className="mt-4 grid gap-4">
      {runs.map((run) => <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft" key={run.sessionId}>
        <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-black text-blue-700">{run.date}</p><h2 className="mt-1 text-2xl font-black">{run.routeName}</h2></div><StatusBadge status={historyBadge(run.status)} /></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-dairy-wash p-3"><p className="text-xs font-black uppercase text-dairy-muted">Delivered stops</p><p className="mt-1 text-xl font-black">{run.completedStops} / {run.totalStops}</p></div><div className="rounded-xl bg-dairy-wash p-3"><p className="text-xs font-black uppercase text-dairy-muted">Started</p><p className="mt-1 text-sm font-bold">{run.startedAt ? new Date(run.startedAt).toLocaleString() : "Not started"}</p></div></div>
      </article>)}
      {loading ? <p className="rounded-xl border border-dairy-line bg-white p-4 text-sm font-bold text-dairy-muted">Loading history…</p> : null}
      {!loading && !error && !runs.length ? <p className="rounded-xl border border-dairy-line bg-white p-4 text-sm font-bold text-dairy-muted">No persisted delivery history is available.</p> : null}
    </section>
  </DriverShell>;
}
