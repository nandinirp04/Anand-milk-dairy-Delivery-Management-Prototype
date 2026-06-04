"use client";

import Link from "next/link";
import { MapPinned, Pencil, Phone, Trash2, UserRound } from "lucide-react";
import type { ApiRoute, ApiShop } from "@/app/types/admin-management";
import { ownerName, routeLabelForShop, shopContactNumber, shopDailyDemandLiters, shopId, shopMapUrl, shopName, shopStatusLabel } from "@/app/components/admin/management-utils";

export function ShopManagementCard({
  shop,
  routes,
  onDelete,
}: {
  shop: ApiShop;
  routes: ApiRoute[];
  onDelete: () => void;
}) {
  const mapUrl = shopMapUrl(shop);
  const contactNumber = shopContactNumber(shop);
  const dailyDemandLiters = shopDailyDemandLiters(shop);

  return (
    <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-dairy-green/40 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-black text-dairy-ink">{shopName(shop)}</h3>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-dairy-green ring-1 ring-emerald-100">
          {shopStatusLabel(shop)}
        </span>
      </div>
      <div className="mt-4 grid gap-2 text-sm font-semibold text-dairy-muted">
        <p className="flex items-center gap-2">
          <UserRound aria-hidden="true" size={16} />
          {ownerName(shop)}
        </p>
        <p><span className="font-black text-dairy-ink">Route:</span> {routeLabelForShop(shop, routes)}</p>
        <p>{shop.address}</p>
        <p>{contactNumber}</p>
        {dailyDemandLiters ? <p><span className="font-black text-dairy-ink">Daily demand:</span> {dailyDemandLiters} L</p> : null}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <a
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-black text-dairy-ink transition hover:border-dairy-green hover:bg-emerald-50 hover:text-dairy-green"
          href={`tel:${contactNumber.replace(/\s/g, "")}`}
        >
          <Phone aria-hidden="true" size={16} />
          Call
        </a>
        <a
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-sm font-black text-white transition hover:bg-blue-700 aria-disabled:pointer-events-none aria-disabled:opacity-50"
          href={mapUrl || "#"}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!mapUrl}
        >
          <MapPinned aria-hidden="true" size={16} />
          Open Map
        </a>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Link
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-black text-dairy-ink transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          href={`/admin/shop-management/create?editId=${encodeURIComponent(shopId(shop))}`}
        >
          <Pencil aria-hidden="true" size={16} />
          Edit
        </Link>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-100 px-3 text-sm font-black text-red-600 transition hover:bg-red-50"
          onClick={onDelete}
          type="button"
        >
          <Trash2 aria-hidden="true" size={16} />
          Delete
        </button>
      </div>
    </article>
  );
}
