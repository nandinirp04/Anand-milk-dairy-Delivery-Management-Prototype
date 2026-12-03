-- Phase 1 routes may be created before a driver is assigned.
-- Keep the existing foreign key and index; nullable foreign keys preserve assigned routes.
ALTER TABLE "Route" ALTER COLUMN "driverId" DROP NOT NULL;

-- Enforce the route-name rule atomically even when two requests arrive together.
CREATE UNIQUE INDEX IF NOT EXISTS "Route_name_lower_key" ON "Route" (lower("name"));
