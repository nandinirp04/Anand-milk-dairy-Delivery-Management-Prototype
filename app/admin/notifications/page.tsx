"use client";

import { Bell, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FilterDropdown } from "@/app/components/ui/FilterDropdown";
import type { NotificationType } from "@/app/types";

type SavedNotification = {
  notificationId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  routeId?: string;
  driverId?: string;
  stopId?: string | null;
};

const toneClass: Record<NotificationType, string> = {
  info: "border-blue-200 bg-blue-50 text-blue-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
};

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<SavedNotification[]>([]);
  const [typeFilter, setTypeFilter] = useState<"All" | NotificationType>("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/notifications", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error ?? "Unable to load notifications.");
        if (active) setNotifications((data as SavedNotification[]).map((item) => ({
          ...item,
          type: item.type === "success" || item.type === "warning" ? item.type : "info",
        })));
      })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load notifications."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredNotifications = useMemo(() => notifications.filter((notification) => typeFilter === "All" || notification.type === typeFilter), [notifications, typeFilter]);

  async function clearNotifications() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/notifications", { method: "DELETE" });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? "Unable to clear notifications.");
      setNotifications([]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to clear notifications.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell description="Review persisted system activity" title="Notifications">
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="panel flex items-center gap-3 p-4"><Bell className="text-dairy-green" size={20} /><div><p className="font-bold">{filteredNotifications.length} notifications</p><p className="text-sm text-dairy-muted">Saved delivery and route events</p></div></div>
        <div className="flex gap-3">
          <FilterDropdown onChange={(value) => setTypeFilter(value as "All" | NotificationType)} options={["All", "info", "success", "warning"]} value={typeFilter} />
          <button disabled={saving || !notifications.length} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-bold text-red-600 disabled:opacity-50" onClick={() => void clearNotifications()} type="button"><Trash2 aria-hidden="true" size={17} />{saving ? "Clearing…" : "Clear"}</button>
        </div>
      </div>
      {error ? <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
      <section className="mt-5 grid gap-3">
        {filteredNotifications.map((notification) => (
          <article className="panel p-4" key={notification.notificationId}>
            <div className="flex flex-wrap items-center justify-between gap-3"><span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${toneClass[notification.type]}`}>{notification.type}</span><span className="text-xs font-semibold text-dairy-muted">{new Date(notification.createdAt).toLocaleString()}</span></div>
            <p className="mt-3 font-bold">{notification.title}</p><p className="mt-1 font-semibold">{notification.message}</p>
            <p className="mt-1 text-sm text-dairy-muted">{[notification.driverId, notification.routeId, notification.stopId].filter(Boolean).join(" - ")}</p>
            <button className="mt-3 min-h-9 rounded-lg border border-dairy-line px-3 text-sm font-bold disabled:opacity-50" disabled={saving} onClick={async () => {
              setSaving(true); setError("");
              try {
                const response = await fetch(`/api/admin/notifications/${encodeURIComponent(notification.notificationId)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isRead: !notification.isRead }) });
                const result = await response.json().catch(() => null);
                if (!response.ok) throw new Error(result?.error ?? "Unable to update notification.");
                setNotifications((current) => current.map((item) => item.notificationId === notification.notificationId ? { ...item, isRead: result.isRead } : item));
              } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to update notification."); }
              finally { setSaving(false); }
            }} type="button">{notification.isRead ? "Mark unread" : "Mark read"}</button>
          </article>
        ))}
        {loading ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">Loading notifications…</p> : null}
        {!loading && !error && !filteredNotifications.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No persisted notifications are recorded.</p> : null}
      </section>
    </AdminShell>
  );
}
