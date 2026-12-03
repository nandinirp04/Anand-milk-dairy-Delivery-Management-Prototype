import { NextResponse } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function GET() {
  const shops = await prisma.shop.findMany({
    where: { status: "Active" },
    orderBy: [{ route: { name: "asc" } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      phone: true,
      address: true,
      googleMapUrl: true,
      mapUrl: true,
      routeId: true,
      route: { select: { id: true, name: true } },
    },
  });
  return NextResponse.json(shops.map((shop) => ({
    id: shop.id,
    shopId: shop.id,
    name: shop.name,
    shopName: shop.name,
    phone: shop.phone,
    contactNumber: shop.phone,
    address: shop.address,
    googleMapUrl: shop.googleMapUrl,
    mapUrl: shop.mapUrl,
    routeId: shop.routeId,
    routeName: shop.route?.name ?? "No route",
  })));
}
