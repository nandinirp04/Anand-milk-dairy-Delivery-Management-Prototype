import type { ApiRoute, ApiShop } from "@/app/types/admin-management";
import { anandLassiSeedRoutes, anandLassiSeedShops } from "@/src/lib/anand-lassi-seed-data";

export const demoDrivers = ["Mahesh Patil", "Rohan Jagtap", "Sunil Pawar"];

export const demoRoutes: ApiRoute[] = anandLassiSeedRoutes.map((route) => ({
  id: route.id,
  routeId: route.id,
  routeName: route.name,
  name: route.name,
  driverId: route.driverId,
  assignedDriverName: route.assignedDriverName,
  shops: route.shops,
  status: "Pending",
}));

export const demoShops: ApiShop[] = anandLassiSeedShops.map((shop) => ({
  id: shop.id,
  shopId: shop.id,
  shopName: shop.name,
  name: shop.name,
  ownerName: shop.ownerName,
  owner: shop.ownerName,
  contactNumber: shop.contactNumber,
  phone: shop.contactNumber,
  routeId: shop.routeId,
  address: shop.address,
  mapUrl: shop.mapUrl,
  googleMapUrl: shop.mapUrl,
  status: shop.status,
  dailyDemandLiters: shop.dailyDemandLiters,
  milkRequirement: shop.dailyDemandLiters,
}));
