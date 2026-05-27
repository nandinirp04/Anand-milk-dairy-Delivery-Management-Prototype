"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { BackButton } from "@/app/components/ui/BackButton";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useHistoryStore } from "@/app/store/useHistoryStore";

export default function AdminHistoryPage() {
  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const [filter, setFilter] = useState<"day" | "month">("day");
  const drivers = useDriverStore((state) => state.drivers);
  const sessions = useHistoryStore((state) => state.sessions);
  const comments = useHistoryStore((state) => state.comments);
  const visibleSessions = sessions.filter((session) =>
    filter === "day" ? session.date === today : session.date.startsWith(month),
  );

  return (
    <AdminShell description="Daily and monthly delivery records" title="History">
      <BackButton />
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          className={`min-h-12 rounded-2xl text-sm font-black ${filter === "day" ? "bg-blue-600 text-white" : "border border-dairy-line bg-white text-dairy-ink"}`}
          onClick={() => setFilter("day")}
          type="button"
        >
          Today
        </button>
        <button
          className={`min-h-12 rounded-2xl text-sm font-black ${filter === "month" ? "bg-blue-600 text-white" : "border border-dairy-line bg-white text-dairy-ink"}`}
          onClick={() => setFilter("month")}
          type="button"
        >
          This Month
        </button>
      </div>

      <section className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.85fr]">
        <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <History className="text-dairy-green" size={24} />
            <h2 className="text-2xl font-black">Route Sessions</h2>
          </div>
          <div className="mt-4 grid gap-3">
            {visibleSessions.map((session) => (
              <article className="rounded-2xl border border-dairy-line p-4" key={session.sessionId}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-black text-blue-700">{session.date}</p>
                    <h3 className="mt-1 text-xl font-black">
                      {drivers.find((driver) => driver.driverId === session.driverId)?.name ?? session.driverId}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-dairy-muted">{session.routeId}</p>
                  </div>
                  <StatusBadge status={session.status} />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-dairy-wash p-3">
                    <p className="text-xs font-black uppercase text-dairy-muted">Stops</p>
                    <p className="mt-1 text-xl font-black">{session.completedStops}</p>
                  </div>
                  <div className="rounded-xl bg-dairy-wash p-3">
                    <p className="text-xs font-black uppercase text-dairy-muted">Orders</p>
                    <p className="mt-1 text-xl font-black">{session.totalOrders}</p>
                  </div>
                  <div className="rounded-xl bg-dairy-wash p-3">
                    <p className="text-xs font-black uppercase text-dairy-muted">Distance</p>
                    <p className="mt-1 text-xl font-black">{session.totalDistance} km</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft">
          <h2 className="text-2xl font-black">Driver Comments</h2>
          <div className="mt-4 grid gap-3">
            {comments.map((comment) => (
              <div className="rounded-2xl border border-dairy-line p-4" key={comment.commentId}>
                <p className="text-sm font-black text-blue-700">{comment.driverId} - {comment.routeId}</p>
                <p className="mt-1 text-sm font-semibold text-dairy-muted">{comment.comment}</p>
                <p className="mt-2 text-xs font-bold text-dairy-muted">{new Date(comment.timestamp).toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </AdminShell>
  );
}
