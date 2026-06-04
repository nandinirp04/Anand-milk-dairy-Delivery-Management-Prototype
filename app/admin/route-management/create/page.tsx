"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Route, Save, Store, UserRound } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FormField, inputClassName } from "@/app/components/admin/FormField";
import { routeId as getRouteId, routeName as getRouteName, shopId, shopName } from "@/app/components/admin/management-utils";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { addStopWorkflow, assignRouteWorkflow, createRouteWorkflow, removeStopWorkflow } from "@/src/application/workflows/admin-workflow";
import type { DeliveryRoute } from "@/src/domain/types";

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
  const [editId, setEditId] = useState("");
  const drivers = useDriverStore((state) => state.drivers);
  const savedRoutes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const upsertRoute = useRouteStore((state) => state.upsertRoute);
  const savedShops = useShopStore((state) => state.shops);
  const upsertShop = useShopStore((state) => state.upsertShop);
  const editingRoute = savedRoutes.find((route) => getRouteId(route) === editId);

  const previewStatus = useMemo(() => {
    if (routeName && driverId && selectedShopIds.length) return "Ready to save";
    if (routeName || driverId || selectedShopIds.length) return "Draft";
    return "Waiting for route details";
  }, [driverId, routeName, selectedShopIds.length]);

  const driverOptions = useMemo(
    () => drivers.map((driver) => ({ id: driver.driverId, name: driver.name })),
    [drivers],
  );
  const selectedDriverName = driverOptions.find((driver) => driver.id === driverId)?.name ?? "";
  const selectedShops = useMemo(
    () => savedShops.filter((shop) => selectedShopIds.includes(shopId(shop))),
    [savedShops, selectedShopIds],
  );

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
  }

  function syncRouteShops(targetRouteId: string, shopIds: string[]) {
    const selectedIds = new Set(shopIds);
    const latestStops = useRouteStore.getState().stops;

    latestStops
      .filter((stop) => (stop.routeId === targetRouteId && !selectedIds.has(stop.shopId)) || (selectedIds.has(stop.shopId) && stop.routeId !== targetRouteId))
      .forEach((stop) => removeStopWorkflow(stop.routeId, stop.stopId));

    useShopStore.getState().shops.forEach((shop) => {
      const currentShopId = shopId(shop);
      if (selectedIds.has(currentShopId)) {
        upsertShop({ ...shop, routeId: targetRouteId });
      } else if (shop.routeId === targetRouteId) {
        upsertShop({ ...shop, routeId: undefined });
      }
    });

    const currentStopShopIds = new Set(
      useRouteStore.getState().stops.filter((stop) => stop.routeId === targetRouteId).map((stop) => stop.shopId),
    );

    shopIds.forEach((nextShopId) => {
      if (currentStopShopIds.has(nextShopId)) return;
      const shop = useShopStore.getState().shops.find((item) => shopId(item) === nextShopId);
      if (!shop) return;
      addStopWorkflow(targetRouteId, {
        shopId: nextShopId,
        quantity: shop.milkRequirement,
        items: shop.orderItems,
      });
    });

    const latestRoute = useRouteStore.getState().routes.find((route) => route.routeId === targetRouteId);
    if (latestRoute) {
      upsertRoute({ ...latestRoute, shops: shopIds });
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = {
      routeName: routeName.trim() ? "" : "Route name is required",
      driverId: driverId.trim() ? "" : "Driver name is required",
      shopIds: selectedShopIds.length ? "" : "Select at least one shop",
    };
    setErrors(nextErrors);
    if (nextErrors.routeName || nextErrors.driverId || nextErrors.shopIds) return;
    if (editId) {
      const nextRoute: DeliveryRoute = {
        routeId: editId,
        name: routeName.trim(),
        driverId,
        shops: selectedShopIds,
        stops: editingRoute && "stops" in editingRoute ? editingRoute.stops : [],
        status: editingRoute && "status" in editingRoute ? editingRoute.status : "Pending",
        progress: editingRoute && "progress" in editingRoute ? editingRoute.progress : 0,
        totalDistanceKm: editingRoute && "totalDistanceKm" in editingRoute ? editingRoute.totalDistanceKm : 0,
        nextStopId: editingRoute && "nextStopId" in editingRoute ? editingRoute.nextStopId : undefined,
      };
      upsertRoute(nextRoute);
      assignRouteWorkflow(driverId, editId);
      syncRouteShops(editId, selectedShopIds);
      setMessage("Route edited. The same card is updated on View Routes.");
      return;
    }
    const savedRouteId = createRouteWorkflow({ name: routeName.trim(), driverId });
    if (savedRouteId) {
      syncRouteShops(savedRouteId, selectedShopIds);
    }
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
              <p className="flex items-center gap-2"><Store aria-hidden="true" size={16} /><span className="font-semibold text-dairy-muted">Total shops: {selectedShopIds.length}</span></p>
              <p><span className="font-black text-dairy-ink">Status:</span> <span className="font-semibold text-dairy-muted">{editId ? "Editing" : previewStatus}</span></p>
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
