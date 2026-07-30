# Marketplace Training

TypeScript modular-monolith training workspace with a NestJS API, Next.js dashboard, and
PostgreSQL catalog.

## Prerequisites

- Node.js `24.18.0`
- Corepack-enabled pnpm `11.17.0`
- Docker Engine with Docker Compose v2

## Install and configure

From the repository root:

```bash
corepack enable
pnpm install --frozen-lockfile
```

Create local environment files only when they do not already exist:

```bash
test -f .env || cp .env.example .env
test -f apps/web/.env.local || cp apps/web/.env.local.example apps/web/.env.local
```

Never commit local environment values or credentials.

## Database

Start PostgreSQL, apply migrations, and seed the canonical 25-product catalog:

```bash
pnpm db:start
pnpm db:migrate
pnpm db:seed
```

Useful non-destructive operations:

```bash
pnpm db:migrate:show
pnpm db:stop
pnpm db:start
```

`pnpm db:reset` deletes the named PostgreSQL volume and is not part of the normal setup or
verification path.

## Run

Run API and Web together:

```bash
pnpm dev
```

Or run them in separate terminals, which is useful for troubleshooting:

```bash
corepack pnpm --filter @marketplace/api dev
corepack pnpm --filter @marketplace/web dev
```

| Surface | Local URL |
|---------|-----------|
| Products dashboard | `http://localhost:3000/products` |
| Health | `http://localhost:3001/api/v1/health` |
| Products API | `http://localhost:3001/api/v1/products` |
| Swagger UI | `http://localhost:3001/docs` |

## Quality and manual verification

Run the lean quality gates:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Then follow
[`specs/002-remove-automated-tests/quickstart.md`](specs/002-remove-automated-tests/quickstart.md)
for the critical API, frontend, database, configuration, and recovery checks. Record the
expected result, observed result, and PASS/FAIL decision. The active project uses this
manual flow instead of maintaining automated suites or their support infrastructure.

## Common recovery

- **Port already in use**: stop the conflicting local process or align the documented
  API, Web, and CORS values.
- **Database unavailable**: wait for `pnpm db:start` to report healthy and confirm the
  root `.env` targets the local Compose service.
- **Missing table**: run `pnpm db:migrate`; TypeORM synchronization remains disabled.
- **Empty catalog**: run `pnpm db:seed`.
- **Frontend points to the wrong API**: verify
  `apps/web/.env.local` and restart the Web process.
- **CORS error**: ensure the dashboard origin exactly matches `CORS_ORIGINS`.
