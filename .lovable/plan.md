# Personal Finance Tracker + Budget Insights

A full-cycle, internship-portfolio-grade finance app: accounts, transactions, recurring rules, category budgets, charts, CSV import, and an AI-generated monthly summary.

## What the user gets

1. **Auth** — email/password sign up + sign in, with a profile (display name, currency preference). Every user only sees their own data.
2. **Dashboard** — this month's income vs expense, net cash flow, budget progress bars, top spend categories, recent transactions.
3. **Transactions** — add/edit/delete, filter by month, category, type, and free-text search. Pagination.
4. **Recurring transactions** — define a rule (amount, category, frequency: weekly/monthly/yearly, start/end date). Due occurrences get materialised into real transactions when the user opens the app, so nothing is silently missed.
5. **Budgets** — a monthly limit per category. Progress bar with on-track / warning / over-budget states.
6. **Charts** — monthly spend trend (line), category breakdown (donut), income vs expense per month (bar). Built with Recharts.
7. **CSV import** — upload a bank CSV, map columns to fields, preview rows, skip duplicates, then commit. Import errors shown per row.
8. **AI monthly summary** — one click generates a plain-language review of the month: where money went, biggest changes vs last month, budget overruns, and 3 concrete suggestions. Stored so it can be re-read without re-generating.
9. **Categories** — default seeded set (Food, Transport, Rent, Utilities, Health, Entertainment, Salary, Other) plus user-created ones with colour + icon.

## Design direction

Dark, calm "financial console" look — deep slate background, one confident accent for positive cash flow and a distinct warning tone for overruns, tabular numerals for money, generous card spacing. Fully responsive, mobile-first tables collapsing to cards. No purple-gradient default look.

## Technical plan

**Backend (Lovable Cloud)**

Tables (all with RLS scoped to `auth.uid()`, plus explicit grants):
- `profiles` — id → auth.users, display_name, currency, created_at. Auto-created by signup trigger.
- `categories` — user_id, name, kind (income/expense), color, icon.
- `transactions` — user_id, category_id, type, amount (numeric), occurred_on, note, source (manual/csv/recurring), recurring_rule_id, import_hash (for duplicate detection).
- `recurring_rules` — user_id, category_id, type, amount, frequency, interval, start_date, end_date, next_run_on, active.
- `budgets` — user_id, category_id, month (date, first-of-month), limit_amount, unique per user+category+month.
- `ai_summaries` — user_id, month, content, model, created_at.

Indexes on `(user_id, occurred_on)` and `(user_id, month)`.

**Server layer** — TanStack `createServerFn` in `src/lib/*.functions.ts`, all protected with `requireSupabaseAuth` so RLS applies as the signed-in user:
- transactions CRUD + filtered list
- budget upsert + monthly progress aggregation
- recurring rules CRUD + `materializeDueRecurring()` called on dashboard load
- CSV commit (batch insert with per-row validation via Zod, duplicate skip by `import_hash`)
- `generateMonthlySummary()` → Lovable AI (`google/gemini-3.6-flash`) with the month's aggregates as input, result persisted to `ai_summaries`

CSV parsing and column mapping happen client-side (preview), validation is re-run server-side before insert.

**Routes**
- `/` — marketing/landing + sign-in CTA (public, own SEO head)
- `/auth` — sign in / sign up (public)
- `/_authenticated/dashboard`
- `/_authenticated/transactions`
- `/_authenticated/budgets`
- `/_authenticated/recurring`
- `/_authenticated/import`
- `/_authenticated/insights` — AI summaries per month
- `/_authenticated/settings` — profile, currency, categories

Data reads use route loaders with `ensureQueryData` + `useSuspenseQuery`; every route gets its own `head()` metadata.

**Validation** — Zod schemas shared between form and server function; amount bounds, date sanity, string length caps.

## Build order

1. Enable Lovable Cloud, migration with all tables, grants, RLS, signup trigger, default-category seeding.
2. Design system tokens + auth pages + protected layout.
3. Transactions + categories CRUD.
4. Dashboard + charts.
5. Budgets.
6. Recurring rules + materialisation.
7. CSV import.
8. AI monthly summary + insights page.
9. Settings, polish, empty states, SEO metadata.

## Out of scope for now

Real bank connections (Plaid), multi-currency conversion rates, shared/household accounts, mobile app. Note: Docker/CI/CD from the roadmap you shared don't apply here — Lovable handles build and deployment, and you get a live URL to show in interviews.
