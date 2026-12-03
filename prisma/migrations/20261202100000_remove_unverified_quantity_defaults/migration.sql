-- Keep existing shop demand values, but stop inventing new demand defaults.
DO $migration$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'Shop' AND column_name = 'dailyDemandLiters'
  ) THEN
    ALTER TABLE "Shop" ALTER COLUMN "dailyDemandLiters" DROP DEFAULT;
  END IF;

  -- A route stop is not a product order; unknown quantity should remain unknown.
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'RouteStop' AND column_name = 'quantity'
  ) THEN
    ALTER TABLE "RouteStop" ALTER COLUMN "quantity" DROP DEFAULT;
    ALTER TABLE "RouteStop" ALTER COLUMN "quantity" DROP NOT NULL;
  END IF;
END
$migration$;
