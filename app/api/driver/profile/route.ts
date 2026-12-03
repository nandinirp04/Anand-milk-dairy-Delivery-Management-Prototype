import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireDriver } from "@/src/lib/auth/require-driver";
import { isValidPhone } from "@/src/lib/validation/contact";

export async function PUT(request: NextRequest) {
  const authorized = await requireDriver(request);
  if (!authorized) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const payload = await request.json().catch(() => null) as { name?: unknown; phone?: unknown } | null;
  if (!payload || typeof payload.name !== "string" || !payload.name.trim() || typeof payload.phone !== "string" || !isValidPhone(payload.phone)) {
    return NextResponse.json({ error: "Enter a driver name and valid phone number." }, { status: 400 });
  }
  try {
    const driver = await prisma.driver.update({ where: { id: authorized.id }, data: { name: payload.name.trim(), phone: payload.phone.trim() }, select: { id: true, name: true, username: true, phone: true, status: true } });
    return NextResponse.json({ driverId: driver.id, ...driver });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "That phone number is already used by another driver." }, { status: 409 });
    return NextResponse.json({ error: "Unable to update driver profile." }, { status: 500 });
  }
}
