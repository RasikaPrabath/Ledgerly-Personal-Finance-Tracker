-- Fix: Replace partial unique index on (user_id, import_hash) with a full unique index.
--
-- The old partial index (WHERE import_hash IS NOT NULL) cannot be targeted by
-- Supabase's ON CONFLICT upsert. PostgreSQL needs a full unique constraint/index.
-- NULL values are still safe: NULLs are never equal in SQL so multiple rows
-- with import_hash = NULL will never violate the uniqueness constraint.

DROP INDEX IF EXISTS public.transactions_import_hash_idx;

CREATE UNIQUE INDEX transactions_import_hash_idx
  ON public.transactions (user_id, import_hash);
