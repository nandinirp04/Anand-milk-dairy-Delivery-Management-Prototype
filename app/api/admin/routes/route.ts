import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { routeWithStops, serializeRoute } from "@/src/lib/admin/serializers";

function parseRouteName(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.name !== "string" || !data.name.trim()) return null;
  return data.name.trim();
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const routes = await prisma.route.findMany({
    orderBy: { name: "asc" },
    include: routeWithStops,
  });
  return NextResponse.json(routes.map((route) => serializeRoute(route)));
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = parseRouteName(payload);
  if (!name) return NextResponse.json({ error: "Route name is required." }, { status: 400 });

  try {
    const duplicate = await prisma.route.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
      select: { id: true },
    });
    if (duplicate) return NextResponse.json({ error: "A route with this name already exists." }, { status: 409 });

    const created = await prisma.route.create({
      data: { id: `route-${randomUUID()}`, name },
      include: routeWithStops,
    });
    return NextResponse.json(serializeRoute(created), { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "A route with this name already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to create route." }, { status: 500 });
  }
}
