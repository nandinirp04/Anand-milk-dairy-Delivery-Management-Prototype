"use client";

import { useCallback, useEffect, useState } from "react";
import { DriverShell } from "@/app/components/driver/DriverShell";

type SavedNotification = { notificationId: string; title: string; message: string; type: string; isRead: boolean; createdAt: string };

export default function DriverNotificationsPage() {
  const [items, setItems] = useState<SavedNotification[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const load = useCallback(async () => {
    const response = await fetch("/api/driver/notifications", { cache: "no-store" });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error ?? "Unable to load notifications.");
    setItems(data as SavedNotification[]);
  }, []);
  useEffect(() => { void load().catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Unable to load notifications.")).finally(() => setLoading(false)); }, [load]);
  async function toggle(item: SavedNotification) {
    setSaving(item.notificationId); setError("");
    try {
      const response = await fetch(`/api/driver/notifications/${encodeURIComponent(item.notificationId)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isRead: !item.isRead }) });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Unable to update notification.");
      setItems((current) => current.map((notification) => notification.notificationId === item.notificationId ? { ...notification, isRead: data.isRead } : notification));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to update notification."); }
    finally { setSaving(""); }
  }
  return <DriverShell description="Route and delivery updates" title="Notifications">
    {error ? <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
    <section className="grid gap-3">{items.map((item) => <article className="rounded-xl border border-dairy-line bg-white p-4" key={item.notificationId}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">{item.title}</p><p className="mt-1 text-sm">{item.message}</p><p className="mt-2 text-xs text-dairy-muted">{new Date(item.createdAt).toLocaleString()}</p></div><button className="min-h-9 rounded-lg border border-dairy-line px-3 text-sm font-bold disabled:opacity-50" disabled={saving === item.notificationId} onClick={() => void toggle(item)} type="button">{item.isRead ? "Mark unread" : "Mark read"}</button></div>
    </article>)}
    {loading ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">Loading notifications…</p> : null}
    {!loading && !error && !items.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No saved notifications.</p> : null}</section>
  </DriverShell>;
}
