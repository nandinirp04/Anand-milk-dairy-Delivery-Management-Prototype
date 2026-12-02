import type { Shop, ShopInput } from "@/src/domain/shop/types";

export function createShopId() {
  return `shop-${Date.now()}`;
}

export function createShop(input: ShopInput, shopId = createShopId()): Shop {
  return {
    ...input,
    shopId,
    address: input.address ?? input.location,
    googleMapUrl: input.googleMapUrl,
    mapUrl: input.mapUrl ?? input.googleMapUrl,
    owner: input.owner ?? "",
    phone: input.phone ?? "",
    lat: input.lat ?? null,
    lng: input.lng ?? null,
  };
}

export const shopService = {
  createShop,
};
