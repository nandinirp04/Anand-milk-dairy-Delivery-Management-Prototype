import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { routeWithStops, serializeRoute } from "@/src/lib/admin/serializers";

type Context = { params: Promise<{ id: string }> };

function parseRouteName(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.name !== "string" || !data.name.trim()) return null;
  return data.name.trim();
}

export async function GET(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const route = await prisma.route.findUnique({ where: { id }, include: routeWithStops });
    if (!route) return NextResponse.json({ error: "Route not found." }, { status: 404 });
    return NextResponse.json(serializeRoute(route));
  } catch {
    return NextResponse.json({ error: "Unable to load route." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const name = parseRouteName(await request.json().catch(() => null));
  if (!name) return NextResponse.json({ error: "A valid route name is required." }, { status: 400 });

  try {
    const route = await prisma.route.findUnique({ where: { id }, select: { id: true, name: true } });
    if (!route) return NextResponse.json({ error: "Route not found." }, { status: 404 });

    const duplicate = await prisma.route.findFirst({
      where: { id: { not: id }, name: { equals: name, mode: "insensitive" } },
      select: { id: true },
    });
    if (duplicate) return NextResponse.json({ error: "A route with this name already exists." }, { status: 409 });

    const updated = await prisma.route.update({
      where: { id },
      data: { name },
      include: routeWithStops,
    });
    return NextResponse.json(serializeRoute(updated));
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "A route with this name already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to update route." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const payload = await request.json().catch(() => null) as { driverId?: unknown } | null;
  if (!payload || !(payload.driverId === null || typeof payload.driverId === "string")) {
    return NextResponse.json({ error: "Choose a valid driver or clear the assignment." }, { status: 400 });
  }
  try {
    const route = await prisma.route.findUnique({ where: { id }, select: { id: true } });
    if (!route) return NextResponse.json({ error: "Route not found." }, { status: 404 });
    if (typeof payload.driverId === "string") {
      const driver = await prisma.driver.findUnique({ where: { id: payload.driverId }, select: { id: true } });
      if (!driver) return NextResponse.json({ error: "Driver not found." }, { status: 400 });
    }
    const updated = await prisma.route.update({ where: { id }, data: { driverId: payload.driverId }, include: routeWithStops });
    return NextResponse.json(serializeRoute(updated));
  } catch {
    return NextResponse.json({ error: "Unable to update route assignment." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const route = await prisma.route.findUnique({ where: { id }, select: { id: true } });
  if (!route) return NextResponse.json({ error: "Route not found." }, { status: 404 });
  try {
    const hasHistory = await prisma.deliveryRun.count({ where: { routeId: id } });
    if (hasHistory) return NextResponse.json({ error: "This route has delivery history and cannot be deleted." }, { status: 409 });
    await prisma.route.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete route." }, { status: 500 });
  }
}
