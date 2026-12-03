import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireDriver } from "@/src/lib/auth/require-driver";

export async function GET(request: NextRequest) {
  const driver = await requireDriver(request);
  if (!driver) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const runs = await prisma.deliveryRun.findMany({
      where: { driverId: driver.id },
      orderBy: [{ runDate: "desc" }, { createdAt: "desc" }],
      include: { Route: { select: { name: true } }, DeliveryStop: { select: { status: true } } },
    });
    return NextResponse.json(runs.map((run) => ({
      sessionId: run.id,
      routeId: run.routeId,
      routeName: run.Route.name,
      date: run.runDate.toISOString().slice(0, 10),
      status: run.status,
      completedStops: run.DeliveryStop.filter((stop) => stop.status === "DELIVERED").length,
      totalStops: run.DeliveryStop.length,
      startedAt: run.startedAt?.toISOString() ?? null,
      completedAt: run.completedAt?.toISOString() ?? null,
    })));
  } catch {
    return NextResponse.json({ error: "Unable to load delivery history." }, { status: 500 });
  }
}
