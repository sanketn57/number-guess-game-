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

## Artifacts

### Number Guessing Game (`artifacts/number-guessing`)
- React + Vite frontend at `/`
- Arcade-styled number guessing game
- Difficulty levels: easy (1-50, 10 guesses), medium (1-100, 7 guesses), hard (1-200, 5 guesses)
- Pages: Home (`/`), Active Game (`/game/:sessionId`), Leaderboard (`/leaderboard`)

### API Server (`artifacts/api-server`)
- Express 5 backend
- Game routes: POST /api/game/start, POST /api/game/:sessionId/guess, GET /api/game/:sessionId, GET /api/game/leaderboard
- DB schema: `lib/db/src/schema/game.ts` — `game_sessions` table

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
