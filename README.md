# Ledgerly — Personal Finance Tracker

> Track spending, set category budgets, import bank CSVs and get an AI-written monthly money review.

**Live →** [fullcycle-engineer.vercel.app](https://fullcycle-engineer.vercel.app)  
**Repo →** [github.com/RasikaPrabath/fullcycle-engineer](https://github.com/RasikaPrabath/fullcycle-engineer)

---

## Table of Contents

1. [What Ledgerly Does](#what-ledgerly-does)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Database Schema](#database-schema)
5. [Server Functions (API Layer)](#server-functions-api-layer)
6. [Project Structure](#project-structure)
7. [Local Development Setup](#local-development-setup)
8. [Environment Variables](#environment-variables)
9. [User Manual](#user-manual)
10. [CI/CD Pipeline](#cicd-pipeline)
11. [Deployment](#deployment)
12. [Contributing](#contributing)

---

## What Ledgerly Does

| Feature | Details |
|---|---|
| 🔐 **Authentication** | Email/password sign-up & sign-in, **Google OAuth**, Supabase Auth |
| 📊 **Dashboard** | Income / expense / net cards, 6-month area trend chart, category bar chart (Recharts), budget progress bars, 8 most-recent transactions |
| 💸 **Transactions** | Full paginated ledger — add, edit, delete; filter by month, type, category, and note keyword search |
| 📅 **Recurring Rules** | Weekly / monthly / yearly bill or income rules; materialised automatically into real transactions on next visit |
| 🎯 **Budgets** | Per-category monthly spending limits with live progress bars that turn red when exceeded |
| 📥 **CSV Import** | Upload a bank-statement CSV, map columns (date / amount / note), preview before committing; `import_hash` deduplication prevents duplicates on re-import |
| 🤖 **AI Insights** | Google **Gemini 3.6 Flash** writes a full personalised markdown monthly review — headline, category breakdown, month-on-month comparison, budget results, and 3 specific action items |
| ⚙️ **Settings** | Change display name, choose from 8 currencies, add / delete custom categories with a colour picker |

---

## Tech Stack

### Frontend

| Library | Version (from `package.json`) | Role |
|---|---|---|
| **React** | `^19.2.0` | UI rendering |
| **TypeScript** | `^5.8.3` | Static typing (strict mode, ES2022 target) |
| **Vite** | `^8.1.5` | Dev server (port 8080) & bundler |
| **TanStack Router** | `^1.170.18` | File-based, fully type-safe client routing |
| **TanStack Start** | `^1.168.32` | Full-stack React meta-framework — SSR + `createServerFn` RPC |
| **TanStack Query** | `^5.101.1` | Server-state caching, background refetch, optimistic updates |
| **Tailwind CSS** | `^4.2.1` | Utility-first CSS (via `@tailwindcss/vite` plugin) |
| **shadcn/ui** | `new-york` style | Accessible component library — slate base colour, CSS variables |
| **Radix UI** | various | Headless primitives backing every shadcn/ui component |
| **Recharts** | `^2.15.4` | `AreaChart`, `BarChart`, `PieChart` used on Dashboard |
| **React Hook Form** | `^7.71.2` | Form state management |
| **Zod** | `^3.24.2` | Schema validation — shared between client forms and server functions |
| **date-fns** | `^4.1.0` | Date arithmetic (calendar, `react-day-picker` peer) |
| **Lucide React** | `^0.575.0` | Icon set — Wallet, PieChart, ArrowLeftRight, Target, Repeat, Upload, Sparkles, Settings … |
| **Sonner** | `^2.0.7` | Toast notifications (`<Toaster position="top-right" richColors />`) |
| **Embla Carousel** | `^8.6.0` | Touch-friendly carousel component |
| **cmdk** | `^1.1.1` | Command palette |
| **vaul** | `^1.1.2` | Drawer component |
| **class-variance-authority** | `^0.7.1` | Variant-based `className` composing |
| **tailwind-merge** | `^3.5.0` | Merge Tailwind classes without conflicts |
| **input-otp** | `^1.4.2` | OTP input component |
| **react-resizable-panels** | `^4.6.5` | Resizable panel layout |

### Backend / Server Layer

| Package | Version | Role |
|---|---|---|
| **TanStack Start** | `^1.168.32` | `createServerFn` — type-safe RPC endpoints; CSRF middleware; function middleware pipeline |
| **Nitro** | `3.0.260603-beta` | H3-based server runtime under TanStack Start |
| **`@tanstack/react-start`** | `^1.168.32` | `createMiddleware`, `createStart`, `createCsrfMiddleware` |
| **Supabase JS** | `^2.111.0` | PostgreSQL queries, Supabase Auth session management |
| **Vercel AI SDK (`ai`)** | `^7.0.42` | `generateText` — calls Gemini and returns plain text |
| **`@ai-sdk/google`** | `^4.0.31` | `google("gemini-3.6-flash")` model adapter |
| **`@ai-sdk/openai-compatible`** | `^3.0.17` | `createOpenAICompatible` — Lovable AI Gateway fallback (server-only) |

### Database & Auth

| Technology | Details |
|---|---|
| **Supabase** | Managed PostgreSQL; Supabase Auth handles sessions (email + Google OAuth) |
| **PostgreSQL** | Relational DB hosted by Supabase |
| **Row-Level Security** | Every table RLS-enabled; all policies use `auth.uid() = user_id` |
| **New Supabase API keys** | `sb_publishable_*` / `sb_secret_*` — opaque strings; custom `fetch` wrapper strips the `Authorization` bearer header and sends `apikey` header instead |

### AI

| Detail | Value |
|---|---|
| **Model** | `gemini-3.6-flash` (constant `MODEL` in `ai.functions.ts`) |
| **SDK** | Vercel AI SDK `generateText` via `@ai-sdk/google` `google()` adapter |
| **Input to AI** | Real user data: currency, current month totals by category, previous month totals, budget limits vs. actual spend — no invented numbers |
| **Output** | Markdown with exactly 5 sections: `## The headline`, `## Where the money went`, `## Compared with last month`, `## Budgets`, `## What to do next` (always 3 concrete actions) |
| **Storage** | Saved to `ai_summaries` table; re-generating the same month upserts (overwrites) |

### Tooling & Code Quality

| Tool | Config |
|---|---|
| **ESLint 9** | Flat config; `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-prettier` |
| **Prettier** | `printWidth: 100`, `semi: true`, `singleQuote: false`, `trailingComma: all`, `endOfLine: lf` |
| **TypeScript** | `strict: true`, `noImplicitReturns`, `noImplicitOverride`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noFallthroughCasesInSwitch` |
| **Path alias** | `@/*` → `./src/*` |
| **Fonts** | **Sora** (500/600/700) for headings, **Manrope** (400/500/600) for body — loaded from Google Fonts |

### CI/CD & Deployment

| Tool | Role |
|---|---|
| **GitHub Actions** | `ci.yml` — lint + type-check + build on every push to `main`/`dev` |
| **GitHub Actions** | `supabase.yml` — manual `workflow_dispatch` to push DB migrations |
| **Vercel** | Production host; auto preview deployments per PR |

---

## Architecture

```
Browser
  React 19  +  TanStack Router (file-based routing)
  TanStack Query (cache + background refetch)
  shadcn/ui + Tailwind CSS 4
        │
        │  createServerFn() RPC calls  (Bearer JWT attached by attachSupabaseAuth)
        ▼
TanStack Start Server  (Nitro / H3)
  src/start.ts  ──  functionMiddleware: [attachSupabaseAuth]
                    requestMiddleware:  [errorMiddleware, csrfMiddleware]
  src/server.ts ──  h3 swallowed-error recovery + fallback HTML error page
        │                          │
        ▼                          ▼
  Supabase PostgreSQL       Google Gemini API
  (+ Supabase Auth)         gemini-3.6-flash
  Row-Level Security        via Vercel AI SDK
```

### Auth Flow

```
User submits credentials / clicks "Continue with Google"
          │
          ▼
  supabase.auth.signInWithPassword()  OR  supabase.auth.signInWithOAuth({ provider: "google" })
          │  session granted
          ▼
  bootstrapUser() serverFn called  →  DB: INSERT profiles, INSERT default categories (idempotent)
          │
          ▼
  Navigate to /dashboard
          │
  Every serverFn call: attachSupabaseAuth (client) appends Bearer token in Authorization header
  requireSupabaseAuth (server) decodes JWT locally, validates expiry, passes supabase + userId to handler
```

### Recurring Materialization Flow

```
User lands on /dashboard
          │
          ▼
  materializeDueRecurring() serverFn fires
          │
  Fetches active rules where next_run_on <= today
  For each rule: generates INSERT rows (source = 'recurring', import_hash = 'rec:{id}:{date}')
  Upserts with ignoreDuplicates=true  →  no double-posting
  Updates next_run_on + active on each rule
```

---

## Database Schema

One SQL migration file: `supabase/migrations/20260801102846_50339e92-acea-4db7-b9b9-287500e02bf0.sql`

### Enums

| Enum | Values |
|---|---|
| `txn_type` | `income`, `expense` |
| `txn_source` | `manual`, `csv`, `recurring` |
| `recur_freq` | `weekly`, `monthly`, `yearly` |

### Tables

#### `public.profiles`
| Column | Type | Notes |
|---|---|---|
| `id` | `UUID PK` | FK → `auth.users` ON DELETE CASCADE |
| `display_name` | `TEXT` | Nullable |
| `currency` | `TEXT NOT NULL` | Default `'LKR'` |
| `created_at` | `TIMESTAMPTZ NOT NULL` | Default `now()` |
| `updated_at` | `TIMESTAMPTZ NOT NULL` | Auto-updated by `set_updated_at` trigger |

RLS: `profiles_own` — `auth.uid() = id`

#### `public.categories`
| Column | Type | Notes |
|---|---|---|
| `id` | `UUID PK` | `gen_random_uuid()` |
| `user_id` | `UUID NOT NULL` | FK → `auth.users` ON DELETE CASCADE |
| `name` | `TEXT NOT NULL` | `UNIQUE (user_id, name)` |
| `kind` | `txn_type NOT NULL` | Default `'expense'` |
| `color` | `TEXT NOT NULL` | Default `'#64748b'` |
| `created_at` | `TIMESTAMPTZ NOT NULL` | Default `now()` |

RLS: `categories_own` — `auth.uid() = user_id`  
Index: `categories_user_idx (user_id)`

**10 default categories created on bootstrap:** Food `#f97316`, Transport `#38bdf8`, Rent `#a78bfa`, Utilities `#22d3ee`, Health `#f472b6`, Entertainment `#facc15`, Shopping `#fb7185`, Other `#94a3b8`, Salary `#34d399`, Freelance `#4ade80`

#### `public.recurring_rules`
| Column | Type | Notes |
|---|---|---|
| `id` | `UUID PK` | |
| `user_id` | `UUID NOT NULL` | FK → `auth.users` |
| `category_id` | `UUID` | FK → `categories` ON DELETE SET NULL |
| `label` | `TEXT NOT NULL` | e.g. "Netflix", "Salary" |
| `type` | `txn_type NOT NULL` | Default `'expense'` |
| `amount` | `NUMERIC(14,2) NOT NULL` | CHECK > 0 |
| `frequency` | `recur_freq NOT NULL` | Default `'monthly'` |
| `start_date` | `DATE NOT NULL` | |
| `end_date` | `DATE` | Nullable — open-ended if NULL |
| `next_run_on` | `DATE NOT NULL` | Tracks next materialization date |
| `active` | `BOOLEAN NOT NULL` | Default `true` |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |
| `updated_at` | `TIMESTAMPTZ NOT NULL` | Auto-updated by trigger |

RLS: `recurring_own`  
Index: `recurring_user_next_idx (user_id, next_run_on)`

#### `public.transactions`
| Column | Type | Notes |
|---|---|---|
| `id` | `UUID PK` | |
| `user_id` | `UUID NOT NULL` | FK → `auth.users` |
| `category_id` | `UUID` | FK → `categories` ON DELETE SET NULL |
| `type` | `txn_type NOT NULL` | Default `'expense'` |
| `amount` | `NUMERIC(14,2) NOT NULL` | CHECK > 0 |
| `occurred_on` | `DATE NOT NULL` | |
| `note` | `TEXT` | Max 300 chars (enforced by Zod) |
| `source` | `txn_source NOT NULL` | `'manual'` / `'csv'` / `'recurring'` |
| `recurring_rule_id` | `UUID` | FK → `recurring_rules` ON DELETE SET NULL |
| `import_hash` | `TEXT` | Dedup key — `csv:{date}:{type}:{amount}:{note}` or `rec:{id}:{date}` |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |
| `updated_at` | `TIMESTAMPTZ NOT NULL` | Auto-updated by trigger |

RLS: `transactions_own`  
Index: `transactions_user_date_idx (user_id, occurred_on DESC)`  
Unique index: `transactions_import_hash_idx (user_id, import_hash) WHERE import_hash IS NOT NULL`

#### `public.budgets`
| Column | Type | Notes |
|---|---|---|
| `id` | `UUID PK` | |
| `user_id` | `UUID NOT NULL` | FK → `auth.users` |
| `category_id` | `UUID NOT NULL` | FK → `categories` ON DELETE CASCADE |
| `month` | `DATE NOT NULL` | Always first-of-month (`monthStart()` normalises) |
| `limit_amount` | `NUMERIC(14,2) NOT NULL` | CHECK > 0 |
| `created_at` / `updated_at` | `TIMESTAMPTZ NOT NULL` | `UNIQUE (user_id, category_id, month)` |

RLS: `budgets_own`  
Index: `budgets_user_month_idx (user_id, month)`

#### `public.ai_summaries`
| Column | Type | Notes |
|---|---|---|
| `id` | `UUID PK` | |
| `user_id` | `UUID NOT NULL` | FK → `auth.users` |
| `month` | `DATE NOT NULL` | `UNIQUE (user_id, month)` |
| `content` | `TEXT NOT NULL` | Markdown from Gemini |
| `model` | `TEXT NOT NULL` | `'gemini-3.6-flash'` |
| `created_at` | `TIMESTAMPTZ NOT NULL` | |

RLS: `ai_summaries_own`

### Database Function

`public.bootstrap_user(_display_name TEXT DEFAULT NULL)` — `SECURITY INVOKER`  
Called after sign-in. Inserts a row in `profiles` and all 10 default categories (both with `ON CONFLICT DO NOTHING`).  
Permission: `GRANT EXECUTE … TO authenticated`

---

## Server Functions (API Layer)

All server functions use `createServerFn` and are protected by `requireSupabaseAuth` middleware.

### `src/lib/finance.functions.ts`

| Function | Method | Description |
|---|---|---|
| `bootstrapUser` | POST | Calls `bootstrap_user` RPC to init profile + default categories |
| `getProfile` | GET | Fetch user's display_name + currency; auto-bootstraps if missing |
| `updateProfile` | POST | Upsert display_name + currency |
| `listCategories` | GET | All categories ordered by kind then name |
| `createCategory` | POST | Insert new category |
| `deleteCategory` | POST | Delete category by id |
| `listTransactions` | GET | Paginated list with filters (month, type, category_id, search keyword) |
| `createTransaction` | POST | Insert manual transaction |
| `updateTransaction` | POST | Update transaction fields |
| `deleteTransaction` | POST | Delete transaction by id |
| `listBudgets` | GET | Budgets for a month with real spent amounts joined from transactions |
| `upsertBudget` | POST | Insert or update budget (`onConflict: user_id,category_id,month`) |
| `deleteBudget` | POST | Delete budget by id |
| `listRecurring` | GET | All recurring rules ordered by `next_run_on` |
| `createRecurring` | POST | Insert new rule; `next_run_on` is set to `start_date` |
| `updateRecurring` | POST | Update rule fields |
| `deleteRecurring` | POST | Delete rule by id |
| `materializeDueRecurring` | POST | Fires on dashboard load — posts all overdue recurring entries as real transactions (idempotent via `import_hash`) |
| `importTransactions` | POST | Bulk upsert from parsed CSV rows (max 2000); maps category by name; skips duplicates |
| `getDashboard` | GET | Aggregated data for dashboard: income, expense, net, prevExpense, breakdown by category, 6-month trend, budget progress bars, 8 recent transactions |

### `src/lib/ai.functions.ts`

| Function | Method | Description |
|---|---|---|
| `getSummaries` | GET | All saved AI summaries ordered by month desc |
| `generateMonthlySummary` | POST | Fetches real transaction data for the month + previous month + budgets → calls `google("gemini-3.6-flash")` via `generateText` → upserts result into `ai_summaries` |

---

## Project Structure

```
fullcycle-engineer/
├── .github/
│   └── workflows/
│       ├── ci.yml            # Lint → Type-check → Build on push to main/dev
│       └── supabase.yml      # Manual DB migration dispatch
├── src/
│   ├── components/
│   │   ├── app-shell.tsx         # App layout: floating sidebar (desktop) + bottom tab bar (mobile)
│   │   ├── navbar.tsx            # Top nav bar (public + app variant)
│   │   ├── footer.tsx            # Site footer with links
│   │   ├── month-picker.tsx      # Month selector component
│   │   ├── stat-card.tsx         # StatCard, BudgetBar, EmptyState components
│   │   ├── transaction-dialog.tsx# Add / Edit transaction dialog
│   │   └── ui/                   # shadcn/ui generated components (new-york style)
│   ├── hooks/
│   │   └── use-mobile.tsx        # useIsMobile() hook
│   ├── integrations/
│   │   └── supabase/
│   │       ├── auth-attacher.ts      # Client middleware — attaches Bearer token to every serverFn RPC
│   │       ├── auth-middleware.ts    # Server middleware — validates JWT, passes supabase + userId to context
│   │       ├── client.ts             # Browser Supabase client (lazy singleton proxy)
│   │       ├── client.server.ts      # Server-side Supabase client
│   │       └── types.ts              # Auto-generated TypeScript types for DB schema
│   ├── lib/
│   │   ├── ai.functions.ts           # getSummaries, generateMonthlySummary server functions
│   │   ├── ai-gateway.server.ts      # createLovableAiGatewayProvider (OpenAI-compatible fallback)
│   │   ├── finance.functions.ts      # All finance server functions (CRUD + dashboard + CSV import)
│   │   ├── schemas.ts                # Zod schemas: transactionInput, recurringInput, budgetInput, importPayload, profileInput …
│   │   ├── dates.ts                  # monthStart, monthEnd, addMonthsToMonth, advanceDate, lastNMonths …
│   │   ├── money.ts                  # formatMoney, formatCompact, CURRENCIES array
│   │   ├── queries.ts                # TanStack Query queryOptions factories: profileQuery, dashboardQuery, transactionsQuery …
│   │   ├── error-capture.ts          # Out-of-band error capture for h3-swallowed SSR errors
│   │   ├── error-page.ts             # Renders fallback HTML error page
│   │   └── utils.ts                  # cn() helper (clsx + tailwind-merge)
│   ├── mocks/
│   │   └── data.ts               # Static mock data for landing-page live demo sections
│   ├── routes/
│   │   ├── __root.tsx            # Root layout: HTML shell, Google Fonts (Sora + Manrope), Toaster, AuthSync
│   │   ├── index.tsx             # Landing / marketing page (public, SSR=true)
│   │   ├── auth.tsx              # /auth — email sign-up/sign-in + Google OAuth
│   │   └── _authenticated/       # Protected routes (ssr: false, beforeLoad: redirect to /auth if no session)
│   │       ├── route.tsx             # Auth guard — checks session, handles OAuth hash callback
│   │       ├── dashboard.tsx         # /dashboard — income/expense cards, charts, recent transactions
│   │       ├── transactions.tsx      # /transactions — paginated ledger with filters
│   │       ├── budgets.tsx           # /budgets — monthly budgets with progress bars
│   │       ├── recurring.tsx         # /recurring — recurring rule manager
│   │       ├── import.tsx            # /import — CSV upload, column mapping, import
│   │       ├── insights.tsx          # /insights — AI monthly review generator + history
│   │       └── settings.tsx          # /settings — profile, currency, categories
│   ├── routeTree.gen.ts          # Auto-generated by @tanstack/router-plugin (do not edit)
│   ├── router.tsx                # createRouter with QueryClient context + scrollRestoration
│   ├── server.ts                 # Nitro server entry: h3 swallowed-error recovery
│   ├── start.ts                  # createStart: attachSupabaseAuth + errorMiddleware + csrfMiddleware
│   └── styles.css                # Global Tailwind CSS (CSS variables, custom .glass-card, .grid-noise …)
├── supabase/
│   ├── config.toml               # Supabase project config
│   └── migrations/
│       └── 20260801102846_*.sql  # Full schema: enums, tables, RLS, triggers, bootstrap_user()
├── public/
│   └── favicon.png
├── .env                          # Secret keys — never commit
├── .gitignore
├── .prettierignore
├── .prettierrc                   # printWidth:100, semi:true, singleQuote:false, trailingComma:all
├── components.json               # shadcn/ui: new-york style, slate base, Lucide icons
├── eslint.config.js              # Flat ESLint config
├── package.json
├── tsconfig.json                 # strict:true, ES2022, moduleResolution:Bundler, @/* paths
└── vite.config.ts                # tanstackStart + react + nitro + tailwindcss + tsconfigPaths; port 8080
```

---

## Local Development Setup

### Prerequisites

- **Node.js** ≥ 20 and **npm** ≥ 10 (a `bun.lock` is present but `npm` works)
- A **Supabase** project — [supabase.com](https://supabase.com)
- A **Google AI Studio** API key — [aistudio.google.com](https://aistudio.google.com)

### Steps

```bash
# 1. Clone
git clone https://github.com/RasikaPrabath/fullcycle-engineer.git
cd fullcycle-engineer

# 2. Install
npm install

# 3. Configure environment variables (see next section)
cp .env.example .env   # then fill in your values

# 4. Push the database schema
npm install -g supabase
supabase link --project-ref YOUR_SUPABASE_PROJECT_REF
supabase db push

# 5. Start dev server (runs on http://localhost:8080)
npm run dev
```

Other scripts from `package.json`:

```bash
npm run build        # Production build
npm run build:dev    # Development-mode build
npm run preview      # Preview the production build locally
npm run lint         # Run ESLint
npm run format       # Run Prettier (write)
```

---

## Environment Variables

Create a `.env` file in the project root. **Never commit this file** — it is in `.gitignore`.

```env
# ── Supabase (server-side — not exposed to the browser bundle) ───────────────
SUPABASE_PROJECT_ID="your-project-ref"
SUPABASE_URL="https://your-project-ref.supabase.co"
SUPABASE_PUBLISHABLE_KEY="sb_publishable_xxxxxxxxxxxx"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5..."   # service role JWT

# ── Vite public vars (VITE_ prefix = included in browser bundle) ─────────────
VITE_SUPABASE_PROJECT_ID="your-project-ref"
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_xxxxxxxxxxxx"

# ── AI (server-side only) ────────────────────────────────────────────────────
GOOGLE_GENERATIVE_AI_API_KEY="AIzaSy..."    # Google AI Studio key
```

For **Vercel** → Project Settings → Environment Variables.  
For **GitHub Actions** → Settings → Secrets and variables → Actions.

---

## User Manual

### Sign In / Sign Up (`/auth`)

- Enter **name** (sign-up only), **email**, and **password** (min 6 chars).
- Or click **Continue with Google** for one-click OAuth.
- On first login, Ledgerly automatically creates your profile and 10 default categories.
- If email confirmation is enabled in Supabase, check your inbox and click the link, then return to sign in.

---

### Dashboard (`/dashboard`)

- **Month picker** — navigate between months.
- **3 stat cards** — Total Income, Total Expense, Net (income minus expense).
- **6-month area trend chart** — income vs. expense for the last 6 months.
- **Category breakdown bar chart** — top expense categories this month.
- **Budget progress bars** — each budget shows amount spent vs. limit; turns red when over.
- **Recent transactions** — the 8 most-recent transactions this month.
- Recurring rules are materialised automatically when this page loads.

---

### Transactions (`/transactions`)

- Full paginated list of all your transactions.
- **Filters:** month picker, type (income / expense), category dropdown, keyword search on note.
- **Add transaction** button → dialog with: type, amount, date (`occurred_on`), category (optional), note (optional, max 300 chars).
- **Edit** — click the edit icon on any row.
- **Delete** — click the delete icon on any row (confirmed before executing).

---

### Budgets (`/budgets`)

- Pick the **month** you want to manage budgets for.
- **Add budget** → choose a category, enter a limit amount.
- Each budget card shows: category name + colour, limit, amount spent, and a coloured progress bar.
- Limits are per category per month — same category in different months is a different budget row.
- **Delete** a budget card to remove the limit for that month.

---

### Recurring Rules (`/recurring`)

- **Add rule** → label, type (income/expense), amount, frequency (weekly / monthly / yearly), category (optional), start date, optional end date.
- Active rules are **materialised** into real transactions automatically when you visit the dashboard.
- The `next_run_on` date advances after each materialization; if `end_date` is reached the rule becomes inactive.
- **Toggle** a rule inactive to pause it without deleting it.
- **Edit** — update any field; updating does not retroactively change already-posted transactions.

---

### Import CSV (`/import`)

1. Export a statement from your bank (most banks offer CSV download).
2. **Upload** the CSV file (max 2000 rows per import).
3. **Map columns** — tell Ledgerly which column is the date, which is the amount, and which is the note / description.
4. **Set transaction type** for each row (income or expense), or apply a default.
5. Review the preview table, then click **Import**.
6. Ledgerly builds an `import_hash` from `csv:{date}:{type}:{amount}:{note[:60]}` — re-importing the same file will not create duplicates.
7. The result shows how many rows were **created** and how many were **skipped** (duplicates).

---

### AI Insights (`/insights`)

1. Select the **month** you want reviewed (must have at least one transaction in that month).
2. Click **Generate review**.
3. Ledgerly gathers:
   - Your profile currency
   - All transactions in this month and the previous month
   - Your budget limits for this month
4. Sends it all to **Gemini 3.6 Flash** via the Vercel AI SDK. Zero invented data.
5. The AI returns a markdown review with exactly these 5 sections:
   - **The headline** — single sentence summary
   - **Where the money went** — category breakdown in plain English
   - **Compared with last month** — month-over-month deltas
   - **Budgets** — which you hit, missed, or exceeded
   - **What to do next** — exactly 3 specific, actionable steps
6. The summary is saved to `ai_summaries`. Generating again for the same month overwrites the previous one.
7. **History tab** shows all previously generated summaries.

---

### Settings (`/settings`)

| Section | What you can change |
|---|---|
| **Profile** | Display name (max 60 chars) |
| **Currency** | One of: `LKR`, `USD`, `EUR`, `GBP`, `INR`, `AUD`, `AED`, `SGD` |
| **Categories** | Add a new category (name, type income/expense, hex colour), or delete existing ones. Deleting sets `category_id = NULL` on linked transactions and sets linked budgets to cascade-delete. |

---

## CI/CD Pipeline

### `ci.yml` — Triggered on push/PR to `main` or `dev`

```
push / PR → main or dev
         │
         ├─── 🔍 Lint job ──────────────────────────────────────────
         │    Node 20, npm ci
         │    npm run lint          (ESLint)
         │    npx prettier --check .
         │
         ├─── 🔷 Type Check job ────────────────────────────────────
         │    Node 20, npm ci
         │    npx tsc --noEmit
         │
         └─── 🏗️ Build job (needs: lint + typecheck) ───────────────
              Node 20, npm ci
              VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY from secrets
              npm run build
              Upload dist/ as artifact (retention: 7 days)
```

Concurrency: `cancel-in-progress: true` — new push cancels the previous run on the same branch.

### `supabase.yml` — Manual DB migration (`workflow_dispatch`)

Requires typing `run` in the confirmation input before executing.

```
workflow_dispatch (type "run")
         │
         ▼
  Setup Supabase CLI
  supabase link --project-ref ${{ secrets.SUPABASE_PROJECT_REF }}
  supabase db push
  supabase migration list
```

### Required GitHub Repository Secrets

| Secret | Used by |
|---|---|
| `VITE_SUPABASE_URL` | `ci.yml` build step |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `ci.yml` build step |
| `SUPABASE_PROJECT_REF` | `supabase.yml` |
| `SUPABASE_ACCESS_TOKEN` | `supabase.yml` |
| `SUPABASE_DB_PASSWORD` | `supabase.yml` |

---

## Deployment

### Vercel (current production host)

1. Push to GitHub.
2. Import the repo on [vercel.com](https://vercel.com).
3. Add all required environment variables in **Project → Settings → Environment Variables**.
4. Every push to `main` triggers a production deployment automatically.
5. Every pull request gets a **Preview URL**.

### Self-host

```bash
npm run build
node .output/server/index.mjs
```

---

## Contributing

1. Fork the repository and create a branch: `git checkout -b feat/your-feature`
2. Make changes — ensure all checks pass:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```
3. Commit with a conventional prefix: `git commit -m "feat: add X"` / `fix: …` / `docs: …`
4. Open a Pull Request targeting `dev`.

---

© 2026 Ledgerly · MIT License · Built as part of the Full Cycle Engineer programme
