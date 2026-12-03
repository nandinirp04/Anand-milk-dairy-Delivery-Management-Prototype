import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { routeWithStops, serializeRoute } from "@/src/lib/admin/serializers";
import { requireDriver } from "@/src/lib/auth/require-driver";

export async function GET(request: NextRequest) {
  const authorized = await requireDriver(request);
  if (!authorized) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const [driver, routes, runs] = await Promise.all([
      prisma.driver.findUnique({ where: { id: authorized.id }, select: { id: true, name: true, username: true, phone: true, status: true } }),
      prisma.route.findMany({ where: { driverId: authorized.id }, orderBy: { name: "asc" }, include: routeWithStops }),
      prisma.deliveryRun.findMany({ where: { driverId: authorized.id }, orderBy: [{ runDate: "desc" }, { createdAt: "desc" }], include: { Route: { select: { id: true, name: true } }, DeliveryStop: { include: { Shop: { select: { id: true, name: true, phone: true, address: true, googleMapUrl: true, mapUrl: true, latitude: true, longitude: true, status: true, owner: true, routeId: true } } } } } }),
    ]);
    if (!driver) return NextResponse.json({ error: "Driver not found." }, { status: 404 });
    const stopShopIds = [...new Set(routes.flatMap((route) => route.stops.map((stop) => stop.shopId)))];
    const shops = stopShopIds.length ? await prisma.shop.findMany({ where: { id: { in: stopShopIds } } }) : [];
    return NextResponse.json({
      driver: { driverId: driver.id, ...driver },
      routes: routes.map(serializeRoute),
      shops: shops.map((shop) => ({ shopId: shop.id, id: shop.id, name: shop.name, shopName: shop.name, owner: shop.owner, ownerName: shop.owner, phone: shop.phone, contactNumber: shop.phone, address: shop.address, location: shop.address, googleMapUrl: shop.googleMapUrl, mapUrl: shop.mapUrl, lat: shop.latitude, lng: shop.longitude, status: shop.status, routeId: shop.routeId })),
      runs: runs.map((run) => ({
        deliveryId: run.id,
        routeId: run.routeId,
        routeName: run.Route.name,
        driverId: run.driverId,
        runDate: run.runDate.toISOString().slice(0, 10),
        status: run.status,
        startedAt: run.startedAt?.toISOString() ?? null,
        completedAt: run.completedAt?.toISOString() ?? null,
        stops: run.DeliveryStop.map((stop) => ({ deliveryStopId: stop.id, routeStopId: stop.routeStopId, shopId: stop.shopId, sequence: stop.sequence, status: stop.status, deliveredAt: stop.deliveredAt?.toISOString() ?? null, shop: stop.Shop })),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Unable to load driver data." }, { status: 500 });
  }
}
