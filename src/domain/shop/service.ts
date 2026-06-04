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
    owner: input.owner ?? "Anand Partner",
    phone: input.phone ?? "98250 20000",
    lat: input.lat ?? 21.1702,
    lng: input.lng ?? 72.8311,
    orderItems: input.orderItems ?? [{ name: "Milk Packet", qty: input.milkRequirement, unit: "L" }],
  };
}

export const shopService = {
  createShop,
};
