"use client";

import { DriverShell } from "@/app/components/driver/DriverShell";
import { BackButton } from "@/app/components/ui/BackButton";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useHistoryStore } from "@/app/store/useHistoryStore";

export default function DriverHistoryPage() {
  const driverId = useAuthStore((state) => state.driverId);
  const sessions = useHistoryStore((state) => state.sessions).filter((session) => session.driverId === driverId);
  const comments = useHistoryStore((state) => state.comments).filter((comment) => comment.driverId === driverId);

  return (
    <DriverShell description="Your completed route sessions" title="My History">
      <BackButton />
      <section className="grid gap-4">
        {sessions.map((session) => (
          <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft" key={session.sessionId}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-black text-blue-700">{session.date}</p>
                <h2 className="mt-1 text-2xl font-black">{session.routeId}</h2>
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
      </section>
      <article className="mt-5 rounded-2xl border border-dairy-line bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-black">My Comments</h2>
        <div className="mt-4 grid gap-3">
          {comments.map((comment) => (
            <div className="rounded-2xl border border-dairy-line p-4" key={comment.commentId}>
              <p className="text-sm font-black text-blue-700">{comment.routeId} - {comment.stopId}</p>
              <p className="mt-1 text-sm font-semibold text-dairy-muted">{comment.comment}</p>
            </div>
          ))}
        </div>
      </article>
    </DriverShell>
  );
}
