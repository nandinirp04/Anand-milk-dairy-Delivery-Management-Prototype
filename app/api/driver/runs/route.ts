import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireDriver } from "@/src/lib/auth/require-driver";
import { startPersistedRun } from "@/src/application/workflows/persisted-delivery-workflow";

export async function GET(request: NextRequest) {
  const driver = await requireDriver(request);
  if (!driver) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const runs = await prisma.deliveryRun.findMany({ where: { driverId: driver.id }, orderBy: [{ runDate: "desc" }, { createdAt: "desc" }], include: { Route: { select: { id: true, name: true } }, DeliveryStop: { orderBy: { sequence: "asc" }, include: { Shop: { select: { id: true, name: true, phone: true, address: true, googleMapUrl: true, mapUrl: true, latitude: true, longitude: true } } } } } });
    return NextResponse.json(runs.map((run) => {
      const terminalStops = run.DeliveryStop.filter((stop) => ["DELIVERED", "FAILED", "SKIPPED"].includes(stop.status.toUpperCase())).length;
      return {
        deliveryId: run.id,
        routeId: run.routeId,
        routeName: run.Route.name,
        driverId: run.driverId,
        runDate: run.runDate.toISOString().slice(0, 10),
        status: run.status,
        startedAt: run.startedAt?.toISOString() ?? null,
        completedAt: run.completedAt?.toISOString() ?? null,
        completedStops: run.DeliveryStop.filter((stop) => stop.status.toUpperCase() === "DELIVERED").length,
        totalStops: run.DeliveryStop.length,
        progress: run.DeliveryStop.length ? Math.round((terminalStops / run.DeliveryStop.length) * 100) : 0,
        stops: run.DeliveryStop.map((stop) => ({ deliveryStopId: stop.id, routeStopId: stop.routeStopId, shopId: stop.shopId, sequence: stop.sequence, status: stop.status, deliveredAt: stop.deliveredAt?.toISOString() ?? null, shop: stop.Shop })),
      };
    }));
  } catch {
    return NextResponse.json({ error: "Unable to load delivery runs." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const driver = await requireDriver(request);
  if (!driver) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const payload = await request.json().catch(() => null) as { routeId?: unknown } | null;
  if (!payload || typeof payload.routeId !== "string" || !payload.routeId.trim()) return NextResponse.json({ error: "Route is required." }, { status: 400 });
  try {
    const result = await startPersistedRun(driver.id, payload.routeId.trim());
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
    const run = await prisma.deliveryRun.findUnique({ where: { id: result.runId }, select: { id: true, routeId: true, driverId: true, status: true, startedAt: true, runDate: true } });
    if (!run) return NextResponse.json({ error: "Unable to load the created delivery run." }, { status: 500 });
    return NextResponse.json({ deliveryId: run.id, ...run, startedAt: run.startedAt?.toISOString(), runDate: run.runDate.toISOString().slice(0, 10) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to start delivery run." }, { status: 500 });
  }
}
