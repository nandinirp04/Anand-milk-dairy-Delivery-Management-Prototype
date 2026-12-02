import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { serializeShop, validMapUrl } from "@/src/lib/admin/serializers";

type Context = { params: Promise<{ id: string }> };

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

export async function PUT(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const input = parseShopInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Enter a shop name, route, valid map link or address, and positive demand." }, { status: 400 });
  const [existing, route] = await Promise.all([
    prisma.shop.findUnique({ where: { id }, select: { id: true, routeId: true } }),
    prisma.route.findUnique({ where: { id: input.routeId }, select: { id: true } }),
  ]);
  if (!existing) return NextResponse.json({ error: "Shop not found." }, { status: 404 });
  if (!route) return NextResponse.json({ error: "Select an existing route." }, { status: 400 });

  const updated = await prisma.$transaction(async (tx) => {
    const shop = await tx.shop.update({ where: { id }, data: input });
    if (existing.routeId !== route.id) {
      await tx.routeStop.deleteMany({ where: { shopId: id } });
      const lastStop = await tx.routeStop.aggregate({ where: { routeId: route.id }, _max: { sequence: true } });
      await tx.routeStop.create({
        data: {
          id: `stop-${randomUUID()}`,
          routeId: route.id,
          shopId: id,
          sequence: (lastStop._max.sequence ?? 0) + 1,
          quantity: input.dailyDemandLiters,
          items: [],
        },
      });
    } else {
      await tx.routeStop.updateMany({ where: { routeId: route.id, shopId: id }, data: {
        quantity: input.dailyDemandLiters,
        items: [],
      } });
    }
    return shop;
  });
  return NextResponse.json(serializeShop(updated));
}
