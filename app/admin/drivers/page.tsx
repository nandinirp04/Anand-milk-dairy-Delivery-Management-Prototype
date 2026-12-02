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
import {
  assignRouteWorkflow,
  createDriverWorkflow,
  deleteDriverWorkflow,
  unassignRouteWorkflow,
  updateDriverWorkflow,
} from "@/src/application/workflows/admin-workflow";

export default function AdminDriversPage() {
  const { drivers, search, statusFilter, setSearch, setStatusFilter } = useDriverStore();
  const routes = useRouteStore((state) => state.routes);
  const [editingDriverId, setEditingDriverId] = useState<string | null>(null);
  const [viewedDriverId, setViewedDriverId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<DutyStatus>("Active");
  const [loadError, setLoadError] = useState("");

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
    setStatus("Active");
    setEditingDriverId(null);
  }

  function submitDriver() {
    if (!name.trim() || !phone.trim()) return;
    if (editingDriver) {
      updateDriverWorkflow(editingDriver.driverId, { name: name.trim(), phone: phone.trim(), status });
    } else {
      createDriverWorkflow({ name: name.trim(), phone: phone.trim(), status });
    }
    resetForm();
  }

  function editDriver(driverId: string) {
    const driver = drivers.find((item) => item.driverId === driverId);
    if (!driver) return;
    setEditingDriverId(driver.driverId);
    setName(driver.name);
    setPhone(driver.phone);
    setStatus(driver.status);
  }

  function toggleRoute(driverId: string, routeId: string, assigned: boolean) {
    if (assigned) {
      unassignRouteWorkflow(driverId, routeId);
      return;
    }
    assignRouteWorkflow(driverId, routeId);
  }

  return (
    <AdminShell description="Simple driver cards" title="Drivers">
      <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800">Driver create, edit, delete, and assignment actions are not connected to database write APIs yet.</p>
      {loadError ? <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{loadError}</p> : null}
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
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setName(event.target.value)} placeholder="Driver name" value={name} />
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setPhone(event.target.value)} placeholder="Phone" value={phone} />
            <FilterDropdown onChange={(value) => setStatus(value as DutyStatus)} options={["Active", "Inactive"]} value={status} />
            <button className="min-h-11 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white" onClick={submitDriver} type="button">
              {editingDriver ? "Save Driver" : "Add Driver"}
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
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-black text-white hover:bg-blue-700" href="/admin/route-management/view">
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
              <p className="font-bold">Assign routes</p>
              {routes.map((route) => {
                const assigned = viewedDriver.assignedRoutes.includes(route.routeId);
                return (
                  <label className="flex items-center justify-between rounded-lg border border-dairy-line p-3" key={route.routeId}>
                    <span>{route.name}</span>
                    <input checked={assigned} onChange={() => toggleRoute(viewedDriver.driverId, route.routeId, assigned)} type="checkbox" />
                  </label>
                );
              })}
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
                deleteDriverWorkflow(viewedDriver.driverId);
                setViewedDriverId(null);
                if (editingDriverId === viewedDriver.driverId) resetForm();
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
