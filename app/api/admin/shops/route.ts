import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { serializeShop, validMapUrl } from "@/src/lib/admin/serializers";

function parseShopInput(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.shopName !== "string" || !data.shopName.trim()) return null;
  if (typeof data.routeId !== "string" || !data.routeId.trim()) return null;
  const address = typeof data.address === "string" ? data.address.trim() : "";
  const rawMapUrl = typeof data.googleMapUrl === "string" ? data.googleMapUrl.trim() : "";
  if (rawMapUrl && !validMapUrl(rawMapUrl)) return null;
  if (!address && !rawMapUrl) return null;
  const demand = Number(data.dailyDemandLiters ?? 25);
  if (!Number.isFinite(demand) || demand <= 0) return null;
  return {
    name: data.shopName.trim(),
    owner: typeof data.ownerName === "string" && data.ownerName.trim() ? data.ownerName.trim() : "Anand Lassi Owner",
    phone: typeof data.phone === "string" && data.phone.trim() ? data.phone.trim() : "+91 98765 43210",
    address: address || rawMapUrl,
    mapUrl: validMapUrl(rawMapUrl),
    routeId: data.routeId,
    dailyDemandLiters: demand,
  };
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const shops = await prisma.shop.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(shops.map(serializeShop));
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = parseShopInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Enter a shop name, route, valid map link or address, and positive demand." }, { status: 400 });
  const route = await prisma.route.findUnique({ where: { id: input.routeId }, select: { id: true } });
  if (!route) return NextResponse.json({ error: "Select an existing route." }, { status: 400 });

  const created = await prisma.$transaction(async (tx) => {
    const shopId = `shop-${randomUUID()}`;
    const shop = await tx.shop.create({ data: { id: shopId, ...input } });
    const lastStop = await tx.routeStop.aggregate({ where: { routeId: route.id }, _max: { sequence: true } });
    await tx.routeStop.create({
      data: {
        id: `stop-${randomUUID()}`,
        routeId: route.id,
        shopId,
        sequence: (lastStop._max.sequence ?? 0) + 1,
        quantity: input.dailyDemandLiters,
        items: [],
      },
    });
    return shop;
  });
  return NextResponse.json(serializeShop(created), { status: 201 });
}
