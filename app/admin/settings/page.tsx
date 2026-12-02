"use client";

import { useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";

export default function AdminSettingsPage() {
  const [compactMode, setCompactMode] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  return (
    <AdminShell description="Admin configuration" title="Settings">
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="panel p-5">
          <h2 className="text-lg font-bold">Operations Preferences</h2>
          <label className="mt-5 flex items-center justify-between rounded-lg border border-dairy-line p-4">
            <span>
              <span className="block font-bold">Compact tables</span>
              <span className="text-sm text-dairy-muted">Reduce table spacing for dense monitoring.</span>
            </span>
            <input checked={compactMode} onChange={(event) => setCompactMode(event.target.checked)} type="checkbox" />
          </label>
          <label className="mt-3 flex items-center justify-between rounded-lg border border-dairy-line p-4">
            <span>
              <span className="block font-bold">Auto-refresh dashboard</span>
              <span className="text-sm text-dairy-muted">Refresh operational dashboards automatically.</span>
            </span>
            <input checked={autoRefresh} onChange={(event) => setAutoRefresh(event.target.checked)} type="checkbox" />
          </label>
        </article>
        <article className="panel p-5">
          <h2 className="text-lg font-bold">Anand Milk Dairy</h2>
          <div className="mt-5 grid gap-3 text-sm text-dairy-muted">
            <p>Manage routes, shops, drivers and daily delivery operations.</p>
            <p>Share the public shop directory at /shops.</p>
            <p>Driver delivery updates are available in the Driver Panel.</p>
          </div>
        </article>
      </section>
    </AdminShell>
  );
}
