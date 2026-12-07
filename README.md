# Pharmacy Management & E-Commerce Platform

A production-grade, full-stack Pharmacy Management, Point of Sale (POS), FEFO Inventory, Financial Analytics, and Online E-Commerce platform built with **Next.js 16.5 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM**, and **PostgreSQL**.

**Live Production App:** https://siyam-pharmacy-management.vercel.app  
**Storefront Catalog:** https://siyam-pharmacy-management.vercel.app/shop  
**Admin Operations Console:** https://siyam-pharmacy-management.vercel.app/admin

---

## Key Capabilities

### Operations, POS & Inventory (Admin Console)
- **Role-Based Access Control (RBAC):** Edge-verified JWT authentication (`jose` + `bcryptjs`) supporting `ADMIN`, `PHARMACIST`, `STAFF`, and `CUSTOMER` roles via Next.js 16 `proxy.ts`.
- **Point of Sale (POS):** Split-pane counter billing with live stock validation, configurable tax/discount, and printable thermal/A4 invoice receipts (`@media print`).
- **FEFO Stock Deduction Engine:** Atomic `prisma.$transaction` allocation (`deductStockFEFO`) deducting from earliest-expiring active batches (`expiryDate ASC`) and recording batch-level `costPrice` for exact COGS tracking.
- **Purchases & Suppliers:** Multi-line purchase invoices that atomically create `MedicineBatch` records linked to suppliers.
- **Stock & Batch Alerts:** Filterable FEFO ledger (`Healthy`, `Expiring <= 30d`, `Expired`, `Low Stock`) with safe quantity adjustments.
- **100% Backend Search & Pagination:** All Sales, Customers, Medicines, Stock/Batches, Purchases, and Expenses execute Prisma `where`/`skip`/`take`/`count` queries with `PaginatedResult<T>`.
- **Executive Dashboard & P&L Reports:** Real-time KPIs, 14-day sales/profit/expense trends (Recharts), COGS-based Profit & Loss statements, date-range presets (including 6-month view), and CSV export.
- **Dynamic Branding & Settings:** Admin-configurable pharmacy name, tagline, contact details, operating hours, Cloudinary logo/favicon upload, tax rate, and zone-based COD delivery charges.

### Online Storefront & Checkout
- **Public Catalog:** Searchable and category-filterable storefront (`/`, `/shop`, `/shop/[slug]`) with live non-expired batch availability.
- **Persistent Cart Drawer:** Zustand cart store (`localStorage`) clamped to real-time available stock.
- **Server-Verified Checkout:** Computes item prices, tax, and zone-based COD fees (`INSIDE_DHAKA` / `OUTSIDE_DHAKA`) strictly server-side from Prisma.
- **SSLCommerz & COD Payments:** Full SSLCommerz session initialization, server-side `val_id` validation, `PaymentLog` auditing, and idempotent stock rollback (`restoreStockFromSale`) on payment failure or cancellation.
- **Informational Pages:** `/services`, `/health-blog`, `/faq`, `/about`, `/contact`, `/delivery-policy`, `/return-policy`, `/privacy-policy`, and `/terms`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16.5 (App Router, `cacheComponents: true`, Turbopack) |
| Language | TypeScript (strict mode) |
| Styling & UI | Tailwind CSS v4, `next-themes`, `lucide-react`, `sonner`, Recharts |
| State & Forms | Zustand, React Hook Form, Zod |
| Database & ORM | PostgreSQL (Local or Neon Serverless) + Prisma ORM |
| Auth & Security | `jose` (HS256 JWT), `bcryptjs`, HTTP-only cookies |
| Media & Payments | Cloudinary (`cloudinary`), SSLCommerz Gateway |

---

## Project Structure

```text
prisma/
  schema.prisma            # Normalized PostgreSQL schema (UUIDs, B-tree indexes)
  seed.ts                  # Minimal baseline seed (Admin, Staff, 4 Categories, 6 Medicines)
  seed-demo-6m.ts          # 180-day historical demo dataset seeder
src/
  app/
    (auth)/                # /login, /register
    (store)/               # Public storefront, /shop, /checkout, /order-confirmation, policies
    admin/                 # Protected operations console (/admin, /pos, /sales, /stock, /reports, etc.)
    api/                   # REST endpoints (/api/auth/*, /api/admin/*, /api/store/*, /api/payment/*)
  components/
    admin/                 # Modular admin shell, tables, modals, charts
    store/                 # Storefront navbar, footer, cart drawer, checkout, home sections
    ui/                    # Swiss-Clinical reusable primitives (Button, Input, Table, Modal, etc.)
  lib/                     # Prisma singleton, auth/JWT helpers, Cloudinary, SSLCommerz, Zod schemas
  services/                # Business logic, FEFO engine, analytics, and database transactions
  store/                   # Zustand stores (pos-cart.store.ts, shop-cart.store.ts)
  types/                   # Shared TypeScript DTOs & PaginatedResult<T>
  proxy.ts                 # Next.js 16 route protection proxy
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Strong random secret for JWT signing |
| `NEXT_PUBLIC_APP_URL` | Base URL (e.g. `http://localhost:3000`) |
| `SSLCZ_STORE_ID` | SSLCommerz store ID |
| `SSLCZ_STORE_PASSWD` | SSLCommerz store password |
| `SSLCZ_IS_LIVE` | `"false"` for Sandbox, `"true"` for Live |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### 3. Sync Database & Seed Data
```bash
npx prisma db push
npx prisma generate

# Option A: Minimal starter seed
npx prisma db seed

# Option B: Full 6-month historical demo dataset (450+ sales, 180+ batches, 80+ expenses)
npm run db:seed:demo
```

### 4. Run Development or Production Build
```bash
npm run dev
```
For production verification:
```bash
npm run lint
npm run build
npm start
```

---

## Default Seeded Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| `ADMIN` | `admin@pharma.local` | `Admin@123` |
| `STAFF` | `staff@pharma.local` | `Staff@123` |

---

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build optimized production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint checks
- `npm run db:seed:demo` — Populate 6 months of historical demo data
