import Link from "next/link";
import { Pencil, Store, Trash2, UserRound } from "lucide-react";
import type { ApiRoute, ApiShop } from "@/app/types/admin-management";
import { routeId, routeName, routeStatusLabel, shopId, shopName } from "@/app/components/admin/management-utils";

export function RouteManagementCard({
  route,
  driverName,
  routeShops,
  selected,
  onSelect,
  onDelete,
}: {
  route: ApiRoute;
  driverName?: string;
  routeShops: ApiShop[];
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const visibleShops = routeShops.slice(0, 4);

  return (
    <article
      className={`w-full rounded-xl border bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        selected ? "border-dairy-green ring-4 ring-dairy-green/10" : "border-dairy-line hover:border-dairy-green/50"
      }`}
    >
      <button className="block w-full text-left" onClick={onSelect} type="button">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="min-w-0 flex-1 text-base font-black text-dairy-ink">{routeName(route)}</h3>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-black text-dairy-green ring-1 ring-emerald-100">
            {routeStatusLabel(route)}
          </span>
        </div>
        <p className="mt-1.5 flex items-center gap-2 text-sm font-bold text-dairy-muted">
          <UserRound aria-hidden="true" size={15} />
          {driverName || route.assignedDriverName || route.driverName || "No driver assigned"}
        </p>
        <p className="mt-2 flex items-center gap-2 text-sm font-bold text-dairy-muted">
          <Store aria-hidden="true" size={15} />
          Total shops: {routeShops.length}
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {routeShops.length === 0 ? (
            <li className="rounded-full bg-dairy-wash px-2.5 py-1 text-xs font-bold text-dairy-muted">No shops assigned</li>
          ) : null}
          {visibleShops.map((shop) => (
            <li className="rounded-full bg-dairy-wash px-2.5 py-1 text-xs font-bold text-dairy-muted" key={shopId(shop)}>
              {shopName(shop)}
            </li>
          ))}
          {routeShops.length > visibleShops.length ? (
            <li className="rounded-full bg-dairy-wash px-2.5 py-1 text-xs font-bold text-dairy-muted">
              +{routeShops.length - visibleShops.length} more
            </li>
          ) : null}
        </ul>
      </button>
      <div className="mt-3 flex gap-2">
        <Link
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-dairy-line px-2 text-xs font-black text-dairy-ink transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          href={`/Create-Route?editId=${encodeURIComponent(routeId(route))}`}
        >
          <Pencil aria-hidden="true" size={14} />
          Edit
        </Link>
        <button
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-100 px-2 text-xs font-black text-red-600 transition hover:bg-red-50"
          onClick={onDelete}
          type="button"
        >
          <Trash2 aria-hidden="true" size={14} />
          Delete
        </button>
      </div>
    </article>
  );
}
