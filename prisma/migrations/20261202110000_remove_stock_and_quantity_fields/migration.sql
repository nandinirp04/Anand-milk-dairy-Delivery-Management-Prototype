-- Phase 1 does not store shop demand or route-stop item/quantity data.
-- This preserves Shop and RouteStop rows and their route/status/history fields.
ALTER TABLE "Shop" DROP COLUMN IF EXISTS "dailyDemandLiters";
ALTER TABLE "RouteStop" DROP COLUMN IF EXISTS "quantity";
ALTER TABLE "RouteStop" DROP COLUMN IF EXISTS "items";
