import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { routeWithStops, serializeRoute } from "@/src/lib/admin/serializers";

type Context = { params: Promise<{ id: string }> };

function parseRouteInput(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.name !== "string" || !data.name.trim()) return null;
  if (typeof data.driverId !== "string" || !data.driverId.trim()) return null;
  if (!Array.isArray(data.shopIds) || data.shopIds.some((id) => typeof id !== "string")) return null;
  const shopIds = [...new Set(data.shopIds as string[])];
  if (!shopIds.length) return null;
  return { name: data.name.trim(), driverId: data.driverId, shopIds };
}

export async function PUT(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const input = parseRouteInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Route name, driver, and at least one shop are required." }, { status: 400 });

  const [route, driver, shops] = await Promise.all([
    prisma.route.findUnique({ where: { id }, select: { id: true } }),
    prisma.driver.findUnique({ where: { id: input.driverId }, select: { id: true } }),
    prisma.shop.findMany({ where: { id: { in: input.shopIds } } }),
  ]);
  if (!route) return NextResponse.json({ error: "Route not found." }, { status: 404 });
  if (!driver || shops.length !== input.shopIds.length) return NextResponse.json({ error: "Select an existing driver and shops." }, { status: 400 });

  const updated = await prisma.$transaction(async (tx) => {
    await tx.shop.updateMany({ where: { routeId: id, id: { notIn: input.shopIds } }, data: { routeId: null } });
    await tx.routeStop.deleteMany({ where: { routeId: id, shopId: { notIn: input.shopIds } } });
    await tx.routeStop.deleteMany({ where: { shopId: { in: input.shopIds }, routeId: { not: id } } });
    await tx.shop.updateMany({ where: { id: { in: input.shopIds } }, data: { routeId: id } });
    await tx.route.update({ where: { id }, data: { name: input.name, driverId: input.driverId } });

    const existingStops = await tx.routeStop.findMany({ where: { routeId: id }, select: { shopId: true } });
    const existingShopIds = new Set(existingStops.map((stop) => stop.shopId));
    const missingShops = shops.filter((shop) => !existingShopIds.has(shop.id));
    const maxSequence = await tx.routeStop.aggregate({ where: { routeId: id }, _max: { sequence: true } });
    await tx.routeStop.createMany({
      data: missingShops.map((shop, index) => ({
        id: `stop-${randomUUID()}`,
        routeId: id,
        shopId: shop.id,
        sequence: (maxSequence._max.sequence ?? 0) + index + 1,
        quantity: shop.dailyDemandLiters,
        items: [],
      })),
    });
    return tx.route.findUniqueOrThrow({
      where: { id },
      include: routeWithStops,
    });
  });
  return NextResponse.json(serializeRoute(updated));
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const route = await prisma.route.findUnique({ where: { id }, select: { id: true } });
  if (!route) return NextResponse.json({ error: "Route not found." }, { status: 404 });
  await prisma.route.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
