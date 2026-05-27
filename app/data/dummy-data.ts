import type {
  Delivery,
  DeliveryOrder,
  DeliveryRoute,
  DeliveryStop,
  Driver,
  Notification,
  RouteSession,
  Shop,
  StopComment,
} from "@/app/types";
import { calculateRouteMetrics } from "@/app/utils/geo";

const driverNames = [
  ["Rajesh Patil", "rajesh"],
  ["Amit Shinde", "amit"],
  ["Suresh Jadhav", "suresh"],
];

const areas = [
  "Station Road",
  "Market Chowk",
  "College Road",
  "Laxmi Nagar",
  "Main Bazaar",
  "Temple Road",
  "Bus Stand",
  "Ring Road",
  "New Colony",
  "Dairy Circle",
];

const shopPrefixes = ["Shree", "Jay", "Fresh", "Om", "City", "Annapurna", "Sagar", "Krishna", "Vishal", "Anand"];
const shopTypes = ["Kirana", "Dairy Corner", "Fresh Mart", "Provision Store", "Super Store", "Sweets", "Cold Drinks", "General Store", "Mini Mart", "Cafe"];
const products = [
  { name: "Milk Packet", unit: "L" },
  { name: "Curd", unit: "trays" },
  { name: "Taak", unit: "crates" },
  { name: "Paneer", unit: "kg" },
  { name: "Ghee", unit: "packets" },
];

export const driversSeed: Driver[] = driverNames.map(([name, username], index) => ({
  driverId: `drv-${index + 1}`,
  name,
  username,
  password: `${username}123`,
  phone: `98765 ${String(43000 + index).slice(0, 5)}`,
  status: index < 6 ? "Active" : "Inactive",
  assignedRoutes: [`rt-${index + 1}`],
}));

export const shopsSeed: Shop[] = Array.from({ length: 100 }, (_, index) => {
  const id = index + 1;
  const areaIndex = index % areas.length;
  const lat = 21.1702 + (Math.floor(index / 10) - 4.5) * 0.008 + (areaIndex % 3) * 0.002;
  const lng = 72.8311 + (areaIndex - 4.5) * 0.007 + (Math.floor(index / 10) % 3) * 0.002;

  return {
    shopId: `shop-${id}`,
    name: `${shopPrefixes[index % shopPrefixes.length]} ${shopTypes[index % shopTypes.length]} ${id}`,
    address: `${areas[areaIndex]}, Shop ${id}`,
    owner: `${driverNames[index % driverNames.length][0].split(" ")[0]}bhai`,
    location: areas[areaIndex],
    phone: `98250 ${String(20400 + id).padStart(5, "0")}`,
    routeId: `rt-${Math.floor(index / 10) + 1}`,
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    milkRequirement: 25 + ((index * 7) % 70),
    orderItems: [
      { name: "Milk Packet", qty: 25 + ((index * 7) % 70), unit: "L" },
      { ...products[(index + 1) % products.length], qty: 2 + (index % 8) },
      { ...products[(index + 3) % products.length], qty: 1 + (index % 5) },
    ],
    status: index % 17 === 0 ? "Inactive" : "Active",
  };
});

const rawStops: DeliveryStop[] = Array.from({ length: 100 }, (_, index) => {
  const routeNumber = Math.floor(index / 10) + 1;
  const sequence = (index % 10) + 1;
  const isDone = routeNumber === 2 && sequence <= 3;
  return {
    stopId: `stop-${index + 1}`,
    routeId: `rt-${routeNumber}`,
    shopId: `shop-${index + 1}`,
    quantity: shopsSeed[index].milkRequirement,
    status: isDone ? "Delivered" : "Pending",
    sequence,
    etaMinutes: 0,
    distanceFromPreviousKm: 0,
    completedAt: isDone ? "07:25 AM" : undefined,
  };
});

export const stopsSeed: DeliveryStop[] = Array.from({ length: 10 }).flatMap((_, routeIndex) => {
  const routeStops = rawStops.filter((stop) => stop.routeId === `rt-${routeIndex + 1}`);
  return calculateRouteMetrics(routeStops, shopsSeed).stops;
});

export const routesSeed: DeliveryRoute[] = Array.from({ length: 10 }, (_, index) => {
  const routeId = `rt-${index + 1}`;
  const routeStops = stopsSeed.filter((stop) => stop.routeId === routeId);
  const completedStops = routeStops.filter((stop) => stop.status === "Delivered" || stop.status === "Cancelled").length;
  const progress = Math.round((completedStops / routeStops.length) * 100);
  const metrics = calculateRouteMetrics(routeStops, shopsSeed);

  return {
    routeId,
    name: `Route ${String.fromCharCode(65 + index)} - ${areas[index]}`,
    driverId: `drv-${index + 1}`,
    stops: routeStops.map((stop) => stop.stopId),
    status: progress === 0 ? "Pending" : progress === 100 ? "Completed" : "InProgress",
    progress,
    totalDistanceKm: metrics.totalDistanceKm,
    nextStopId: routeStops.find((stop) => stop.status === "Pending")?.stopId,
  };
});

export const ordersSeed: DeliveryOrder[] = stopsSeed.flatMap((stop, index) => {
  const route = routesSeed.find((item) => item.routeId === stop.routeId);
  const baseOrder: Omit<DeliveryOrder, "orderId" | "items"> = {
    shopId: stop.shopId,
    stopId: stop.stopId,
    routeId: stop.routeId,
    assignedDriverId: route?.driverId ?? "",
    createdAt: "2026-05-27",
    status: stop.status === "Delivered" ? "Completed" : "Pending",
  };

  return [0, 1].map((offset) => ({
    ...baseOrder,
    orderId: `ord-${index + 1}-${offset + 1}`,
    items: [
      { ...products[(index + offset) % products.length], qty: 5 + ((index + offset) % 12) },
      { ...products[(index + offset + 2) % products.length], qty: 2 + ((index + offset) % 8) },
    ],
  }));
});

export const deliveriesSeed: Delivery[] = routesSeed.map((route) => {
  const routeStops = stopsSeed.filter((stop) => stop.routeId === route.routeId);
  const completedStops = routeStops.filter((stop) => stop.status === "Delivered" || stop.status === "Cancelled").length;
  return {
    deliveryId: `del-${route.routeId}`,
    routeId: route.routeId,
    driverId: route.driverId,
    progress: route.progress,
    completedStops,
    totalStops: routeStops.length,
    status: route.status,
  };
});

export const commentsSeed: StopComment[] = [
  {
    commentId: "cmt-1",
    stopId: "stop-11",
    routeId: "rt-2",
    driverId: "drv-2",
    comment: "Delivered to cashier and collected empty crates.",
    timestamp: "2026-05-27T07:20:00.000+05:30",
  },
];

export const sessionsSeed: RouteSession[] = [];

export const notificationsSeed: Notification[] = [
  {
    notificationId: "ntf-1",
    type: "info",
    message: "Amit Shinde started Route B.",
    createdAt: "06:15 AM",
    driverId: "drv-2",
    routeId: "rt-2",
  },
  {
    notificationId: "ntf-2",
    type: "success",
    message: "Route B completed 3 stops.",
    createdAt: "07:25 AM",
    driverId: "drv-2",
    routeId: "rt-2",
    stopId: "stop-13",
  },
];
