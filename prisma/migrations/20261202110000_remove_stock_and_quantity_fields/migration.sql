-- Phase 1 does not store shop demand or route-stop item/quantity data.
-- This preserves Shop and RouteStop rows and their route/status/history fields.
ALTER TABLE "Shop" DROP COLUMN "dailyDemandLiters";
ALTER TABLE "RouteStop" DROP COLUMN "quantity";
ALTER TABLE "RouteStop" DROP COLUMN "items";
