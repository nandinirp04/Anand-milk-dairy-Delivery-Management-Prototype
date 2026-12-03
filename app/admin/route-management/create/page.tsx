"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Route, Save } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FormField, inputClassName } from "@/app/components/admin/FormField";
import { refreshAdminRoutes } from "@/src/lib/admin/client-state";

export default function CreateRoutePage() {
  const [routeName, setRouteName] = useState("");
  const [editId, setEditId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasCreatedRoute, setHasCreatedRoute] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const previewStatus = useMemo(() => {
    if (isSaving) return "Saving";
    if (hasCreatedRoute) return "Created";
    if (editId) return "Editing";
    if (routeName.trim()) return "Ready to save";
    return "Waiting for route name";
  }, [editId, hasCreatedRoute, isSaving, routeName]);

  useEffect(() => {
    const nextEditId = new URLSearchParams(window.location.search).get("editId") ?? "";
    setEditId(nextEditId);
    if (!nextEditId) {
      void refreshAdminRoutes().catch((cause: unknown) => {
        setMessage(cause instanceof Error ? cause.message : "Unable to load saved routes.");
        setMessageType("error");
      });
      return;
    }
    let active = true;
    fetch(`/api/admin/routes/${encodeURIComponent(nextEditId)}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json().catch(() => null);
        if (!response.ok) throw new Error(result?.error ?? "Unable to load route.");
        if (active) setRouteName(typeof result.name === "string" ? result.name : "");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setMessage(cause instanceof Error ? cause.message : "Unable to load route.");
        setMessageType("error");
      });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const name = routeName.trim();
    if (!name) {
      setMessage("Route name is required.");
      setMessageType("error");
      return;
    }
    setIsSaving(true);
    setMessage("");
    try {
      const response = await fetch(editId ? `/api/admin/routes/${encodeURIComponent(editId)}` : "/api/admin/routes", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(result?.error ?? "Could not save route.");
        setMessageType("error");
        return;
      }
      await refreshAdminRoutes();
      setHasCreatedRoute(!editId);
      setMessage(editId ? "Route name updated." : "Route saved. It is now visible on View Routes.");
      setMessageType("success");
    } catch {
      setMessage("Unable to save route. Check your connection and try again.");
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AdminShell description={editId ? "Edit the route name" : "Create a route by name"} title={editId ? "Edit Route" : "Create Route"}>
      <form className="mx-auto grid max-w-4xl gap-4 lg:grid-cols-[minmax(0,1fr)_300px]" onSubmit={handleSubmit}>
        <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm">
          <FormField error={messageType === "error" && message.includes("required") ? message : ""} label="Route Name">
            <input className={inputClassName} disabled={isSaving} required value={routeName} onChange={(event) => { setRouteName(event.target.value); setMessage(""); setHasCreatedRoute(false); }} placeholder="RT-01" />
          </FormField>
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
              <p><span className="font-black text-dairy-ink">Route:</span> <span className="font-semibold text-dairy-muted">{routeName.trim() || "Not entered"}</span></p>
              <p><span className="font-black text-dairy-ink">Status:</span> <span className="font-semibold text-dairy-muted">{previewStatus}</span></p>
            </div>
          </section>
        </aside>

        <div className="lg:col-span-2">
          <button disabled={isSaving} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-dairy-green px-5 text-sm font-black text-white hover:bg-emerald-700 disabled:opacity-60" type="submit">
            <Save aria-hidden="true" size={18} />
            {isSaving ? "Saving…" : editId ? "Save Route" : "Save Route"}
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
