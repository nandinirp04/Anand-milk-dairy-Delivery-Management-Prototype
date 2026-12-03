import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      include: { DeliveryRun: { select: { routeId: true, driverId: true } } },
    });
    return NextResponse.json(notifications.map((notification) => ({
      notificationId: notification.id,
      type: notification.type.toLowerCase(),
      message: notification.message,
      title: notification.title,
      isRead: notification.isRead,
      createdAt: notification.createdAt.toISOString(),
      routeId: notification.DeliveryRun?.routeId,
      driverId: notification.DeliveryRun?.driverId,
      runId: notification.relatedRunId,
      stopId: notification.relatedStopId,
    })));
  } catch {
    return NextResponse.json({ error: "Unable to load notifications." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await prisma.notification.deleteMany();
    return NextResponse.json({ deleted: result.count });
  } catch {
    return NextResponse.json({ error: "Unable to clear notifications." }, { status: 500 });
  }
}
