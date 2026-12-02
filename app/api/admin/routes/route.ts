import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { routeWithStops, serializeRoute } from "@/src/lib/admin/serializers";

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

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const routes = await prisma.route.findMany({
    orderBy: { name: "asc" },
    include: routeWithStops,
  });
  return NextResponse.json(routes.map((route) => serializeRoute(route)));
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = parseRouteInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Route name, driver, and at least one shop are required." }, { status: 400 });

  const driver = await prisma.driver.findUnique({ where: { id: input.driverId }, select: { id: true } });
  const shops = await prisma.shop.findMany({ where: { id: { in: input.shopIds } } });
  if (!driver || shops.length !== input.shopIds.length) {
    return NextResponse.json({ error: "Select an existing driver and shops." }, { status: 400 });
  }

  const id = `route-${randomUUID()}`;
  const created = await prisma.$transaction(async (tx) => {
    const route = await tx.route.create({ data: { id, name: input.name, driverId: input.driverId } });
    await tx.routeStop.deleteMany({ where: { shopId: { in: input.shopIds }, routeId: { not: id } } });
    await tx.shop.updateMany({ where: { id: { in: input.shopIds } }, data: { routeId: id } });
    await tx.routeStop.createMany({
      data: shops.map((shop) => ({
        id: `stop-${randomUUID()}`,
        routeId: id,
        shopId: shop.id,
        sequence: input.shopIds.indexOf(shop.id) + 1,
        quantity: shop.dailyDemandLiters,
        items: [],
      })),
    });
    return tx.route.findUniqueOrThrow({
      where: { id: route.id },
      include: routeWithStops,
    });
  });
  return NextResponse.json(serializeRoute(created), { status: 201 });
}
