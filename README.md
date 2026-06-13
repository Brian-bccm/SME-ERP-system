# Project 2: SME ERP Lite

Production-style SME business management system built with React, Vite, Supabase Auth/Postgres/RLS, and Netlify.

## Modules

- Supabase Auth with `Admin`, `Manager`, and `Staff` roles
- Protected dashboard routes
- Dashboard KPIs, revenue chart, low-stock alerts, recent sales, recent activity
- Products, suppliers, inventory stock in/out/adjustment
- Sales, invoice creation, payment methods, payment status, printable receipts
- Customers with purchase history
- Employees, attendance, leave approvals, payroll generation
- Reports with revenue charts and CSV/PDF/Excel-compatible export
- Admin-only Users & Roles page for promotions, demotions, and account activation
- Business settings, audit logs, and RLS-backed Supabase schema

## Required Setup

```bash
npm install
cp .env.example .env.local
```

Set only publishable browser-safe Supabase values:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

Do not put Supabase service-role or secret keys in Vite environment variables. The app intentionally shows a setup error when these variables are missing; there is no demo login mode.

Run locally after Supabase is configured:

```bash
npm run dev
```

## Supabase Backend

Create a dedicated Supabase project, then apply:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

Main migration:

```text
supabase/migrations/20260613000000_sme_erp_lite.sql
```

The migration creates:

- Tables: `profiles`, `products`, `suppliers`, `customers`, `sales`, `sale_items`, `payments`, `stock_movements`, `employees`, `attendance`, `leave_requests`, `payroll`, `audit_logs`, `business_settings`
- Enums for roles, payments, sales, stock movements, leave, and payroll
- RLS on every public table
- First-signup Admin bootstrap
- Transactional RPC wrappers for sale creation, stock movements, leave approval, and payroll calculation
- Audit triggers for sensitive business records

In Supabase Auth settings, enable email/password signups and add these redirect URLs:

- Local: `http://localhost:5173/app/dashboard`
- Netlify preview/production URLs: `https://<your-site>.netlify.app/app/dashboard`

## Roles

- `Admin`: full access, including Users & Roles, settings, audit logs, and business data.
- `Manager`: dashboard, products, inventory, sales, customers, suppliers, employees, attendance, leave, payroll, and reports.
- `Staff`: limited dashboard, read-only products, sales creation, customers, attendance, own leave requests, and own profile.

The first user who signs up becomes `Admin`. Later signups become `Staff`. An Admin can promote users to `Manager` or `Admin`, demote them, and activate/deactivate accounts from `/app/users`.

## Netlify

`netlify.toml` configures Vite build output and SPA routing:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Netlify site environment variables before production deployment.

Deep links such as `/app/sales/new` and `/app/users` are handled by the SPA redirect in `netlify.toml`.

## Verification

```bash
npm run typecheck
npm run test
npm run lint
npm run build
npm audit --omit=dev
```

After connecting a real Supabase project, also verify:

- First signup creates an active `Admin` profile.
- Second signup creates an active `Staff` profile.
- Admin can promote Staff to Manager from `/app/users`.
- Staff cannot access `/app/users`, `/app/settings`, `/app/inventory`, `/app/payroll`, or `/app/reports`.
- Product CRUD, stock movements, sale creation, payments, stock deduction, and reports persist to Supabase.
- Logout blocks protected routes.
- Supabase security and performance advisors have been reviewed.
