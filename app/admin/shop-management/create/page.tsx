"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Save, Store } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FormField, inputClassName } from "@/app/components/admin/FormField";
import { ownerName, routeId, routeName, shopContactNumber, shopDailyDemandLiters, shopId, shopMapUrl, shopName } from "@/app/components/admin/management-utils";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import type { CreateShopPayload } from "@/app/types/admin-management";
import { addStopWorkflow, createShopWorkflow, removeStopWorkflow } from "@/src/application/workflows/admin-workflow";
import type { Shop } from "@/src/domain/types";

type FormErrors = Partial<Record<keyof CreateShopPayload, string>>;

const initialForm: CreateShopPayload = {
  shopName: "",
  ownerName: "",
  address: "",
  phone: "",
  routeId: "",
  googleMapUrl: "",
  dailyDemandLiters: 25,
};

export default function CreateShopPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState("");
  const [editId, setEditId] = useState("");
  const savedRoutes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const savedShops = useShopStore((state) => state.shops);
  const upsertShop = useShopStore((state) => state.upsertShop);
  const routes = savedRoutes;
  const editingShop = savedShops.find((shop) => shopId(shop) === editId);

  const hasSummary = useMemo(
    () => Boolean(form.shopName || form.ownerName || form.address || form.phone || form.googleMapUrl),
    [form],
  );
  const selectedRoute = routes.find((route) => routeId(route) === form.routeId);

  useEffect(() => {
    const nextEditId = new URLSearchParams(window.location.search).get("editId") ?? "";
    setEditId(nextEditId);
  }, []);

  useEffect(() => {
    if (!editingShop) return;
    setForm({
      shopName: shopName(editingShop),
      ownerName: ownerName(editingShop),
      address: editingShop.address ?? "",
      phone: shopContactNumber(editingShop),
      routeId: editingShop.routeId ?? "",
      googleMapUrl: shopMapUrl(editingShop),
      dailyDemandLiters: shopDailyDemandLiters(editingShop) || 25,
    });
  }, [editingShop]);

  function updateField<TKey extends keyof CreateShopPayload>(key: TKey, value: CreateShopPayload[TKey]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setMessage("");
  }

  function validate() {
    const nextErrors: FormErrors = {};
    if (!form.shopName.trim()) nextErrors.shopName = "Shop name is required";
    if (!form.routeId) nextErrors.routeId = "Select a route";
    if (!form.address.trim() && !form.googleMapUrl.trim()) {
      nextErrors.address = "Enter an address or Google Maps link";
      nextErrors.googleMapUrl = "Enter an address or Google Maps link";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    const addressOrMap = form.address.trim() || form.googleMapUrl.trim();
    const dailyDemandLiters = form.dailyDemandLiters || 25;
    const orderItems = [{ name: "Lassi", qty: dailyDemandLiters, unit: "L" }];
    if (editId) {
      const nextShop: Shop = {
        shopId: editId,
        name: form.shopName.trim(),
        owner: form.ownerName.trim() || "Anand Lassi Owner",
        address: form.address.trim(),
        location: addressOrMap,
        googleMapUrl: form.googleMapUrl.trim(),
        mapUrl: form.googleMapUrl.trim(),
        phone: form.phone.trim() || "+91 98765 43210",
        routeId: form.routeId,
        lat: editingShop && "lat" in editingShop ? editingShop.lat : 21.1702,
        lng: editingShop && "lng" in editingShop ? editingShop.lng : 72.8311,
        milkRequirement: dailyDemandLiters,
        orderItems,
        status: editingShop && "status" in editingShop ? editingShop.status : "Active",
      };
      upsertShop(nextShop);
      stops
        .filter((stop) => stop.shopId === editId && stop.routeId !== form.routeId)
        .forEach((stop) => removeStopWorkflow(stop.routeId, stop.stopId));
      const hasStopOnSelectedRoute = stops.some((stop) => stop.shopId === editId && stop.routeId === form.routeId);
      if (!hasStopOnSelectedRoute) {
        addStopWorkflow(form.routeId, {
          shopId: editId,
          quantity: nextShop.milkRequirement,
          items: nextShop.orderItems,
        });
      }
      setMessage("Shop edited. The same card is updated on View Shops.");
      return;
    }
    const shopId = createShopWorkflow({
      name: form.shopName.trim(),
      owner: form.ownerName.trim() || "Anand Lassi Owner",
      address: form.address.trim(),
      location: addressOrMap,
      googleMapUrl: form.googleMapUrl.trim(),
      mapUrl: form.googleMapUrl.trim(),
      phone: form.phone.trim() || "+91 98765 43210",
      routeId: form.routeId,
      milkRequirement: dailyDemandLiters,
      orderItems,
      status: "Active",
    });
    if (shopId) {
      addStopWorkflow(form.routeId, {
        shopId,
        quantity: dailyDemandLiters,
        items: orderItems,
      });
    }
    setMessage(shopId ? "Shop saved. It is now visible on View Shops." : "Could not save shop. Check the required fields.");
  }

  return (
    <AdminShell description={editId ? "Edit this shop record" : "Create a shop record layout for future backend integration"} title={editId ? "Edit Shop" : "Create Shop"}>
      <form className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]" onSubmit={handleSubmit}>
        <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm sm:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField error={errors.shopName} label="Shop Name">
              <input className={inputClassName} value={form.shopName} onChange={(event) => updateField("shopName", event.target.value)} placeholder="Enter shop name" />
            </FormField>
            <FormField error={errors.ownerName} label="Owner Name">
              <input className={inputClassName} value={form.ownerName} onChange={(event) => updateField("ownerName", event.target.value)} placeholder="Enter owner name" />
            </FormField>
            <FormField error={errors.phone} label="Contact Number">
              <input className={inputClassName} value={form.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="+91 98765 43210" />
            </FormField>
            <FormField error={errors.routeId} label="Select Route">
              <select className={inputClassName} value={form.routeId} onChange={(event) => updateField("routeId", event.target.value)}>
                <option value="">Select route</option>
                {routes.map((route) => (
                  <option key={routeId(route)} value={routeId(route)}>
                    {routeName(route)}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="md:col-span-2">
              <FormField error={errors.address} label="Address">
                <textarea className={`${inputClassName} min-h-28 py-3`} value={form.address} onChange={(event) => updateField("address", event.target.value)} placeholder="Full shop address" />
              </FormField>
            </div>
            <div className="md:col-span-2">
              <FormField error={errors.googleMapUrl} label="Google Maps Link / Location Picker">
                <input className={inputClassName} value={form.googleMapUrl} onChange={(event) => updateField("googleMapUrl", event.target.value)} placeholder="Paste Google Maps link" />
              </FormField>
            </div>
          </div>
          {message ? (
            <p className="mt-4 flex items-center gap-2 text-sm font-bold text-dairy-green">
              <CheckCircle2 aria-hidden="true" size={18} />
              {message}
            </p>
          ) : null}
        </section>

        <aside className="grid gap-4 xl:sticky xl:top-5 xl:self-start">
          <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <Store aria-hidden="true" className="text-dairy-green" size={18} />
              <h2 className="text-base font-black text-dairy-ink">Shop Summary</h2>
            </div>
            <div className="mt-4 grid gap-3 text-sm">
              <p><span className="font-black text-dairy-ink">Shop:</span> <span className="font-semibold text-dairy-muted">{form.shopName || "Not entered"}</span></p>
              <p><span className="font-black text-dairy-ink">Owner:</span> <span className="font-semibold text-dairy-muted">{form.ownerName || "Not entered"}</span></p>
              <p><span className="font-black text-dairy-ink">Route:</span> <span className="font-semibold text-dairy-muted">{selectedRoute ? routeName(selectedRoute) : "No route selected"}</span></p>
              <p><span className="font-black text-dairy-ink">Daily demand:</span> <span className="font-semibold text-dairy-muted">{form.dailyDemandLiters || 25} L</span></p>
              <p><span className="font-black text-dairy-ink">Status:</span> <span className="font-semibold text-dairy-muted">{editId ? "Editing" : hasSummary ? "Draft" : "Waiting for details"}</span></p>
            </div>
          </section>
        </aside>

        <div className="xl:col-span-2">
          <button className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-dairy-green px-5 text-sm font-black text-white hover:bg-emerald-700 sm:w-auto" type="submit">
            <Save aria-hidden="true" size={18} />
            {editId ? "Save Edited Shop" : "Save Shop"}
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
