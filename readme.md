# Mech Master — Precision VMC Machining Website

A complete, production-style full-stack web application for **Mech Master**, a VMC/CNC precision
machining and engineering components company in Navi Mumbai.

Built with **free, open-source technologies** — designed to run locally at zero cost and deploy
cheaply to any Node.js + PostgreSQL host.

## Tech Stack

| Layer      | Technology                                                            |
| ---------- | --------------------------------------------------------------------- |
| Frontend   | Next.js (App Router), React 19, TypeScript, Tailwind CSS              |
| Backend    | Next.js API route handlers (REST/JSON)                                |
| Database   | PostgreSQL via Drizzle ORM (SQLAlchemy-style models, SQL-injection safe) |
| Auth       | Secure sessions (signed HTTP-only cookies) + bcrypt password hashing  |
| 3D         | Three.js via `@react-three/fiber` / `@react-three/drei`               |
| PDF        | jsPDF + jspdf-autotable (professional quotation PDFs)                 |

> The original brief referenced Flask/SQLite. This implementation delivers the same feature set
> natively in the provided Next.js + PostgreSQL stack (PostgreSQL is the recommended production
> database), using an ORM (Drizzle) that mirrors the requested SQLAlchemy-style models and protects
> against SQL injection.

## Features

- Premium industrial engineering design (dark navy/charcoal + metallic accents)
- **Advanced Weight, Dimension & Price Calculator** with 13+ shapes, unit conversion (mm/cm/inch),
  live 3D visualization, material/wastage/machining/setup/finishing cost breakdown in ₹
- **Quotation request** flow with calculator auto-fill, drawing upload
  (PDF, JPG, PNG, DXF, DWG, STEP, STP) and secure file storage
- **Professional PDF quotation** generation (company letterhead, itemised costs, GST, terms, signature)
- **Customer dashboard** (profile, calculator history, quotation tracking, drawing view/download, PDF download)
- **Admin dashboard** (customers, quotations, status management, final pricing, PDF generation,
  material density/price/rate/wastage editing, calculator history)
- Secure password hashing, role-based authorization, protected routes & file downloads

## Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (copy .env.example -> .env)
cp .env.example .env

# 3. Apply the database schema (requires a running PostgreSQL)
npx drizzle-kit push

# 4. Seed default materials + admin user
npm run db:seed

# 5. Run the dev server
npm run dev
```

Open http://localhost:3000.

## Default Admin Account

Created automatically by `npm run db:seed` (override via `.env`):

- **Email:** `admin@mechmaster.in`
- **Password:** `admin123`

> Change these immediately in production by editing `.env` before seeding.

## Environment Variables

See [`.env.example`](./.env.example). The minimum required is:

```
DATABASE_URL=postgresql://user:pass@localhost:5432/app_db
AUTH_SECRET=your-long-random-secret
ADMIN_EMAIL=admin@mechmaster.in
ADMIN_PASSWORD=admin123
```

## Database Structure

Models: `users`, `materials`, `calculations`, `quotations`, `files` (see `src/db/schema.ts`).

- `users` — id, name, email, mobile, password hash, role (customer/admin)
- `materials` — name, density, price/kg, machining rate, setup/finishing cost, wastage %, active
- `calculations` — saved calculator history (volume, weight, costs)
- `quotations` — quotation number, customer, material/shape/dimensions, costs, status, final price
- `files` — uploaded engineering drawings (securely served, authorization-checked)

## API Endpoints

- `GET/POST /api/materials`
- `PUT/DELETE /api/materials/:id`
- `POST /api/calculate`
- `GET/POST /api/calculations`
- `GET/POST /api/quotations`
- `GET/PATCH /api/quotations/:id`
- `GET /api/quotations/:id/pdf`
- `POST /api/upload`
- `GET /api/files/:id`
- `GET/POST /api/auth/*` (signup, login, logout, me)
- `GET /api/admin/materials`, `GET /api/admin/stats`

## Free / Low-Cost Deployment

- **Database:** Neon (free PostgreSQL), Supabase (free), or ElephantSQL
- **App:** Vercel (free tier), Render (free), or Railway (low cost)
- **Storage:** uploaded files are stored on the local filesystem (`storage/uploads`); for
  serverless hosting, mount a persistent volume or use S3-compatible object storage.

## Project Structure

```
src/
  app/          # pages + API routes
    api/        # REST endpoints
    (page routes) home, about, services, calculator, quotation, contact, signin, signup, dashboard, admin
  components/   # Navbar, Footer, Calculator, Shape3D, QuotationForm, Dashboards, AuthForm
  db/           # schema, client, seed
  lib/          # auth, engineering calc, pdf, constants, session
storage/uploads # secure uploaded drawing files (gitignored)
```

## License

Proprietary — built for Mech Master. Free to use and extend for the company's own purposes.
