-- ============================================================================
-- Supabase Mobile Performance & Index Optimization Script
-- Execute this script in your Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================================

-- 1. Transactions Index: Optimizes monthly filtering and date ordering
CREATE INDEX IF NOT EXISTS idx_transactions_user_occurred_created 
ON public.transactions (user_id, occurred_on DESC, created_at DESC);

-- 2. Transactions Type Index: Optimizes filtering by income/expense type
CREATE INDEX IF NOT EXISTS idx_transactions_user_type_occurred 
ON public.transactions (user_id, type, occurred_on DESC);

-- 3. Transactions Category Index: Optimizes breakdown aggregations
CREATE INDEX IF NOT EXISTS idx_transactions_user_category 
ON public.transactions (user_id, category_id) WHERE category_id IS NOT NULL;

-- 4. Budgets Index: Optimizes monthly budget queries
CREATE INDEX IF NOT EXISTS idx_budgets_user_month 
ON public.budgets (user_id, month);

-- 5. Categories Index: Optimizes listing categories by user & kind
CREATE INDEX IF NOT EXISTS idx_categories_user_kind_name 
ON public.categories (user_id, kind, name);

-- 6. Recurring Rules Index: Optimizes due rules lookup
CREATE INDEX IF NOT EXISTS idx_recurring_active_next_run 
ON public.recurring_rules (user_id, active, next_run_on) WHERE active = true;

-- Re-analyze table statistics for PostgREST query planner optimization
ANALYZE public.transactions;
ANALYZE public.budgets;
ANALYZE public.categories;
ANALYZE public.recurring_rules;
ANALYZE public.profiles;
