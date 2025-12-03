# Plexus Global NetForce Tracker

## Overview

This is a screening management and revenue dashboard application built for tracking background screening cases across multiple countries. The system manages screenings from submission through completion, tracks verifier assignments, handles pricing by country/service, and provides analytics on turnaround times and revenue metrics.

The application uses a full-stack TypeScript architecture with React on the frontend and Express on the backend, connected to a PostgreSQL database via Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Routing:** Wouter (lightweight client-side routing)
- **State Management:** React Context API with custom hooks
- **Data Fetching:** TanStack Query (React Query) for server state management
- **UI Components:** shadcn/ui with Radix UI primitives
- **Styling:** Tailwind CSS v4 with CSS variables for theming
- **Charts:** Recharts for data visualization

**Design Decisions:**
- **Component Library:** Uses shadcn/ui for consistent, accessible components that are copied into the project rather than installed as dependencies
- **Type Safety:** Full TypeScript coverage with shared types between frontend and backend via the `shared` directory
- **State Management:** Hybrid approach using React Context for auth/app state and React Query for server data caching
- **Responsive Design:** Mobile-first approach with collapsible sidebar navigation

### Backend Architecture

**Technology Stack:**
- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Database ORM:** Drizzle ORM with Neon serverless driver
- **Validation:** Zod schemas with drizzle-zod integration
- **Build:** esbuild for production bundling

**Design Decisions:**
- **API Structure:** RESTful API with routes organized by resource type (screenings, countries, verifiers, users)
- **Authentication:** Simple session-based auth with plain-text passwords (not production-ready)
- **Database Access:** Repository pattern implemented via `storage.ts` interface for data access abstraction
- **Development/Production Split:** Vite dev server in development, static file serving in production
- **Bundle Optimization:** Selected dependencies are bundled with esbuild to reduce cold start times

**Key Routes:**
- `/api/login` - Authentication
- `/api/screenings` - CRUD operations for screenings with bulk operations support
- `/api/countries` - Country pricing management
- `/api/verifiers` - Verifier management and assignment
- `/api/users` - User administration

### Database Schema

**Tables:**

1. **users**
   - Primary authentication table
   - Fields: id (serial), username (unique), password (plain text)

2. **screenings**
   - Core business entity tracking background checks
   - Fields: id, screening_id (unique), country, service, applicant_name, date_submitted, date_closed, initial_price, additional_fees, total_fee, status, verifier, verification_status
   - Statuses: Open, Closed, Cancelled
   - Verification statuses: Verified, UTV (Unable to Verify), null

3. **countries**
   - Pricing catalog for services by country
   - Fields: id, country (unique), price

4. **verifiers**
   - Personnel assigned to verify screenings
   - Fields: id, name (unique), countries (text array)

**Design Decisions:**
- **Decimal Precision:** Uses PostgreSQL decimal type with precision 10, scale 2 for all monetary values
- **Dates:** Stores dates as date type (not timestamps) for submitted/closed dates
- **Denormalization:** Country pricing duplicated in screening records for historical accuracy
- **Array Types:** Uses PostgreSQL array type for verifier countries assignment

### External Dependencies

**Database:**
- **Neon Serverless PostgreSQL:** Primary database using `@neondatabase/serverless` driver
- Configuration: Connection string via `DATABASE_URL` environment variable
- WebSocket support: Uses `ws` package for Neon's WebSocket connection protocol

**Third-Party Services:**
- None currently integrated (references to Streamlit in attached assets suggest potential migration from Python-based system)

**Development Tools:**
- **Replit Integration:** Custom Vite plugins for Replit-specific features (cartographer, dev banner, runtime error overlay)
- **Meta Image Plugin:** Custom plugin for OpenGraph image URL handling in Replit deployments

**Key NPM Packages:**
- **UI Framework:** Radix UI primitives for accessible components
- **Data Handling:** Papa Parse for CSV import/export, date-fns for date manipulation
- **Form Handling:** React Hook Form with Hookform Resolvers
- **PDF Generation:** jsPDF and html2canvas for analytics export
- **Excel Export:** xlsx for spreadsheet generation

**Build and Development:**
- **TypeScript:** Strict mode enabled with path aliases for cleaner imports
- **Module System:** ESM throughout (type: "module" in package.json)
- **Hot Module Replacement:** Vite HMR for development with custom error handling