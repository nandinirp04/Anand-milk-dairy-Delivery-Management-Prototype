import type { DeliveryRoute, DeliveryStop, Driver, Shop } from "@/src/domain/types";

export type AnandLassiSeedShop = {
  id: string;
  name: string;
  ownerName: string;
  contactNumber: string;
  routeId: string;
  address: string;
  mapUrl: string;
  status: "active";
  dailyDemandLiters: number;
};

export type AnandLassiSeedRoute = {
  id: string;
  name: string;
  driverId: string;
  assignedDriverName: string;
  shops: string[];
};

export const anandLassiSeedRoutes: AnandLassiSeedRoute[] = [
  {
    id: "route-001",
    name: "RT-01 - Anand Lassi City Side",
    driverId: "driver-001",
    assignedDriverName: "Mahesh Patil",
    shops: ["shop-001", "shop-002", "shop-003", "shop-004", "shop-005"],
  },
  {
    id: "route-002",
    name: "RT-02 - Anand Lassi Harsul / Pisadevi Side",
    driverId: "driver-002",
    assignedDriverName: "Rohan Jagtap",
    shops: ["shop-006", "shop-007", "shop-008", "shop-009", "shop-010", "shop-011"],
  },
];

export const anandLassiDrivers: Driver[] = [
  {
    driverId: "driver-001",
    name: "Mahesh Patil",
    username: "mahesh",
    password: "123456",
    phone: "+91 98765 43210",
    status: "Inactive",
    assignedRoutes: ["route-001"],
  },
  {
    driverId: "driver-002",
    name: "Rohan Jagtap",
    username: "rohan",
    password: "123456",
    phone: "+91 98765 43211",
    status: "Inactive",
    assignedRoutes: ["route-002"],
  },
  {
    driverId: "driver-003",
    name: "Sunil Pawar",
    username: "sunil",
    password: "123456",
    phone: "+91 98765 43212",
    status: "Inactive",
    assignedRoutes: [],
  },
];

export const anandLassiSeedShops: AnandLassiSeedShop[] = [
  {
    id: "shop-001",
    name: "Anand Lassi 001",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-001",
    address: "Anand Lassi 001, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/auet6hAzT7zurSEb7",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-002",
    name: "Anand Lassi 002",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-001",
    address: "Anand Lassi 002, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/148SstersKF2inw97",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-003",
    name: "Anand Lassi 003",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-001",
    address: "Anand Lassi 003, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/RvCNQhq3WAgtk5BeA",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-004",
    name: "Anand Lassi 004",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-001",
    address: "Anand Lassi 004, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/xb4tDw2mVyiZyCNJA?g_st=aw",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-005",
    name: "Anand Lassi 005",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-001",
    address: "Anand Lassi 005, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/zGacjP9dy8HMuwry9",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-006",
    name: "Anand Lassi 006",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-002",
    address: "Anand Lassi 006, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/7L2y8YW4vEMRv1ij6?g_st=aw",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-007",
    name: "Anand Lassi 007",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-002",
    address: "Anand Lassi 007, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/kUFfcS7n3HdQzYu1A?g_st=aw",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-008",
    name: "Anand Lassi 008",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-002",
    address: "Anand Lassi 008, Harsul, Chhatrapati Sambhajinagar, Maharashtra 431008",
    mapUrl: "https://maps.app.goo.gl/ysJMcdFZTAS4xt3x5?g_st=aw",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-009",
    name: "Anand Lassi 009",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-002",
    address: "Anand Lassi 009, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/raUmyuJeWSjxj3N37?g_st=aw",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-010",
    name: "Anand Lassi 010",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-002",
    address: "Anand Lassi 010, Pisadevi, Chhatrapati Sambhajinagar, Maharashtra 431008",
    mapUrl: "https://maps.app.goo.gl/yHNuTnWwGxX27dSc7?g_st=aw",
    status: "active",
    dailyDemandLiters: 25,
  },
  {
    id: "shop-011",
    name: "Anand Lassi 011",
    ownerName: "Anand Lassi Owner",
    contactNumber: "+91 98765 43210",
    routeId: "route-002",
    address: "Anand Lassi 011, Chhatrapati Sambhajinagar, Maharashtra",
    mapUrl: "https://maps.app.goo.gl/dTTtC5cqjfAKM9vY9?g_st=aw",
    status: "active",
    dailyDemandLiters: 25,
  },
];

export const anandLassiShops: Shop[] = anandLassiSeedShops.map((shop, index) => ({
  shopId: shop.id,
  name: shop.name,
  address: shop.address,
  location: shop.address,
  googleMapUrl: shop.mapUrl,
  mapUrl: shop.mapUrl,
  owner: shop.ownerName,
  phone: shop.contactNumber,
  routeId: shop.routeId,
  lat: 19.8762 + index * 0.004,
  lng: 75.3433 + index * 0.003,
  milkRequirement: shop.dailyDemandLiters,
  orderItems: [{ name: "Lassi", qty: shop.dailyDemandLiters, unit: "L" }],
  status: "Active",
}));

export const anandLassiStops: DeliveryStop[] = anandLassiSeedShops.map((shop, index) => ({
  stopId: `stop-${String(index + 1).padStart(3, "0")}`,
  shopId: shop.id,
  routeId: shop.routeId,
  quantity: shop.dailyDemandLiters,
  items: [{ name: "Lassi", qty: shop.dailyDemandLiters, unit: "L" }],
  status: "Pending",
  sequence: anandLassiSeedShops.filter((item) => item.routeId === shop.routeId && item.id <= shop.id).length,
  etaMinutes: 0,
  distanceFromPreviousKm: 0,
}));

export const anandLassiRoutes: DeliveryRoute[] = anandLassiSeedRoutes.map((route) => ({
  routeId: route.id,
  name: route.name,
  driverId: route.driverId,
  shops: route.shops,
  stops: anandLassiStops.filter((stop) => stop.routeId === route.id).map((stop) => stop.stopId),
  status: "Pending",
  progress: 0,
  totalDistanceKm: 0,
  nextStopId: anandLassiStops.find((stop) => stop.routeId === route.id)?.stopId,
}));

export const anandLassiDriverNamesById = new Map(
  anandLassiSeedRoutes.map((route) => [route.driverId, route.assignedDriverName]),
);
