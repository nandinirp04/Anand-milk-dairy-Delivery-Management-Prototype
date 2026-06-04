export type ApiDriver = {
  id?: string;
  driverId?: string;
  name?: string;
  driverName?: string;
  phone?: string;
};

export type ApiRoute = {
  id?: string;
  routeId?: string;
  routeName?: string;
  name?: string;
  driverId?: string;
  driverName?: string;
  assignedDriverName?: string;
  shops?: string[];
  stops?: string[];
  status?: string;
  createdAt?: string;
};

export type ApiShop = {
  id?: string;
  shopId?: string;
  shopName?: string;
  name?: string;
  ownerName?: string;
  owner?: string;
  address?: string;
  phone?: string;
  contactNumber?: string;
  routeId?: string;
  routeNumber?: string;
  routeName?: string;
  googleMapUrl?: string;
  mapUrl?: string;
  status?: string;
  dailyDemandLiters?: number;
  milkRequirement?: number;
  createdAt?: string;
};

export type CreateShopPayload = {
  shopName: string;
  ownerName: string;
  address: string;
  phone: string;
  routeId: string;
  googleMapUrl: string;
  dailyDemandLiters: number;
};

export type CreateRoutePayload = {
  routeName: string;
  driverId: string;
  shopIds: string[];
};
