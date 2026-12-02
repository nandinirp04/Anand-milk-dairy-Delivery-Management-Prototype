import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ClipboardList, Route, Truck } from "lucide-react";

const highlights = [
  {
    icon: Truck,
    title: "Driver workflow",
    text: "Start duty, view assigned route stops and update delivery status.",
  },
  {
    icon: ClipboardList,
    title: "Admin monitoring",
    text: "Manage drivers, routes, shops and daily delivery progress.",
  },
  {
    icon: Route,
    title: "Route operations",
    text: "Organize shop schedules and monitor assigned route activities.",
  },
];

export default function Home() {
  return (
    <main className="page-shell">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image alt="" aria-hidden="true" className="h-12 w-[72px] object-contain" height={1024} priority src="/images/anand-milk-dairy-logo.jpeg" width={1536} />
            <div>
              <p className="text-lg font-bold leading-tight">Anand Milk Dairy</p>
              <p className="text-sm text-dairy-muted">Dairy Delivery Management</p>
            </div>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-10 py-12 lg:grid-cols-[1fr_0.85fr]">
          <div>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight text-dairy-ink sm:text-5xl lg:text-6xl">
              Daily dairy delivery management.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-dairy-muted sm:text-lg">
              Manage routes, shops, drivers and daily delivery operations from one place.
            </p>

            <div className="mt-8 grid gap-3 sm:max-w-xl sm:grid-cols-2">
              <Link
                href="/driver/login/sign-in"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-dairy-green px-5 text-sm font-bold text-white shadow-soft transition hover:bg-emerald-700"
              >
                Driver Panel
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link
                href="/admin/login/sign-in"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-dairy-line bg-white px-5 text-sm font-bold text-dairy-ink transition hover:border-dairy-green hover:text-dairy-green"
              >
                Admin Panel
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </div>
          </div>

          <div className="panel overflow-hidden">
            <div className="border-b border-dairy-line bg-white px-5 py-4">
              <p className="small-label">Today</p>
              <p className="mt-1 text-xl font-bold">Morning Distribution</p>
            </div>
            <div className="grid gap-4 p-5">
              {highlights.map((item) => (
                <div
                  className="flex gap-4 rounded-lg border border-dairy-line bg-dairy-wash p-4"
                  key={item.title}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-dairy-green">
                    <item.icon aria-hidden="true" size={20} />
                  </div>
                  <div>
                    <p className="font-bold">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-dairy-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
