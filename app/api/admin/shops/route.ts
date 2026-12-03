import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { serializeShop, validMapUrl } from "@/src/lib/admin/serializers";
import { isValidPhone } from "@/src/lib/validation/contact";
import { ShopRouteAssignmentError, syncShopRouteAssignment } from "@/src/application/workflows/shop-route-assignment";

function parseShopInput(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.shopName !== "string" || !data.shopName.trim()) return null;
  if (typeof data.ownerName !== "string" || !data.ownerName.trim()) return null;
  if (typeof data.phone !== "string" || !isValidPhone(data.phone)) return null;
  const address = typeof data.address === "string" ? data.address.trim() : "";
  if (!address) return null;
  const rawMapUrl = typeof data.googleMapUrl === "string" ? data.googleMapUrl.trim() : "";
  const mapUrl = rawMapUrl ? validMapUrl(rawMapUrl) : null;
  if (rawMapUrl && !mapUrl) return null;
  const latitude = data.latitude === undefined || data.latitude === "" ? null : Number(data.latitude);
  const longitude = data.longitude === undefined || data.longitude === "" ? null : Number(data.longitude);
  if ((latitude === null) !== (longitude === null)) return null;
  if (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) return null;
  if (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) return null;
  if (data.status !== undefined && data.status !== "Active" && data.status !== "Inactive") return null;
  const routeId = data.routeId === undefined || data.routeId === null || data.routeId === "" ? null
    : typeof data.routeId === "string" && data.routeId.trim() ? data.routeId.trim() : undefined;
  if (routeId === undefined) return null;
  return {
    name: data.shopName.trim(),
    owner: data.ownerName.trim(),
    phone: data.phone.trim(),
    address,
    googleMapUrl: mapUrl,
    mapUrl,
    latitude,
    longitude,
    status: data.status === "Inactive" ? "Inactive" as const : "Active" as const,
    routeId,
  };
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const shops = await prisma.shop.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json(shops.map(serializeShop));
  } catch {
    return NextResponse.json({ error: "Unable to load shops." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const input = parseShopInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Enter a shop name, owner, valid mobile number, full address, valid optional Google Maps link, and paired GPS coordinates." }, { status: 400 });

  try {
    const duplicate = await prisma.shop.findFirst({
      where: { name: { equals: input.name, mode: "insensitive" }, phone: input.phone },
      select: { id: true },
    });
    if (duplicate) return NextResponse.json({ error: "A shop with this name and phone number already exists." }, { status: 409 });
    const created = await prisma.$transaction(async (tx) => {
      const shop = await tx.shop.create({ data: { id: `shop-${randomUUID()}`, ...input } });
      await syncShopRouteAssignment(tx, shop.id, null, input.routeId);
      return shop;
    });
    return NextResponse.json(serializeShop(created), { status: 201 });
  } catch (error) {
    if (error instanceof ShopRouteAssignmentError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "A shop with this name and phone number already exists." }, { status: 409 });
    return NextResponse.json({ error: "Unable to create shop." }, { status: 500 });
  }
}
