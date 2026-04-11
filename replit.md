# MediCare PMS — Patient Management System

## Overview

Full-stack Patient Management System (PMS) built as a pnpm workspace monorepo using TypeScript.

## Application Features

- **Authentication**: JWT access + refresh tokens, bcrypt password hashing, 3 roles: `admin`, `doctor`, `receptionist`
- **Patients**: CRUD, search/filter by gender, pagination, emergency contact, allergies tracking
- **Doctors**: CRUD, card grid layout, specialization, license, experience, availability
- **Appointments**: CRUD, status management (scheduled/confirmed/completed/cancelled/no_show), type filtering, patient+doctor linking
- **Medical Records**: CRUD, diagnosis, symptoms, prescription, lab results, treatment plan
- **Dashboard Analytics**: System stats, 5 charts (appointments by month, by status, patient growth 12-month area chart, disease analytics horizontal bar, patients by gender), top doctors, recent activity log, AI assistant CTA card
- **AI Medical Assistant** (`/ai-assistant`): 4-tab interface — AI Chat (GPT-5 streaming chat), Symptom Analysis (differential diagnosis with streaming), SOAP Notes Generator (auto-format raw notes), Smart Scheduling (AI-suggested appointment slots)
- **3D Landing Page** (`/`): Three.js/React Three Fiber animated hero with floating medical 3D objects (DNA helix, medical cross, pill capsule, heartbeat orb, shield torus, particle field), mouse-tracking camera, WebGL auto-detection with CSS particle fallback, dark gradient backgrounds, animated scroll-down indicator, services grid, AI features section, stats bar, auto-rotating testimonials, CTA, and footer
- **Modern UI**: Red & white hospital theme throughout (CSS variables, sidebar, buttons, badges, charts — all red-based), responsive sidebar (AI Features section with "New" badge), ShadCN components, Recharts charts, Framer Motion animations
- **Production UX**: Reusable `ConfirmDialog` (AlertDialog) replaces all `window.confirm` calls; sonner toast notifications on all CRUD success/error; multi-line `Textarea` for notes/symptoms/prescription/bio/lab-results/treatment-plan; fixed prescription truncation bug; rich empty states with icons

## Demo Credentials

- **Admin**: admin@medicare.com / admin123
- **Doctor**: dr.smith@medicare.com / doctor123
- **Receptionist**: reception@medicare.com / recept123

## Seeded Data

- 4 patients (John Williams, Maria Garcia, Robert Chen, Sophie Anderson)
- 3 doctors (Dr. Sarah Smith – Cardiology, Dr. Michael Johnson – Internal Medicine, Dr. Emily Chen – Pediatrics)
- 6 appointments (various statuses)
- 4 medical records
- Activity log entries

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
