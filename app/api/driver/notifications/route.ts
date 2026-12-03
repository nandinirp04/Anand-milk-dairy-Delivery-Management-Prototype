import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireDriver } from "@/src/lib/auth/require-driver";

export async function GET(request: NextRequest) {
  const driver = await requireDriver(request);
  if (!driver) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const notifications = await prisma.notification.findMany({
      where: { DeliveryRun: { driverId: driver.id } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(notifications.map((item) => ({
      notificationId: item.id, title: item.title, message: item.message,
      type: item.type.toLowerCase(), isRead: item.isRead,
      createdAt: item.createdAt.toISOString(), runId: item.relatedRunId,
      stopId: item.relatedStopId,
    })));
  } catch {
    return NextResponse.json({ error: "Unable to load notifications." }, { status: 500 });
  }
}
