"use client";

import Link from "next/link";
import { MapPinned, Pencil, Phone, Trash2 } from "lucide-react";
import type { ApiShop } from "@/app/types/admin-management";
import { shopContactNumber, shopDisplayAddress, shopMapUrl, shopName, shopStatusLabel } from "@/app/components/admin/management-utils";

export function ShopManagementCard({ shop, showStatus = true, adminActions = false, assignedRoute, onDelete }: { shop: ApiShop; showStatus?: boolean; adminActions?: boolean; assignedRoute?: string; onDelete?: () => void }) {
  const mapUrl = shopMapUrl(shop);
  const contactNumber = shopContactNumber(shop);

  return (
    <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-dairy-green/40 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-black text-dairy-ink">{shopName(shop)}</h3>
        </div>
        {showStatus ? (
          <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-dairy-green ring-1 ring-emerald-100">
            {shopStatusLabel(shop)}
          </span>
        ) : null}
      </div>
      <div className="mt-3 grid gap-1.5 text-sm font-semibold text-dairy-muted">
        {adminActions ? <p><span className="font-black text-dairy-ink">Owner:</span> {shop.ownerName ?? shop.owner ?? "Owner not available"}</p> : null}
        <p>{shopDisplayAddress(shop)}</p>
        <p>{contactNumber}</p>
        {adminActions ? <p><span className="font-black text-dairy-ink">Route:</span> {assignedRoute ?? "Unassigned"}</p> : null}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <a
          className="inline-flex min-h-10 min-w-0 w-full items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-black text-dairy-ink transition hover:border-dairy-green hover:bg-emerald-50 hover:text-dairy-green"
          href={`tel:${contactNumber.replace(/\s/g, "")}`}
        >
          <Phone aria-hidden="true" size={16} />
          Call
        </a>
        <a
          className="inline-flex min-h-10 min-w-0 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-sm font-black text-white transition hover:bg-blue-700 aria-disabled:pointer-events-none aria-disabled:opacity-50"
          href={mapUrl || "#"}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!mapUrl}
        >
          <MapPinned aria-hidden="true" size={16} />
          Open Map
        </a>
      </div>
      {adminActions ? (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Link className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-black text-dairy-ink hover:border-dairy-green hover:text-dairy-green" href={`/Create-Shop?editId=${encodeURIComponent(shop.shopId ?? shop.id ?? "")}`}>
            <Pencil aria-hidden="true" size={15} /> Edit
          </Link>
          <button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-black text-red-600 hover:bg-red-50" onClick={onDelete} type="button">
            <Trash2 aria-hidden="true" size={15} /> Delete
          </button>
        </div>
      ) : null}
    </article>
  );
}
