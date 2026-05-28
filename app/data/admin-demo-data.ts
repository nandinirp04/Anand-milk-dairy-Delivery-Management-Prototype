import type { ApiRoute, ApiShop } from "@/app/types/admin-management";

export const demoDrivers = ["Mahesh Patil", "Rohan Jagtap", "Sunil Pawar"];

export const demoRoutes: ApiRoute[] = [
  {
    id: "RT-01",
    routeId: "RT-01",
    routeName: "RT-01",
    driverName: "Mahesh Patil",
  },
  {
    id: "RT-02",
    routeId: "RT-02",
    routeName: "RT-02",
    driverName: "Rohan Jagtap",
  },
  {
    id: "RT-03",
    routeId: "RT-03",
    routeName: "RT-03",
    driverName: "Sunil Pawar",
  },
];

export const demoShops: ApiShop[] = [
  {
    id: "shop-01",
    shopId: "shop-01",
    shopName: "Shree Dairy Mart",
    ownerName: "Rajesh Patil",
    address: "FC Road, Pune",
    phone: "+91 9876543210",
    routeId: "RT-01",
    routeName: "RT-01",
    googleMapUrl: "https://www.google.com/maps/search/?api=1&query=FC%20Road%2C%20Pune",
  },
  {
    id: "shop-02",
    shopId: "shop-02",
    shopName: "Anand Milk Center",
    ownerName: "Suresh Jadhav",
    address: "Baner, Pune",
    phone: "+91 9823456712",
    routeId: "RT-02",
    routeName: "RT-02",
    googleMapUrl: "https://www.google.com/maps/search/?api=1&query=Baner%2C%20Pune",
  },
  {
    id: "shop-03",
    shopId: "shop-03",
    shopName: "Fresh Milk Point",
    ownerName: "Amit Kale",
    address: "Wakad, Pune",
    phone: "+91 9765432108",
    routeId: "RT-01",
    routeName: "RT-01",
    googleMapUrl: "https://www.google.com/maps/search/?api=1&query=Wakad%2C%20Pune",
  },
  {
    id: "shop-04",
    shopId: "shop-04",
    shopName: "Morning Dairy Shop",
    ownerName: "Kavita More",
    address: "Hinjewadi, Pune",
    phone: "+91 9988776655",
    routeId: "RT-03",
    routeName: "RT-03",
    googleMapUrl: "https://www.google.com/maps/search/?api=1&query=Hinjewadi%2C%20Pune",
  },
];
