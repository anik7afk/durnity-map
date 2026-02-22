BEGIN;

-- Move category from enum to text so we can support full party/entity list.
ALTER TABLE incidents
  ALTER COLUMN category TYPE TEXT
  USING category::TEXT;

-- Backfill legacy values into new entity keys.
UPDATE incidents SET category = 'bnp' WHERE category = 'Political_A';
UPDATE incidents SET category = 'jamaat_e_islami' WHERE category = 'Political_B';
UPDATE incidents SET category = 'govt_police' WHERE category = 'Government_Services';
UPDATE incidents SET category = 'land_property' WHERE category = 'Land_Property';

COMMIT;

