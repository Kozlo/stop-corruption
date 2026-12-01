-- Trigram matching, so `ILIKE '%text%'` on winner and authority names can use
-- the GIN indexes the next migration creates. Neon lists pg_trgm for every
-- Postgres version it runs.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
