"use client";

import { Phone, Store } from "lucide-react";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import type { Shop } from "@/app/types";

export function ShopCard({ shop }: { shop: Shop }) {
  return (
    <article className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dairy-wash text-dairy-green">
            <Store aria-hidden="true" size={20} />
          </div>
          <div>
            <h2 className="font-bold">{shop.name}</h2>
            <p className="mt-1 text-sm text-dairy-muted">{shop.address ?? shop.location}</p>
            <p className="mt-1 text-sm font-semibold text-dairy-muted">{shop.phone}</p>
          </div>
        </div>
        <StatusBadge status={shop.status} />
      </div>
      <a className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-dairy-line text-sm font-bold text-dairy-ink hover:border-dairy-green hover:text-dairy-green" href={`tel:${shop.phone.replace(/\s/g, "")}`}>
        <Phone aria-hidden="true" size={16} />
        Call Contact
      </a>
      <p className="mt-2 text-xs font-bold uppercase text-dairy-muted">Route: {shop.routeId ?? "Not assigned"}</p>
    </article>
  );
}
