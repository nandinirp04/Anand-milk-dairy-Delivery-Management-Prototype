import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { prisma } from "@/src/infrastructure/database/prisma";
import { isValidPhone } from "@/src/lib/validation/contact";
import { hashPassword } from "@/src/lib/auth/password";

type Context = { params: Promise<{ id: string }> };

function parseDriverInput(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.name !== "string" || !data.name.trim()) return null;
  if (typeof data.phone !== "string" || !isValidPhone(data.phone)) return null;
  if (data.status !== "Active" && data.status !== "Inactive") return null;
  const username = typeof data.username === "string" ? data.username.trim() : undefined;
  const password = typeof data.password === "string" && data.password ? data.password : undefined;
  if (username && !/^[a-zA-Z0-9._-]{3,32}$/.test(username)) return null;
  if (password && password.length < 8) return null;
  return { name: data.name.trim(), phone: data.phone.trim(), status: data.status as "Active" | "Inactive", username, password };
}

export async function PUT(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const input = parseDriverInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Driver name, phone, and status are required." }, { status: 400 });
  try {
    if (input.username) {
      const duplicateUsername = await prisma.driver.findFirst({ where: { id: { not: id }, username: { equals: input.username, mode: "insensitive" } }, select: { id: true } });
      if (duplicateUsername) return NextResponse.json({ error: "A driver with this username already exists." }, { status: 409 });
    }
    const updated = await prisma.$transaction(async (tx) => {
      const driver = await tx.driver.update({
        where: { id },
        data: { name: input.name, phone: input.phone, status: input.status, ...(input.username ? { username: input.username } : {}), ...(input.password ? { passwordHash: await hashPassword(input.password), isRegistered: true } : {}) },
        select: { id: true, name: true, username: true, phone: true, status: true },
      });
      if (input.status === "Inactive") {
        await tx.userSession.updateMany({ where: { userId: id, userType: "DRIVER", revokedAt: null }, data: { revokedAt: new Date() } });
      }
      return driver;
    });
    return NextResponse.json({ driverId: updated.id, ...updated });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "P2025") return NextResponse.json({ error: "Driver not found." }, { status: 404 });
      if (error.code === "P2002") return NextResponse.json({ error: "A driver with this phone number or username already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to update driver." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const driver = await prisma.driver.findUnique({ where: { id }, select: { id: true } });
    if (!driver) return NextResponse.json({ error: "Driver not found." }, { status: 404 });
    const [routes, deliveries] = await Promise.all([
      prisma.route.count({ where: { driverId: id } }),
      prisma.deliveryRun.count({ where: { driverId: id } }),
    ]);
    if (routes || deliveries) {
      return NextResponse.json({ error: "This driver is referenced by route or delivery history and cannot be deleted." }, { status: 409 });
    }
    await prisma.driver.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete driver." }, { status: 500 });
  }
}
