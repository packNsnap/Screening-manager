# Plexus Global NetForce Tracker

## Overview

The Plexus Global NetForce Tracker is a screening management and revenue dashboard for managing background screening workflows. It allows staff to track screening requests, manage country-based pricing, monitor verifiers, analyze turnaround times (ETA analytics), and bulk import/export screening data.

The app is built as a full-stack TypeScript monorepo with a React frontend and an Express backend. Currently the app is in a **prototype state** — all data is managed via a React Context + localStorage store using mock data, with no live backend API routes yet wired up. The backend scaffolding (Express + Drizzle ORM + PostgreSQL) is in place and ready for real data integration.

Key features:
- Login-protected admin portal (hardcoded credentials currently)
- Dashboard with revenue summaries, open/closed screening counts, and business-days tracking
- Screenings CRUD: add, close, reopen, assign verifiers, CSV export
- Products (country pricing) management
- Verifiers management
- ETA Analytics: calendar/business day turnaround stats by country
- Bulk CSV upload for initial screening intake and closing updates

---

## User Preferences

Preferred communication style: Simple, everyday language.

---

## System Architecture

### Frontend (React + Vite)

- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: `wouter` (lightweight client-side routing)
- **State Management**: React Context API (`AppProvider` / `useApp`) backed by `localStorage` for persistence across sessions. This is intentionally a prototype approach — the plan is to migrate to real API-backed state via TanStack Query when backend routes are wired.
- **Data Fetching**: TanStack React Query is installed and configured (`queryClient.ts`) but currently unused for data (no live API routes yet). It's ready to be activated when backend APIs are added.
- **UI Components**: shadcn/ui (New York style) over Radix UI primitives, styled with Tailwind CSS v4
- **Charts**: Recharts for bar/line charts on Dashboard and Analytics pages
- **CSV Handling**: PapaParse for bulk upload parsing; native CSV blob creation for exports
- **Fonts**: Inter (body) and Space Grotesk (display) from Google Fonts

**Page structure**:
| Route | Page | Purpose |
|---|---|---|
| `/` | Login | Authentication gate |
| `/dashboard` | Dashboard | KPIs, revenue charts, recent screenings |
| `/screenings` | Screenings | Full CRUD, filtering, closing workflow |
| `/analytics` | Analytics | ETA turnaround stats by country |
| `/products` | Products | Country price catalog management |
| `/verifiers` | Verifiers | Verifier profiles and country assignments |
| `/upload` | BulkUpload | CSV import for new screenings and bulk closings |

### Backend (Express + TypeScript)

- **Server**: Express.js running via `tsx` in development, compiled with esbuild for production
- **Structure**: Routes defined in `server/routes.ts` (currently empty placeholder), static file serving in `server/static.ts`, Vite dev middleware in `server/vite.ts`
- **Storage Interface**: `server/storage.ts` defines an `IStorage` interface with a `MemStorage` in-memory implementation. This is the intended extension point — swap `MemStorage` for a Drizzle-backed `DbStorage` when ready.
- **Build**: Custom `script/build.ts` runs Vite for the client and esbuild for the server, bundling a selected allowlist of server dependencies for faster cold starts.

### Database

- **ORM**: Drizzle ORM with PostgreSQL dialect (`@neondatabase/serverless`)
- **Schema**: Defined in `shared/schema.ts`. Currently only has a `users` table. The original Python/Streamlit prototype (see `attached_assets/`) had `screenings`, `country_prices`, and `users` tables — these need to be migrated into Drizzle schema.
- **Migrations**: `drizzle-kit push` via `db:push` script
- **Connection**: Requires `DATABASE_URL` environment variable (Neon serverless PostgreSQL)

### Authentication

- Currently prototype-only: hardcoded check (`username === "plexususer" && password === "admin321!"`) in the Login page component with state stored in localStorage.
- `connect-pg-simple` and `express-session` are listed as dependencies, indicating the intent to add proper session-based auth backed by PostgreSQL.
- `passport` and `passport-local` are also in the dependency list for proper auth implementation.

### Shared Code

- `shared/schema.ts`: Single source of truth for DB schema types, shared between server and client via the `@shared/*` path alias.

---

## External Dependencies

| Dependency | Purpose |
|---|---|
| `@neondatabase/serverless` | Neon PostgreSQL serverless driver |
| `drizzle-orm` + `drizzle-kit` | ORM and migration toolkit |
| `drizzle-zod` | Auto-generate Zod schemas from Drizzle table definitions |
| `@tanstack/react-query` | Server state management / data fetching (installed, ready to use) |
| `wouter` | Lightweight React router |
| `recharts` | Charts for dashboard and analytics |
| `papaparse` | CSV parsing for bulk upload |
| `shadcn/ui` + Radix UI | Accessible, composable UI component library |
| `tailwindcss` v4 | Utility-first CSS styling |
| `lucide-react` | Icon set |
| `date-fns` | Date manipulation (business days, formatting) |
| `express-session` + `connect-pg-simple` | Session management with PostgreSQL store (not yet implemented) |
| `passport` + `passport-local` | Authentication middleware (not yet implemented) |
| `@replit/vite-plugin-runtime-error-modal` | Replit dev tooling |
| `@replit/vite-plugin-cartographer` | Replit dev tooling (dev only) |
| `@replit/vite-plugin-dev-banner` | Replit dev tooling (dev only) |

### Environment Variables Required

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon format) |