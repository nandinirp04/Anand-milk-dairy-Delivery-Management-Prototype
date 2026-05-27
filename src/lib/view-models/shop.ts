import type { DeliveryRoute, DeliveryStop, Shop } from "@/app/types";

export type ShopCardVM = {
  shopId: string;
  name: string;
  location: string;
  milkRequirement: number;
  status: Shop["status"];
  routeLabels: string[];
};

export function mapShopToCard({
  shop,
  routes,
  stops,
}: {
  shop: Shop;
  routes: DeliveryRoute[];
  stops: DeliveryStop[];
}): ShopCardVM {
  const routeIds = new Set(
    stops.filter((stop) => stop.shopId === shop.shopId).map((stop) => stop.routeId),
  );

  return {
    shopId: shop.shopId,
    name: shop.name,
    location: shop.location,
    milkRequirement: shop.milkRequirement,
    status: shop.status,
    routeLabels: routes.filter((route) => routeIds.has(route.routeId)).map((route) => route.name),
  };
}

export const mapShopToShopCard = mapShopToCard;
