import type { Shop } from "@/app/types";

export function getShopById(shops: Shop[], shopId: string) {
  return shops.find((shop) => shop.shopId === shopId);
}
