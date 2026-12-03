import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const runs = await prisma.deliveryRun.findMany({
      orderBy: [{ runDate: "desc" }, { createdAt: "desc" }],
      include: { Route: { select: { id: true, name: true, totalDistanceKm: true } }, Driver: { select: { id: true, name: true, phone: true } }, DeliveryStop: { select: { id: true, shopId: true, sequence: true, status: true, deliveredAt: true } } },
    });
    return NextResponse.json(runs.map((run) => {
      const totalStops = run.DeliveryStop.length;
      const completedStops = run.DeliveryStop.filter((stop) => stop.status === "DELIVERED").length;
      const progressedStops = run.DeliveryStop.filter((stop) => ["DELIVERED", "FAILED", "SKIPPED"].includes(stop.status.toUpperCase())).length;
      const normalizedStatus = run.status.toUpperCase();
      const status = normalizedStatus === "COMPLETED" ? "Completed" : normalizedStatus === "IN_PROGRESS" ? "InProgress" : normalizedStatus === "CANCELLED" ? "Cancelled" : "Pending";
      return {
        deliveryId: run.id,
        routeId: run.routeId,
        routeName: run.Route.name,
        driverId: run.driverId,
        driverName: run.Driver.name,
        driverPhone: run.Driver.phone,
        runDate: run.runDate.toISOString().slice(0, 10),
        status,
        progress: totalStops ? Math.round((progressedStops / totalStops) * 100) : status === "Completed" ? 100 : 0,
        completedStops,
        totalStops,
        totalDistanceKm: run.Route.totalDistanceKm,
        startedAt: run.startedAt?.toISOString() ?? null,
        completedAt: run.completedAt?.toISOString() ?? null,
        stops: run.DeliveryStop,
      };
    }));
  } catch {
    return NextResponse.json({ error: "Unable to load delivery records." }, { status: 500 });
  }
}
