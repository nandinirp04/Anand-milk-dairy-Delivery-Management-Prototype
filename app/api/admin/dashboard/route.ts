import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const [drivers, activeDrivers, routes, shops, deliveries, completedDeliveries, inProgressDeliveries, pendingDeliveries, deliveredStops, unreadNotifications] = await Promise.all([
      prisma.driver.count(),
      prisma.driver.count({ where: { status: "Active" } }),
      prisma.route.count(),
      prisma.shop.count(),
      prisma.deliveryRun.count(),
      prisma.deliveryRun.count({ where: { status: { equals: "COMPLETED", mode: "insensitive" } } }),
      prisma.deliveryRun.count({ where: { status: { equals: "IN_PROGRESS", mode: "insensitive" } } }),
      prisma.deliveryRun.count({ where: { status: { equals: "PENDING", mode: "insensitive" } } }),
      prisma.deliveryStop.count({ where: { status: { equals: "DELIVERED", mode: "insensitive" } } }),
      prisma.notification.count({ where: { isRead: false } }),
    ]);
    return NextResponse.json({ drivers, activeDrivers, routes, shops, deliveries, completedDeliveries, inProgressDeliveries, pendingDeliveries, deliveredStops, unreadNotifications });
  } catch {
    return NextResponse.json({ error: "Unable to load dashboard totals." }, { status: 500 });
  }
}
