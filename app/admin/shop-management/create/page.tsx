"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, MapPin, Save, Store } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FormField, inputClassName } from "@/app/components/admin/FormField";
import { ownerName, shopContactNumber, shopId, shopName } from "@/app/components/admin/management-utils";
import { useShopStore } from "@/app/store/useShopStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import type { CreateShopPayload } from "@/app/types/admin-management";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";
import { isValidPhone } from "@/src/lib/validation/contact";
import { isValidGoogleMapsUrl } from "@/src/lib/validation/google-maps";

type FormErrors = Partial<Record<keyof CreateShopPayload, string>>;
const initialForm: CreateShopPayload = { shopName: "", ownerName: "", address: "", phone: "", routeId: "", googleMapUrl: "", latitude: "", longitude: "", status: "Active" };

export default function CreateShopPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [editId, setEditId] = useState("");
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const savedShops = useShopStore((state) => state.shops);
  const routes = useRouteStore((state) => state.routes);
  const editingShop = savedShops.find((shop) => shopId(shop) === editId);

  const hasSummary = useMemo(
    () => Boolean(form.shopName || form.ownerName || form.address || form.phone || form.googleMapUrl),
    [form],
  );

  useEffect(() => {
    void refreshAdminRouteData().catch((cause: unknown) => {
      setMessage(cause instanceof Error ? cause.message : "Unable to load saved shops.");
      setMessageType("error");
    });
  }, []);

  useEffect(() => {
    setEditId(new URLSearchParams(window.location.search).get("editId") ?? "");
  }, []);

  useEffect(() => {
    if (!editingShop) return;
    setForm({
      shopName: shopName(editingShop),
      ownerName: ownerName(editingShop),
      address: editingShop.address ?? "",
      phone: shopContactNumber(editingShop),
      googleMapUrl: editingShop.googleMapUrl ?? editingShop.mapUrl ?? "",
      routeId: editingShop.routeId ?? "",
      latitude: editingShop.lat === null || editingShop.lat === undefined ? "" : String(editingShop.lat),
      longitude: editingShop.lng === null || editingShop.lng === undefined ? "" : String(editingShop.lng),
      status: editingShop.status === "Inactive" ? "Inactive" : "Active",
    });
  }, [editingShop]);

  function updateField<TKey extends keyof CreateShopPayload>(key: TKey, value: CreateShopPayload[TKey]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setMessage("");
    setLocationMessage("");
  }

  function validate() {
    const nextErrors: FormErrors = {};
    if (!form.shopName.trim()) nextErrors.shopName = "Shop name is required";
    if (!form.ownerName.trim()) nextErrors.ownerName = "Owner name is required";
    if (!form.phone.trim()) nextErrors.phone = "Contact number is required";
    else if (!isValidPhone(form.phone)) nextErrors.phone = "Enter a valid phone number";
    if (!form.address.trim()) {
      nextErrors.address = "Full shop address is required";
    }
    if (form.googleMapUrl.trim() && !isValidGoogleMapsUrl(form.googleMapUrl)) {
      nextErrors.googleMapUrl = "Paste a valid Google Maps link";
    }
    const hasLatitude = Boolean(form.latitude.trim());
    const hasLongitude = Boolean(form.longitude.trim());
    if (hasLatitude !== hasLongitude) {
      nextErrors.latitude = "Enter both coordinates";
      nextErrors.longitude = "Enter both coordinates";
    } else if (hasLatitude && (!Number.isFinite(Number(form.latitude)) || Number(form.latitude) < -90 || Number(form.latitude) > 90)) {
      nextErrors.latitude = "Latitude must be between -90 and 90";
    } else if (hasLongitude && (!Number.isFinite(Number(form.longitude)) || Number(form.longitude) < -180 || Number(form.longitude) > 180)) {
      nextErrors.longitude = "Longitude must be between -180 and 180";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function useCurrentLocation() {
    setLocationMessage("");
    if (!navigator.geolocation) {
      setLocationMessage("This browser cannot get the current location. You can still save the shop without it.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((current) => ({ ...current, latitude: String(position.coords.latitude), longitude: String(position.coords.longitude) }));
        setLocationMessage("Shop location saved.");
        setLocating(false);
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. You can allow it in browser settings or save without a location."
          : error.code === error.POSITION_UNAVAILABLE
            ? "Current location is unavailable. You can save without it or paste a Google Maps link."
            : "It took too long to get your location. Please try again or save without it.";
        setLocationMessage(message);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    setMessage("");
    const payload = {
      shopName: form.shopName.trim(),
      ownerName: form.ownerName.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      googleMapUrl: form.googleMapUrl.trim(),
      latitude: form.latitude.trim(),
      longitude: form.longitude.trim(),
      routeId: form.routeId || null,
      status: form.status,
    };
    try {
      const response = await fetch(editId ? `/api/admin/shops/${encodeURIComponent(editId)}` : "/api/admin/shops", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(result?.error ?? "Could not save shop.");
        setMessageType("error");
        return;
      }
      await refreshAdminRouteData();
      setMessage(editId ? "Shop updated. The same card is updated on View Shops." : "Shop saved. It is now visible on View Shops.");
      setMessageType("success");
    } catch {
      setMessage("Unable to save shop. Check your connection and try again.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell description={editId ? "Update shop details" : "Create a shop record"} title={editId ? "Edit Shop" : "Create Shop"}>
      <form className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]" onSubmit={handleSubmit}>
        <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm sm:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField error={errors.shopName} label="Shop Name">
              <input required className={inputClassName} value={form.shopName} onChange={(event) => updateField("shopName", event.target.value)} placeholder="Enter shop name" />
            </FormField>
            <FormField error={errors.ownerName} label="Owner Name">
              <input required className={inputClassName} value={form.ownerName} onChange={(event) => updateField("ownerName", event.target.value)} placeholder="Enter owner name" />
            </FormField>
            <FormField error={errors.phone} label="Mobile Number">
              <input required autoComplete="tel" className={`${inputClassName} text-base`} value={form.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="Enter mobile number" />
            </FormField>
            <FormField label="Status">
              <select className={inputClassName} value={form.status} onChange={(event) => updateField("status", event.target.value as "Active" | "Inactive")}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </FormField>
            <div className="md:col-span-2">
              <FormField error={errors.address} label="Full Shop Address">
                <textarea required className={`${inputClassName} min-h-28 py-3 text-base`} value={form.address} onChange={(event) => updateField("address", event.target.value)} placeholder="House number, street, area and city" />
              </FormField>
            </div>
            <FormField label="Select Route (Optional)">
              <select className={`${inputClassName} text-base`} value={form.routeId ?? ""} onChange={(event) => updateField("routeId", event.target.value)}>
                <option value="">Unassigned</option>
                {routes.map((route) => <option key={route.routeId} value={route.routeId}>{route.name}</option>)}
              </select>
            </FormField>
            <div className="md:col-span-2">
              <FormField error={errors.googleMapUrl} label="Google Maps Link (Optional)">
                <input className={`${inputClassName} text-base`} inputMode="url" value={form.googleMapUrl} onChange={(event) => updateField("googleMapUrl", event.target.value)} placeholder="Paste a Google Maps link" />
              </FormField>
            </div>
            <div className="md:col-span-2 rounded-lg border border-dairy-line bg-dairy-wash p-4">
              <p className="text-sm font-bold text-dairy-ink">Shop location (Optional)</p>
              <p className="mt-1 text-sm text-dairy-muted">Use your device location, paste a Google Maps link, or leave both empty.</p>
              <button className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-dairy-line bg-white px-4 text-sm font-bold text-dairy-ink disabled:opacity-60" disabled={locating} onClick={useCurrentLocation} type="button">
                <MapPin aria-hidden="true" size={17} />{locating ? "Getting location…" : form.latitude && form.longitude ? "Update Current Location" : "Use Current Location"}
              </button>
              {locationMessage ? <p aria-live="polite" className="mt-2 text-sm font-semibold text-dairy-muted">{locationMessage}</p> : null}
              {form.latitude && form.longitude ? <p className="mt-2 text-sm font-semibold text-dairy-green">GPS location saved.</p> : null}
            </div>
          </div>
          {message ? (
            <p aria-live="polite" className={`mt-4 flex items-center gap-2 text-sm font-bold ${messageType === "error" ? "text-red-600" : "text-dairy-green"}`}>
              {messageType === "success" ? <CheckCircle2 aria-hidden="true" size={18} /> : null}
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
              <p><span className="font-black text-dairy-ink">Route:</span> <span className="font-semibold text-dairy-muted">{routes.find((route) => route.routeId === form.routeId)?.name ?? "Unassigned"}</span></p>
              <p><span className="font-black text-dairy-ink">Status:</span> <span className="font-semibold text-dairy-muted">{editId ? "Editing" : hasSummary ? "Draft" : "Waiting for details"}</span></p>
            </div>
          </section>
        </aside>

        <div className="xl:col-span-2">
          <button disabled={saving} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-dairy-green px-5 text-sm font-black text-white hover:bg-emerald-700 disabled:opacity-60 sm:w-auto" type="submit">
            <Save aria-hidden="true" size={18} />
            {saving ? "Saving…" : editId ? "Save Edited Shop" : "Save Shop"}
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
