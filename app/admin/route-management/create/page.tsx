"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Route, Save, Store, UserRound } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FormField, inputClassName } from "@/app/components/admin/FormField";
import { routeId as getRouteId, routeName as getRouteName, shopId, shopName } from "@/app/components/admin/management-utils";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";

type FormErrors = {
  routeName: string;
  driverId: string;
  shopIds: string;
};

export default function CreateRoutePage() {
  const [routeName, setRouteName] = useState("");
  const [driverId, setDriverId] = useState("");
  const [selectedShopIds, setSelectedShopIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({ routeName: "", driverId: "", shopIds: "" });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [editId, setEditId] = useState("");
  const [driverOptions, setDriverOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [hasCreatedRoute, setHasCreatedRoute] = useState(false);
  const savedRoutes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const savedShops = useShopStore((state) => state.shops);
  const editingRoute = savedRoutes.find((route) => getRouteId(route) === editId);

  const previewStatus = useMemo(() => {
    if (isSaving) return "Saving";
    if (hasCreatedRoute) return "Created";
    if (routeName.trim()) return "Ready to save";
    return "Waiting for route name";
  }, [hasCreatedRoute, isSaving, routeName]);

  const selectedDriverName = driverOptions.find((driver) => driver.id === driverId)?.name ?? "";
  const selectedShops = useMemo(
    () => savedShops.filter((shop) => selectedShopIds.includes(shopId(shop))),
    [savedShops, selectedShopIds],
  );

  useEffect(() => {
    void refreshAdminRouteData().then(setDriverOptions).catch((cause: unknown) => {
      setMessage(cause instanceof Error ? cause.message : "Unable to load saved data.");
      setMessageType("error");
    });
  }, []);

  useEffect(() => {
    const nextEditId = new URLSearchParams(window.location.search).get("editId") ?? "";
    setEditId(nextEditId);
  }, []);

  useEffect(() => {
    if (!editingRoute) return;
    setRouteName(getRouteName(editingRoute));
    setDriverId(editingRoute.driverId ?? "");
    const explicitShopIds = editingRoute.shops ?? [];
    const stopShopIds = stops.filter((stop) => stop.routeId === editId).map((stop) => stop.shopId);
    const assignedShopIds = savedShops.filter((shop) => shop.routeId === editId).map((shop) => shopId(shop));
    setSelectedShopIds(Array.from(new Set([...explicitShopIds, ...stopShopIds, ...assignedShopIds])));
  }, [editId, editingRoute, savedShops, stops]);

  function toggleShop(nextShopId: string) {
    setSelectedShopIds((current) =>
      current.includes(nextShopId)
        ? current.filter((currentShopId) => currentShopId !== nextShopId)
        : [...current, nextShopId],
    );
    setErrors((current) => ({ ...current, shopIds: "" }));
    setMessage("");
    setMessageType("success");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || (!editId && hasCreatedRoute)) return;
    const nextErrors = {
      routeName: routeName.trim() ? "" : "Route name is required",
      driverId: editId && !driverId.trim() ? "Driver name is required" : "",
      shopIds: editId && !selectedShopIds.length ? "Select at least one shop" : "",
    };
    setErrors(nextErrors);
    if (nextErrors.routeName || nextErrors.driverId || nextErrors.shopIds) return;
    setIsSaving(true);
    setMessage("");
    try {
      const response = await fetch(editId ? `/api/admin/routes/${encodeURIComponent(editId)}` : "/api/admin/routes", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editId
          ? { name: routeName.trim(), driverId, shopIds: selectedShopIds }
          : { name: routeName.trim() }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(result?.error ?? "Could not save route.");
        setMessageType("error");
        return;
      }
      if (editId) setDriverOptions(await refreshAdminRouteData());
      else setHasCreatedRoute(true);
      setMessage(editId ? "Route edited. The same card is updated on View Routes." : "Route saved. It is now visible on View Routes.");
      setMessageType("success");
    } catch {
      setMessage("Unable to save route. Check your connection and try again.");
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AdminShell description={editId ? "Edit this route and its assigned shops" : "Create a route by name"} title={editId ? "Edit Route" : "Create Route"}>
      <form className="mx-auto grid max-w-4xl gap-4 lg:grid-cols-[minmax(0,1fr)_300px]" onSubmit={handleSubmit}>
        <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm">
          <div className="grid gap-4">
            <FormField error={errors.routeName} label="Route Name">
              <input className={inputClassName} disabled={isSaving} required value={routeName} onChange={(event) => { setRouteName(event.target.value); setErrors((current) => ({ ...current, routeName: "" })); setMessage(""); setMessageType("success"); setHasCreatedRoute(false); }} placeholder="RT-01" />
            </FormField>
            {editId ? (
              <>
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
                <FormField error={errors.shopIds} label="Select Shops">
                  <div className="max-h-72 overflow-y-auto rounded-xl border border-dairy-line bg-dairy-wash p-2">
                    <div className="grid gap-2">
                      {savedShops.map((shop) => {
                        const currentShopId = shopId(shop);
                        return (
                          <label className="flex items-start gap-3 rounded-lg bg-white p-3 text-sm font-bold text-dairy-ink shadow-sm" key={currentShopId}>
                            <input
                              checked={selectedShopIds.includes(currentShopId)}
                              className="mt-1 size-4 accent-dairy-green"
                              onChange={() => toggleShop(currentShopId)}
                              type="checkbox"
                            />
                            <span>
                              <span className="block">{shopName(shop)}</span>
                              <span className="mt-0.5 block text-xs font-semibold text-dairy-muted">{shop.address}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </FormField>
              </>
            ) : null}
          </div>
          {message ? (
            <p aria-live="polite" className={`mt-4 flex items-center gap-2 text-sm font-bold ${messageType === "error" ? "text-red-600" : "text-dairy-green"}`}>
              {messageType === "success" ? <CheckCircle2 aria-hidden="true" size={18} /> : null}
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
              {editId ? (
                <>
                  <p className="flex items-center gap-2"><UserRound aria-hidden="true" size={16} /><span className="font-semibold text-dairy-muted">{selectedDriverName || "Select driver"}</span></p>
                  <p className="flex items-center gap-2"><Store aria-hidden="true" size={16} /><span className="font-semibold text-dairy-muted">Total shops: {selectedShopIds.length}</span></p>
                  <p><span className="font-black text-dairy-ink">Status:</span> <span className="font-semibold text-dairy-muted">Editing</span></p>
                  <div>
                    <p className="font-black text-dairy-ink">Selected shops</p>
                    <ul className="mt-2 grid gap-1.5">
                      {selectedShops.length ? selectedShops.map((shop) => (
                        <li className="rounded-lg bg-dairy-wash px-3 py-2 font-semibold text-dairy-muted" key={shopId(shop)}>
                          {shopName(shop)}
                        </li>
                      )) : (
                        <li className="rounded-lg bg-dairy-wash px-3 py-2 font-semibold text-dairy-muted">No shops selected</li>
                      )}
                    </ul>
                  </div>
                </>
              ) : (
                <p><span className="font-black text-dairy-ink">Status:</span> <span className="font-semibold text-dairy-muted">{previewStatus}</span></p>
              )}
            </div>
          </section>
        </aside>

        <div className="lg:col-span-2">
          <button className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-dairy-green px-5 text-sm font-black text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto" disabled={isSaving || (!editId && hasCreatedRoute)} type="submit">
            <Save aria-hidden="true" size={18} />
            {isSaving ? "Saving Route…" : editId ? "Save Edited Route" : "Save Route"}
          </button>
        </div>
      </form>
    </AdminShell>
  );

}
