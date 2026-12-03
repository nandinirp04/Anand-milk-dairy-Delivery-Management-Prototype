import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import { serializeShop, validMapUrl } from "@/src/lib/admin/serializers";
import { isValidPhone } from "@/src/lib/validation/contact";
import { ShopRouteAssignmentError, syncShopRouteAssignment } from "@/src/application/workflows/shop-route-assignment";

type Context = { params: Promise<{ id: string }> };

function parseShopInput(value: unknown, existing?: {
  name: string; owner: string; phone: string; address: string; googleMapUrl: string | null; mapUrl: string | null;
  latitude: number | null; longitude: number | null; status: "Active" | "Inactive"; routeId: string | null;
}) {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  const name = data.shopName === undefined ? existing?.name : data.shopName;
  const owner = data.ownerName === undefined ? existing?.owner : data.ownerName;
  const phone = data.phone === undefined ? existing?.phone : data.phone;
  if (typeof name !== "string" || !name.trim()) return null;
  if (typeof owner !== "string" || !owner.trim()) return null;
  if (typeof phone !== "string" || !isValidPhone(phone)) return null;
  const addressValue = data.address === undefined ? existing?.address : data.address;
  const address = typeof addressValue === "string" ? addressValue.trim() : "";
  if (!address) return null;
  const mapValue = data.googleMapUrl === undefined ? (existing?.googleMapUrl ?? existing?.mapUrl ?? "") : data.googleMapUrl;
  const rawMapUrl = typeof mapValue === "string" ? mapValue.trim() : "";
  const mapUrl = rawMapUrl ? validMapUrl(rawMapUrl) : null;
  if (rawMapUrl && !mapUrl) return null;
  const latitudeValue = data.latitude === undefined ? existing?.latitude ?? null : data.latitude;
  const longitudeValue = data.longitude === undefined ? existing?.longitude ?? null : data.longitude;
  const latitude = latitudeValue === null || latitudeValue === "" ? null : Number(latitudeValue);
  const longitude = longitudeValue === null || longitudeValue === "" ? null : Number(longitudeValue);
  if ((latitude === null) !== (longitude === null)) return null;
  if (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) return null;
  if (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) return null;
  const status = data.status === undefined ? existing?.status ?? "Active" : data.status;
  if (status !== "Active" && status !== "Inactive") return null;
  const routeValue = data.routeId === undefined ? existing?.routeId ?? null : data.routeId;
  const routeId = routeValue === null || routeValue === "" ? null : typeof routeValue === "string" && routeValue.trim() ? routeValue.trim() : undefined;
  if (routeId === undefined) return null;
  return {
    name: name.trim(),
    owner: owner.trim(),
    phone: phone.trim(),
    address,
    googleMapUrl: mapUrl,
    mapUrl,
    latitude,
    longitude,
    status: status as "Active" | "Inactive",
    routeId,
  };
}

export async function PUT(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  try {
    const existing = await prisma.shop.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    const input = parseShopInput(body, existing);
    if (!input) return NextResponse.json({ error: "Enter a shop name, owner, valid mobile number, full address, valid optional Google Maps link, and paired GPS coordinates." }, { status: 400 });
    const duplicate = await prisma.shop.findFirst({
      where: { id: { not: id }, name: { equals: input.name, mode: "insensitive" }, phone: input.phone },
      select: { id: true },
    });
    if (duplicate) return NextResponse.json({ error: "A shop with this name and phone number already exists." }, { status: 409 });
    const updated = await prisma.$transaction(async (tx) => {
      await syncShopRouteAssignment(tx, id, existing.routeId, input.routeId);
      return tx.shop.update({ where: { id }, data: input });
    });
    return NextResponse.json(serializeShop(updated));
  } catch (error) {
    if (error instanceof ShopRouteAssignmentError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "P2002") return NextResponse.json({ error: "A shop with this name and phone number already exists." }, { status: 409 });
      if (error.code === "P2025") return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Unable to update shop." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const existing = await prisma.shop.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Shop not found." }, { status: 404 });
    const [routeStops, deliveryStops] = await Promise.all([
      prisma.routeStop.findMany({ where: { shopId: id }, select: { isActive: true, status: true, completedAt: true } }),
      prisma.deliveryStop.count({ where: { shopId: id } }),
    ]);
    const hasRelevantRouteStop = routeStops.some((stop) => stop.isActive || stop.status !== "Pending" || stop.completedAt);
    if (hasRelevantRouteStop || deliveryStops) {
      return NextResponse.json({ error: "This shop is referenced by route or delivery history and cannot be deleted." }, { status: 409 });
    }
    await prisma.$transaction(async (tx) => {
      await tx.routeStop.deleteMany({ where: { shopId: id, isActive: false, status: "Pending", completedAt: null } });
      await tx.shop.delete({ where: { id } });
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete shop." }, { status: 500 });
  }
}
