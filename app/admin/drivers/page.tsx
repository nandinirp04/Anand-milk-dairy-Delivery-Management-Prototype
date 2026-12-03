"use client";

import { MapPinned, Phone, Plus, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { Drawer } from "@/app/components/ui/Drawer";
import { FilterDropdown } from "@/app/components/ui/FilterDropdown";
import { SearchBar } from "@/app/components/ui/SearchBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import type { DutyStatus } from "@/app/types";

export default function AdminDriversPage() {
  const { drivers, search, statusFilter, setSearch, setStatusFilter } = useDriverStore();
  const routes = useRouteStore((state) => state.routes);
  const [editingDriverId, setEditingDriverId] = useState<string | null>(null);
  const [viewedDriverId, setViewedDriverId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [initialPassword, setInitialPassword] = useState("");
  const [status, setStatus] = useState<DutyStatus>("Active");
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void refreshAdminRouteData().catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : "Unable to load database records."));
  }, []);

  const editingDriver = drivers.find((driver) => driver.driverId === editingDriverId);
  const viewedDriver = drivers.find((driver) => driver.driverId === viewedDriverId);
  const filteredDrivers = useMemo(
    () =>
      drivers.filter((driver) => {
        const matchesSearch = driver.name.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "All" || driver.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [drivers, search, statusFilter],
  );

  function resetForm() {
    setName("");
    setPhone("");
    setUsername("");
    setInitialPassword("");
    setStatus("Active");
    setEditingDriverId(null);
  }

  async function submitDriver() {
    setMessage("");
    if (!name.trim() || !phone.trim() || !username.trim() || (!editingDriver && initialPassword.length < 8) || (initialPassword && initialPassword.length < 8)) {
      setMessage("Enter the driver name, username, valid phone number, and a password of at least 8 characters for new accounts.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(editingDriver ? `/api/admin/drivers/${encodeURIComponent(editingDriver.driverId)}` : "/api/admin/drivers", {
        method: editingDriver ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), username: username.trim(), status, ...(initialPassword ? { password: initialPassword } : {}) }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(result?.error ?? "Unable to save driver.");
        return;
      }
      await refreshAdminRouteData();
      setMessage(editingDriver ? "Driver updated." : "Driver created.");
      resetForm();
    } catch {
      setMessage("Unable to save driver. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  function editDriver(driverId: string) {
    const driver = drivers.find((item) => item.driverId === driverId);
    if (!driver) return;
    setEditingDriverId(driver.driverId);
    setName(driver.name);
    setPhone(driver.phone);
    setUsername(driver.username ?? "");
    setInitialPassword("");
    setStatus(driver.status);
  }

  async function deleteDriver(driverId: string) {
    setMessage("");
    try {
      const response = await fetch(`/api/admin/drivers/${encodeURIComponent(driverId)}`, { method: "DELETE" });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(result?.error ?? "Unable to delete driver.");
        return;
      }
      await refreshAdminRouteData();
      setViewedDriverId(null);
      if (editingDriverId === driverId) resetForm();
      setMessage("Driver deleted.");
    } catch {
      setMessage("Unable to delete driver. Check your connection and try again.");
    }
  }

  async function toggleRouteAssignment(routeId: string, assigned: boolean) {
    if (!viewedDriver) return;
    setMessage("");
    try {
      const response = await fetch(`/api/admin/routes/${encodeURIComponent(routeId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driverId: assigned ? null : viewedDriver.driverId }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(result?.error ?? "Unable to update route assignment.");
        return;
      }
      await refreshAdminRouteData();
      setMessage(assigned ? "Driver unassigned from route." : "Route assigned to driver.");
    } catch {
      setMessage("Unable to update route assignment. Check your connection and try again.");
    }
  }

  return (
    <AdminShell description="Simple driver cards" title="Drivers">
      {loadError ? <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{loadError}</p> : null}
      {message ? <p aria-live="polite" className={`mb-4 rounded-lg border p-3 text-sm font-semibold ${message.includes("Unable") || message.includes("required") || message.includes("cannot") || message.includes("already") ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{message}</p> : null}
      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <SearchBar onChange={setSearch} placeholder="Search drivers" value={search} />
        <FilterDropdown onChange={(value) => setStatusFilter(value as "All" | DutyStatus)} options={["All", "Active", "Inactive"]} value={statusFilter} />
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white"
          onClick={() => {
            resetForm();
          }}
          type="button"
        >
          <Plus aria-hidden="true" size={17} />
          New Driver
        </button>
      </div>

      <section className="mt-5 grid gap-4 xl:grid-cols-[360px_1fr]">
        <article className="panel p-4 xl:sticky xl:top-4 xl:self-start">
          <h2 className="font-bold">{editingDriver ? "Edit Driver" : "Create Driver"}</h2>
          <div className="mt-4 grid gap-3">
            <input required className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setName(event.target.value)} placeholder="Driver name" value={name} />
            <input required className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setPhone(event.target.value)} placeholder="Phone" value={phone} />
            <input required className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setUsername(event.target.value)} placeholder="Login username" value={username} />
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" autoComplete="new-password" onChange={(event) => setInitialPassword(event.target.value)} placeholder={editingDriver ? "New password (optional)" : "Initial password (8+ characters)"} required={!editingDriver} type="password" value={initialPassword} />
            <FilterDropdown onChange={(value) => setStatus(value as DutyStatus)} options={["Active", "Inactive"]} value={status} />
            <button disabled={saving} className="min-h-11 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white disabled:opacity-60" onClick={() => void submitDriver()} type="button">
              {saving ? "Saving…" : editingDriver ? "Save Driver" : "Add Driver"}
            </button>
            {editingDriver ? (
              <button className="min-h-11 rounded-lg border border-dairy-line px-4 text-sm font-bold text-dairy-ink" onClick={resetForm} type="button">
                Cancel Edit
              </button>
            ) : null}
          </div>
        </article>

        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {filteredDrivers.map((driver) => (
          <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft" key={driver.driverId}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-dairy-wash text-dairy-green">
                  <User aria-hidden="true" size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-black">{driver.name}</h2>
                  <p className="mt-1 text-sm font-semibold text-dairy-muted">{driver.status === "Active" ? "Active" : "Idle"}</p>
                  <p className="mt-1 text-sm font-semibold text-dairy-muted">{driver.phone}</p>
                  <p className="mt-1 text-xs font-semibold text-dairy-muted">Login: {driver.username || "Not configured"}</p>
                </div>
              </div>
              <StatusBadge status={driver.status} />
            </div>
            <div className="mt-4 rounded-lg bg-dairy-wash p-3">
              <p className="text-xs font-black uppercase text-dairy-muted">Assigned Route</p>
              <p className="mt-1 text-base font-black text-dairy-ink">
                {routes.find((route) => route.driverId === driver.driverId)?.name ?? "No route assigned"}
              </p>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <a className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-dairy-line px-4 text-sm font-black text-dairy-ink hover:border-dairy-green hover:text-dairy-green" href={`tel:${driver.phone.replace(/\s/g, "")}`}>
                <Phone aria-hidden="true" size={18} />
                Call
              </a>
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-black text-white hover:bg-blue-700" href="/Routes">
                <MapPinned aria-hidden="true" size={18} />
                View Route
              </Link>
              <button className="min-h-12 rounded-xl border border-dairy-line text-sm font-black text-dairy-ink hover:border-blue-300 hover:text-blue-700" onClick={() => setViewedDriverId(driver.driverId)} type="button">
                View
              </button>
              <button className="min-h-12 rounded-xl border border-dairy-line text-sm font-black text-dairy-ink hover:border-dairy-green hover:text-dairy-green" onClick={() => editDriver(driver.driverId)} type="button">
                Edit
              </button>
            </div>
          </article>
        ))}
        {!loadError && !filteredDrivers.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No drivers found in the database.</p> : null}
        </div>
      </section>

      <Drawer onClose={() => setViewedDriverId(null)} open={Boolean(viewedDriver)} title="Driver Profile">
        {viewedDriver ? (
          <div className="grid gap-4 text-sm">
            <div>
              <p className="text-2xl font-bold">{viewedDriver.name}</p>
              <p className="mt-1 text-dairy-muted">{viewedDriver.phone}</p>
              <a className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-bold text-dairy-ink hover:border-dairy-green hover:text-dairy-green" href={`tel:${viewedDriver.phone.replace(/\s/g, "")}`}>
                <Phone aria-hidden="true" size={16} />
                Call Driver
              </a>
            </div>
            <StatusBadge status={viewedDriver.status} />
            <div className="grid gap-2">
              <p className="font-bold">Assigned routes</p>
              {routes.map((route) => {
                const assigned = route.driverId === viewedDriver.driverId;
                return <div className="flex items-center justify-between gap-3 rounded-lg border border-dairy-line p-3" key={route.routeId}><span>{route.name}{assigned ? " · Assigned" : ""}</span><button className="text-sm font-bold text-dairy-green" onClick={() => void toggleRouteAssignment(route.routeId, assigned)} type="button">{assigned ? "Unassign" : "Assign"}</button></div>;
              })}
              {!routes.length ? <p className="rounded-lg border border-dairy-line p-3 text-dairy-muted">No routes available</p> : null}
            </div>
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line text-sm font-bold text-dairy-ink"
              onClick={() => {
                editDriver(viewedDriver.driverId);
                setViewedDriverId(null);
              }}
              type="button"
            >
              Edit Driver
            </button>
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-200 text-sm font-bold text-red-600"
              onClick={() => {
                void deleteDriver(viewedDriver.driverId);
              }}
              type="button"
            >
              <Trash2 aria-hidden="true" size={16} />
              Delete Driver
            </button>
          </div>
        ) : null}
      </Drawer>
    </AdminShell>
  );
}
