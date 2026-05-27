"use client";

import { Save, User } from "lucide-react";
import { useEffect, useState } from "react";
import { DriverShell } from "@/app/components/driver/DriverShell";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { getDriverRoutes } from "@/src/lib/selectors";

export default function DriverProfilePage() {
  const authDriverId = useAuthStore((state) => state.driverId);
  const drivers = useDriverStore((state) => state.drivers);
  const updateDriver = useDriverStore((state) => state.updateDriver);
  const routes = useRouteStore((state) => state.routes);
  const driver = drivers.find((item) => item.driverId === authDriverId) ?? drivers[0];
  const assignedRoutes = driver ? getDriverRoutes(routes, driver.driverId) : [];
  const [name, setName] = useState(driver?.name ?? "");
  const [phone, setPhone] = useState(driver?.phone ?? "");

  useEffect(() => {
    setName(driver?.name ?? "");
    setPhone(driver?.phone ?? "");
  }, [driver?.name, driver?.phone]);

  function saveProfile() {
    if (!driver || !name.trim() || !phone.trim()) return;
    updateDriver(driver.driverId, {
      name: name.trim(),
      phone: phone.trim(),
      status: driver.status,
    });
  }

  return (
    <DriverShell description="Driver account details" title="Profile">
      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <article className="panel p-5">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-dairy-mint text-dairy-green">
            <User aria-hidden="true" size={26} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{driver?.name ?? "Driver"}</h2>
            <p className="mt-1 text-sm text-dairy-muted">{driver?.phone ?? "-"}</p>
            {driver ? (
              <div className="mt-3">
                <StatusBadge status={driver.status} />
              </div>
            ) : null}
          </div>
        </div>
        <div className="mt-6 grid gap-3">
          <p className="font-bold">Assigned routes</p>
          {assignedRoutes.map((route) => (
            <div className="rounded-lg border border-dairy-line p-3" key={route.routeId}>
              <p className="font-semibold">{route.name}</p>
              <p className="text-sm text-dairy-muted">{route.progress}% complete</p>
            </div>
          ))}
        </div>
      </article>
      <article className="panel p-5">
        <h2 className="text-xl font-bold">Edit Profile</h2>
        <div className="mt-4 grid gap-3">
          <label className="grid gap-2 text-sm font-bold text-dairy-ink">
            Name
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm font-semibold outline-none focus:border-dairy-green" onChange={(event) => setName(event.target.value)} value={name} />
          </label>
          <label className="grid gap-2 text-sm font-bold text-dairy-ink">
            Phone number
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm font-semibold outline-none focus:border-dairy-green" onChange={(event) => setPhone(event.target.value)} value={phone} />
          </label>
          <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white hover:bg-dairy-green/90" onClick={saveProfile} type="button">
            <Save aria-hidden="true" size={17} />
            Save Profile
          </button>
        </div>
      </article>
      </section>
    </DriverShell>
  );
}
