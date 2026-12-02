-- Keep existing shop demand values, but stop inventing new demand defaults.
ALTER TABLE "Shop" ALTER COLUMN "dailyDemandLiters" DROP DEFAULT;

-- A route stop is not a product order; unknown quantity should remain unknown.
ALTER TABLE "RouteStop" ALTER COLUMN "quantity" DROP DEFAULT;
ALTER TABLE "RouteStop" ALTER COLUMN "quantity" DROP NOT NULL;
