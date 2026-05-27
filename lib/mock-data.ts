export type DeliveryStatus = "Pending" | "Delivered" | "Cancelled" | "Issue";
export type DutyStatus = "Off Duty" | "On Duty" | "Completed";

export type Driver = {
  id: string;
  name: string;
  phone: string;
  routeId: string;
  dutyStatus: DutyStatus;
  startedAt?: string;
  endedAt?: string;
};

export type Shop = {
  id: string;
  name: string;
  owner: string;
  area: string;
  phone: string;
  order: string;
  note: string;
};

export type Route = {
  id: string;
  name: string;
  vehicle: string;
  startTime: string;
  shopIds: string[];
};

export type Delivery = {
  id: string;
  driverId: string;
  routeId: string;
  shopId: string;
  status: DeliveryStatus;
  updatedAt?: string;
  note?: string;
};

export const drivers: Driver[] = [
  {
    id: "drv-1",
    name: "Rajesh Patil",
    phone: "98765 43210",
    routeId: "rt-1",
    dutyStatus: "Off Duty",
  },
  {
    id: "drv-2",
    name: "Amit Shinde",
    phone: "98765 11002",
    routeId: "rt-2",
    dutyStatus: "On Duty",
    startedAt: "06:15 AM",
  },
  {
    id: "drv-3",
    name: "Suresh Jadhav",
    phone: "98765 88014",
    routeId: "rt-3",
    dutyStatus: "Completed",
    startedAt: "06:05 AM",
    endedAt: "10:45 AM",
  },
];

export const shops: Shop[] = [
  {
    id: "shop-1",
    name: "Shree Ganesh Kirana",
    owner: "Nilesh Shah",
    area: "Station Road",
    phone: "98250 20401",
    order: "Milk 40L, Dahi 8kg",
    note: "Deliver before 8:00 AM",
  },
  {
    id: "shop-2",
    name: "Jay Ambe Dairy Corner",
    owner: "Mina Patel",
    area: "Market Chowk",
    phone: "98250 20402",
    order: "Milk 55L, Taak 20L",
    note: "Collect empty crates",
  },
  {
    id: "shop-3",
    name: "Fresh Mart",
    owner: "Dhaval Mehta",
    area: "College Road",
    phone: "98250 20403",
    order: "Milk 35L, Paneer 5kg",
    note: "Call on arrival",
  },
  {
    id: "shop-4",
    name: "Om Provision Store",
    owner: "Bhavesh Solanki",
    area: "Laxmi Nagar",
    phone: "98250 20404",
    order: "Milk 30L, Dahi 6kg",
    note: "Cash payment expected",
  },
  {
    id: "shop-5",
    name: "City Super Store",
    owner: "Ketan Joshi",
    area: "Main Bazaar",
    phone: "98250 20405",
    order: "Milk 75L, Dahi 12kg, Taak 25L",
    note: "High priority shop",
  },
  {
    id: "shop-6",
    name: "Annapurna Sweets",
    owner: "Arvind Desai",
    area: "Temple Road",
    phone: "98250 20406",
    order: "Paneer 12kg, Dahi 15kg",
    note: "Check paneer count",
  },
  {
    id: "shop-7",
    name: "Sagar Cold Drinks",
    owner: "Raj Malviya",
    area: "Bus Stand",
    phone: "98250 20407",
    order: "Taak 40L, Milk 20L",
    note: "Back entrance delivery",
  },
  {
    id: "shop-8",
    name: "Krishna General Store",
    owner: "Paresh Trivedi",
    area: "Ring Road",
    phone: "98250 20408",
    order: "Milk 45L, Dahi 7kg",
    note: "Owner available after 7:30 AM",
  },
  {
    id: "shop-9",
    name: "Vishal Mini Mart",
    owner: "Hitesh Vora",
    area: "New Colony",
    phone: "98250 20409",
    order: "Milk 60L, Paneer 6kg",
    note: "Leave receipt with cashier",
  },
];

export const routes: Route[] = [
  {
    id: "rt-1",
    name: "Route A - Station Market",
    vehicle: "GJ-05-DA-1021",
    startTime: "06:30 AM",
    shopIds: ["shop-1", "shop-2", "shop-3", "shop-4"],
  },
  {
    id: "rt-2",
    name: "Route B - Bazaar Line",
    vehicle: "GJ-05-DA-1188",
    startTime: "06:15 AM",
    shopIds: ["shop-5", "shop-6", "shop-7"],
  },
  {
    id: "rt-3",
    name: "Route C - Ring Road",
    vehicle: "GJ-05-DA-1309",
    startTime: "06:00 AM",
    shopIds: ["shop-8", "shop-9"],
  },
];

export const deliveries: Delivery[] = [
  ...routes.flatMap((route) =>
    route.shopIds.map((shopId) => ({
      id: `${route.id}-${shopId}`,
      driverId: drivers.find((driver) => driver.routeId === route.id)?.id ?? "",
      routeId: route.id,
      shopId,
      status: "Pending" as DeliveryStatus,
    })),
  ),
].map((delivery) => {
  if (delivery.id === "rt-2-shop-5") {
    return { ...delivery, status: "Delivered" as DeliveryStatus, updatedAt: "07:05 AM" };
  }

  if (delivery.id === "rt-2-shop-6") {
    return {
      ...delivery,
      status: "Issue" as DeliveryStatus,
      updatedAt: "07:32 AM",
      note: "Shop requested revised quantity",
    };
  }

  if (delivery.routeId === "rt-3") {
    return { ...delivery, status: "Delivered" as DeliveryStatus, updatedAt: "09:40 AM" };
  }

  return delivery;
});
