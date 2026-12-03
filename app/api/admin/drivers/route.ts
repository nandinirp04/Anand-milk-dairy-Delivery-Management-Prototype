import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { prisma } from "@/src/infrastructure/database/prisma";
import { isValidPhone } from "@/src/lib/validation/contact";
import { hashPassword } from "@/src/lib/auth/password";

function parseDriverInput(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.name !== "string" || !data.name.trim()) return null;
  if (typeof data.phone !== "string" || !isValidPhone(data.phone)) return null;
  if (typeof data.username !== "string" || !/^[a-zA-Z0-9._-]{3,32}$/.test(data.username.trim())) return null;
  if (typeof data.password !== "string" || data.password.length < 8) return null;
  if (data.status !== undefined && data.status !== "Active" && data.status !== "Inactive") return null;
  return {
    name: data.name.trim(),
    username: data.username.trim(),
    password: data.password,
    phone: data.phone.trim(),
    status: data.status === "Inactive" ? "Inactive" as const : "Active" as const,
  };
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const drivers = await prisma.driver.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, username: true, phone: true, status: true },
    });
    return NextResponse.json(drivers.map((driver) => ({ driverId: driver.id, ...driver })));
  } catch {
    return NextResponse.json({ error: "Unable to load drivers." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = parseDriverInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Enter a valid driver name, username, phone number, and password of at least 8 characters." }, { status: 400 });
  try {
    const duplicateUsername = await prisma.driver.findFirst({ where: { username: { equals: input.username, mode: "insensitive" } }, select: { id: true } });
    if (duplicateUsername) return NextResponse.json({ error: "A driver with this username already exists." }, { status: 409 });
    const driver = await prisma.driver.create({ data: { id: `driver-${randomUUID()}`, name: input.name, phone: input.phone, status: input.status, username: input.username, passwordHash: await hashPassword(input.password), isRegistered: true } });
    return NextResponse.json({ driverId: driver.id, id: driver.id, name: driver.name, phone: driver.phone, status: driver.status }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "A driver with this phone number or username already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Unable to create driver." }, { status: 500 });
  }
}
