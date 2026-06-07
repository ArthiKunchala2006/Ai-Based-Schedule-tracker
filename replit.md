# StudyMood AI

An AI-powered student scheduling assistant that creates personalised daily study plans based on your mood, subjects, and available time.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, mapped to `/api`)
- `pnpm --filter @workspace/studymood run dev` — run the React frontend (port 24194, mapped to `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — express-session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS (indigo/deep-purple theme)
- API: Express 5 + express-session (cookie-based auth)
- DB: PostgreSQL + Drizzle ORM (`users`, `daily_plans`, `progress` tables)
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/`)
- Build: esbuild (ESM bundle)

## Where things live

- `artifacts/studymood/` — React + Vite frontend
- `artifacts/api-server/src/routes/` — Express route handlers (auth, profile, plans, progress, dashboard)
- `artifacts/api-server/src/lib/scheduleGenerator.ts` — AI schedule generation logic
- `lib/db/src/schema/` — Drizzle schema (`users.ts`, `plans.ts`, `progress.ts`)
- `lib/api-spec/` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/` — Generated React Query hooks + custom fetch with `credentials: include`

## Architecture decisions

- Session-based auth (express-session + PostgreSQL-backed cookies) — simplest for a web-only app
- Contract-first API: OpenAPI spec → Orval codegen → typed hooks and Zod validators
- Schedule generator is deterministic (mood-driven session lengths): happy=60m, neutral=50m, tired=30m, stressed=40m; exam subjects get highest priority
- `credentials: "include"` set in custom-fetch.ts so cookies travel with every API call through the proxy

## Product

- Register/login/logout with secure session cookies
- Student profile (name, branch, year, semester)
- 5-step daily planning form: study hours → subjects → difficulty → upcoming exams → mood
- AI schedule generator builds a time-blocked day starting at 4 PM
- Plans list + individual plan view with generated schedule
- Progress tracking (completed tasks, study hours, productivity score, streak)
- Dashboard with today's plan and stats

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `zod/v4` subpath import fails in esbuild — use `import { z } from "zod"` in api-server routes
- Session cookie `secure: true` only in production; `sameSite: "none"` only in production (needed for proxy)
- After changing `lib/api-client-react`, run `pnpm run typecheck:libs` before restarting the frontend workflow

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
