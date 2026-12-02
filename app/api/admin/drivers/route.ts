import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const drivers = await prisma.driver.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, username: true, phone: true, status: true },
  });
  return NextResponse.json(drivers.map((driver) => ({ driverId: driver.id, ...driver })));
}
