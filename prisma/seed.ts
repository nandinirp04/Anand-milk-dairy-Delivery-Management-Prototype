import { PrismaClient } from "@prisma/client";
import {
  anandLassiDrivers,
  anandLassiRoutes,
  anandLassiShops,
  anandLassiStops,
} from "../src/lib/anand-lassi-seed-data";

const prisma = new PrismaClient();

async function main() {
  await prisma.driver.createMany({
    data: anandLassiDrivers.map(({ driverId, name, username, phone, status }) => ({
      id: driverId,
      name,
      username,
      phone,
      status,
    })),
    skipDuplicates: true,
  });

  await prisma.route.createMany({
    data: anandLassiRoutes.map(({ routeId, name, driverId, status }) => ({
      id: routeId,
      name,
      driverId,
      status,
    })),
    skipDuplicates: true,
  });

  await prisma.shop.createMany({
    data: anandLassiShops.map((shop) => ({
      id: shop.shopId,
      name: shop.name,
      owner: shop.owner,
      phone: shop.phone,
      address: shop.address ?? shop.location,
      googleMapUrl: shop.googleMapUrl,
      mapUrl: shop.mapUrl,
      latitude: shop.lat,
      longitude: shop.lng,
      dailyDemandLiters: shop.milkRequirement,
      status: shop.status,
      routeId: shop.routeId,
    })),
    skipDuplicates: true,
  });

  await prisma.routeStop.createMany({
    data: anandLassiStops.map((stop) => ({
      id: stop.stopId,
      routeId: stop.routeId,
      shopId: stop.shopId,
      sequence: stop.sequence,
      quantity: stop.quantity,
      items: stop.items,
      status: stop.status,
      etaMinutes: stop.etaMinutes,
      distanceFromPreviousKm: stop.distanceFromPreviousKm,
      completedAt: stop.completedAt ? new Date(stop.completedAt) : null,
    })),
    skipDuplicates: true,
  });
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
