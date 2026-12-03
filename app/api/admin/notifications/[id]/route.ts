import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null) as { isRead?: unknown } | null;
  if (!body || typeof body.isRead !== "boolean") return NextResponse.json({ error: "isRead must be true or false." }, { status: 400 });
  const { id } = await context.params;
  try {
    const notification = await prisma.notification.update({ where: { id }, data: { isRead: body.isRead }, select: { id: true, isRead: true } });
    return NextResponse.json({ notificationId: notification.id, isRead: notification.isRead });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") return NextResponse.json({ error: "Notification not found." }, { status: 404 });
    return NextResponse.json({ error: "Unable to update notification." }, { status: 500 });
  }
}
