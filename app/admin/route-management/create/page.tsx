"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Route, Save, UserRound } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FormField, inputClassName } from "@/app/components/admin/FormField";
import { routeId as getRouteId, routeName as getRouteName } from "@/app/components/admin/management-utils";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { createRouteWorkflow } from "@/src/application/workflows/admin-workflow";
import type { DeliveryRoute } from "@/src/domain/types";

export default function CreateRoutePage() {
  const [routeName, setRouteName] = useState("");
  const [driverId, setDriverId] = useState("");
  const [errors, setErrors] = useState({ routeName: "", driverId: "" });
  const [message, setMessage] = useState("");
  const [editId, setEditId] = useState("");
  const drivers = useDriverStore((state) => state.drivers);
  const savedRoutes = useRouteStore((state) => state.routes);
  const upsertRoute = useRouteStore((state) => state.upsertRoute);
  const editingRoute = savedRoutes.find((route) => getRouteId(route) === editId);

  const previewStatus = useMemo(() => {
    if (routeName && driverId) return "Ready to save";
    if (routeName || driverId) return "Draft";
    return "Waiting for route details";
  }, [driverId, routeName]);

  const driverOptions = useMemo(
    () => drivers.map((driver) => ({ id: driver.driverId, name: driver.name })),
    [drivers],
  );
  const selectedDriverName = driverOptions.find((driver) => driver.id === driverId)?.name ?? "";

  useEffect(() => {
    const nextEditId = new URLSearchParams(window.location.search).get("editId") ?? "";
    setEditId(nextEditId);
  }, []);

  useEffect(() => {
    if (!editingRoute) return;
    setRouteName(getRouteName(editingRoute));
    setDriverId(editingRoute.driverId ?? "");
  }, [editingRoute]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = {
      routeName: routeName.trim() ? "" : "Route name is required",
      driverId: driverId.trim() ? "" : "Driver name is required",
    };
    setErrors(nextErrors);
    if (nextErrors.routeName || nextErrors.driverId) return;
    if (editId) {
      const nextRoute: DeliveryRoute = {
        routeId: editId,
        name: routeName.trim(),
        driverId,
        stops: editingRoute && "stops" in editingRoute ? editingRoute.stops : [],
        status: editingRoute && "status" in editingRoute ? editingRoute.status : "Pending",
        progress: editingRoute && "progress" in editingRoute ? editingRoute.progress : 0,
        totalDistanceKm: editingRoute && "totalDistanceKm" in editingRoute ? editingRoute.totalDistanceKm : 0,
        nextStopId: editingRoute && "nextStopId" in editingRoute ? editingRoute.nextStopId : undefined,
      };
      upsertRoute(nextRoute);
      setMessage("Route edited. The same card is updated on View Routes.");
      return;
    }
    const savedRouteId = createRouteWorkflow({ name: routeName.trim(), driverId });
    setMessage(savedRouteId ? "Route saved. It is now visible on View Routes." : "Could not save route. Check the required fields.");
  }

  return (
    <AdminShell description={editId ? "Edit this route record" : "Create a route layout for future backend integration"} title={editId ? "Edit Route" : "Create Route"}>
      <form className="mx-auto grid max-w-4xl gap-4 lg:grid-cols-[minmax(0,1fr)_300px]" onSubmit={handleSubmit}>
        <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm">
          <div className="grid gap-4">
            <FormField error={errors.routeName} label="Route Name">
              <input className={inputClassName} value={routeName} onChange={(event) => { setRouteName(event.target.value); setMessage(""); }} placeholder="RT-01" />
            </FormField>
            <FormField error={errors.driverId} label="Assign Driver">
              <select className={inputClassName} value={driverId} onChange={(event) => { setDriverId(event.target.value); setMessage(""); }}>
                <option value="">Select driver</option>
                {driverOptions.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          {message ? (
            <p className="mt-4 flex items-center gap-2 text-sm font-bold text-dairy-green">
              <CheckCircle2 aria-hidden="true" size={18} />
              {message}
            </p>
          ) : null}
        </section>

        <aside className="grid gap-3 lg:sticky lg:top-5 lg:self-start">
          <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Route aria-hidden="true" className="text-dairy-green" size={18} />
              <h2 className="text-base font-black text-dairy-ink">Route Preview</h2>
            </div>
            <div className="mt-3 grid gap-2 text-sm">
              <p><span className="font-black text-dairy-ink">Route:</span> <span className="font-semibold text-dairy-muted">{routeName || "Not entered"}</span></p>
              <p className="flex items-center gap-2"><UserRound aria-hidden="true" size={16} /><span className="font-semibold text-dairy-muted">{selectedDriverName || "Select driver"}</span></p>
              <p><span className="font-black text-dairy-ink">Status:</span> <span className="font-semibold text-dairy-muted">{editId ? "Editing" : previewStatus}</span></p>
            </div>
          </section>
        </aside>

        <div className="lg:col-span-2">
          <button className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-dairy-green px-5 text-sm font-black text-white hover:bg-emerald-700 sm:w-auto" type="submit">
            <Save aria-hidden="true" size={18} />
            {editId ? "Save Edited Route" : "Save Route"}
          </button>
        </div>
      </form>
    </AdminShell>
  );

}
