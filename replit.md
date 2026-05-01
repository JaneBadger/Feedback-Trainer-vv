# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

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

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Project: Тренажёр ОС ВВ

Russian-language AI feedback trainer for ВкусВилл office employees.

### Artifacts
- `artifacts/feedback-trainer` — React+Vite frontend (`/`)
- `artifacts/api-server` — Express API server (`/api`)

### Features
- Role selection (leader / member) with separate progress tracking per role
- Sequential theory blocks with situational quiz questions (5 blocks, 18 questions total)
- AI-powered practice with ВкусВилл feedback principles scoring (OpenAI via Replit proxy)
- Free-form case practice
- User registration modal (ФИО, email, отдел, подразделение, роль) on first visit
- DB-backed progress sync via `vv_users` + `vv_progress` tables
- Admin dashboard at `/admin` (key: `vkusvill-admin-2025`) with funnel, charts, user table

### Storage Keys
- `vv_role`, `vv_role_chosen` — selected role
- `vv_theory_v2_${role}`, `vv_learn_done_${role}`, `vv_practice_done_${role}` — local progress
- `vv_user_id` — UUID of registered user (synced to DB)

### DB Tables
- `vv_users` — id (uuid), name, email, department, subdivision, role, createdAt, lastActive
- `vv_progress` — userId (FK), theoryStep, theoryDone, learnDone, practiceDone, freeDone, practiceCount, practiceAvgScore, timestamps

### Env Vars
- `ADMIN_KEY` — admin dashboard key (default: `vkusvill-admin-2025`)
- `SESSION_SECRET` — session secret
- `DATABASE_URL` — PostgreSQL connection string
