import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const runs = await prisma.deliveryRun.findMany({
      orderBy: [{ runDate: "desc" }, { createdAt: "desc" }],
      include: { Route: { select: { name: true } }, Driver: { select: { name: true } }, DeliveryStop: { select: { status: true } } },
    });
    return NextResponse.json(runs.map((run) => ({
      sessionId: run.id,
      routeId: run.routeId,
      routeName: run.Route.name,
      driverId: run.driverId,
      driverName: run.Driver.name,
      date: run.runDate.toISOString().slice(0, 10),
      status: run.status.toUpperCase() === "COMPLETED" ? "Completed" : run.status.toUpperCase() === "IN_PROGRESS" ? "InProgress" : "Pending",
      completedStops: run.DeliveryStop.filter((stop) => stop.status === "DELIVERED").length,
      totalStops: run.DeliveryStop.length,
      startTime: run.startedAt?.toISOString() ?? run.createdAt.toISOString(),
      endTime: run.completedAt?.toISOString() ?? null,
    })));
  } catch {
    return NextResponse.json({ error: "Unable to load delivery history." }, { status: 500 });
  }
}
