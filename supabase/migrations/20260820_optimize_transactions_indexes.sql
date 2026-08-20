-- Optimization indexes for transactions table
-- Accelerates date-range queries, user filters, category lookups, and pagination

CREATE INDEX IF NOT EXISTS idx_transactions_user_occurred_on 
ON public.transactions (user_id, occurred_on DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_user_category 
ON public.transactions (user_id, category_id);

CREATE INDEX IF NOT EXISTS idx_transactions_user_type 
ON public.transactions (user_id, type);
