# Phase 0 Research: Initial Project Foundation

**Date**: 2026-07-30

**Branch**: `001-project-foundation`

## 1. Workspace and runtime

### Decision

Use native pnpm workspaces with:

```yaml
packages:
  - apps/*
  - packages/*

savePrefix: ''
sharedWorkspaceLockfile: true
```

Pin Node.js `24.18.0` in `.nvmrc`, `.node-version`, CI, and documentation. Set
`packageManager` to pnpm `11.17.0`, commit one root lockfile, use exact direct dependency
versions, and require `pnpm install --frozen-lockfile` in CI.

### Rationale

Node 24 is the requested LTS line. TypeORM 1.1 requires Node `>=24.11`, so an exact recent
Node 24 patch avoids an otherwise subtle incompatibility. pnpm natively provides root
installation, recursive quality scripts, and filtered parallel long-running scripts.

### Alternatives considered

- Nx and Turborepo: rejected by explicit scope and because no task graph/cache problem has
  yet been demonstrated.
- Per-application lockfiles: rejected because root installation and one reproducible
  dependency graph are acceptance requirements.
- Floating direct ranges: rejected because they make a deliberate lockfile refresh change
  installed packages unexpectedly.

### Sources

- [Node.js releases](https://nodejs.org/en/about/previous-releases)
- [pnpm workspaces](https://pnpm.io/workspaces)
- [pnpm install and frozen lockfiles](https://pnpm.io/cli/install)
- [pnpm run and parallel execution](https://pnpm.io/cli/run)

## 2. Frontend framework and rendering boundaries

### Decision

Use Next.js `16.2.x` with App Router and `src/app`, pinning the current stable patch when
the lockfile is created (planning baseline `16.2.12`). Use the supported React 19.2 patch.
Pages and layouts remain Server Components by default. Introduce Client Components only
for providers, collapsed-navigation state, table/filter interactions, TanStack Query, and
browser retry behavior.

### Rationale

The App Router makes layouts and pages Server Components unless marked otherwise. Keeping
the client boundary narrow reduces shipped JavaScript while preserving the interactivity
this feature needs.

### Alternatives considered

- Pages Router: rejected because App Router is required.
- Marking the dashboard layout as one large Client Component: rejected because it would
  needlessly move static shell composition and page headers to the client.
- Redux or Zustand: rejected because TanStack Query plus local component state fully
  covers the feature.

### Sources

- [Next.js App Router](https://nextjs.org/docs/app)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [React versions](https://react.dev/versions)

## 3. Ant Design and Tailwind integration

### Decision

Use Ant Design `6.5.x` and `@ant-design/nextjs-registry`. Wrap the root layout body with
`AntdRegistry`, then place a narrow Client Component provider inside it for Ant Design
`ConfigProvider`/`App` and TanStack Query. Import Ant Design subcomponents directly; do
not use dot-notation subcomponents in Server Components.

Use Tailwind CSS `4.3.x` through `@tailwindcss/postcss` and a single
`src/app/globals.css` containing `@import "tailwindcss"`. Tailwind is limited to layout,
spacing, responsiveness, and small utilities. No SCSS or CSS Modules are introduced.

### Rationale

The official registry collects Ant Design styles during App Router rendering and avoids
first-paint style flicker. Tailwind 4's PostCSS integration needs minimal configuration
and does not require a second component styling system.

### Alternatives considered

- Direct `@ant-design/cssinjs` setup: rejected because the supported Next.js registry
  package owns that integration and avoids duplicate CSS-in-JS versions.
- Custom table, navigation, empty, loading, or result components: rejected because Ant
  Design already supplies these components.
- CSS Modules or SCSS: rejected by the constitution.

### Sources

- [Ant Design Next.js usage](https://ant.design/docs/react/use-with-next)
- [Ant Design changelog](https://ant.design/changelog)
- [Tailwind CSS 4.3](https://tailwindcss.com/blog/tailwindcss-v4-3)

## 4. Frontend data access and failure behavior

### Decision

Create one Axios instance in `apps/web/src/platform/http`, one product API module in the
feature, and a TanStack Query hook above it. Components call the hook, never Axios.
Normalize query keys as:

```text
['products', 'list', { page, limit, sortBy, search, status }]
```

Use previous-data retention for later page/filter requests. On an initial failure, show a
full Ant Design `Result` with retry. On a failure after success, keep the last rows and
display a prominent retry alert; retry refetches the exact failed key. Load React Query
Devtools only in development.

### Rationale

This design directly satisfies the clarified failure behavior while giving cache entries
stable identity. Axios remains the sole transport, and TanStack Query owns asynchronous
state, retries, and refetching.

### Alternatives considered

- Axios calls inside components: rejected by the constitution.
- Next.js server prefetch plus hydration: rejected for this first live, interactive table
  because it adds a second fetching path without an acceptance need.
- Clearing rows whenever a request fails: rejected by the clarified acceptance behavior.

### Sources

- [TanStack Query React overview](https://tanstack.com/query/latest/docs/framework/react/overview)
- [TanStack Query paginated queries](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries)
- [Axios documentation](https://axios-http.com/docs/intro)

## 5. NestJS bootstrap, routing, and validation

### Decision

Use NestJS `11.1.x` with the Express adapter. Configure:

- `app.setGlobalPrefix('api')`
- URI versioning and controller version `1`
- Swagger UI `/docs`, JSON `/docs-json`, outside the global prefix
- global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, and `transform`
- `ConfigModule` with Joi, `abortEarly: false`, and unrelated process variables allowed
- `app.enableShutdownHooks()`

The resulting public routes are `/api/v1/products` and `/api/v1/health`.

### Rationale

These are native NestJS facilities and meet the required public routing and input
contracts. Allowing unrelated process variables is necessary because `process.env`
contains shell and platform variables; HTTP request whitelisting remains strict.

### Alternatives considered

- Fastify: rejected because Express is required for the initial implementation.
- Environment-dependent API prefixes/docs paths: rejected because contracts would drift
  across environments.
- `allowUnknown: false` for all of `process.env`: rejected because normal developer
  shells would fail on unrelated variables.

### Sources

- [NestJS versioning](https://docs.nestjs.com/techniques/versioning)
- [NestJS validation](https://docs.nestjs.com/techniques/validation)
- [NestJS configuration](https://docs.nestjs.com/techniques/configuration)
- [NestJS OpenAPI](https://docs.nestjs.com/openapi/introduction)
- [NestJS lifecycle events](https://docs.nestjs.com/fundamentals/lifecycle-events)

## 6. Product pagination contract

### Decision

Accept only `page`, `limit`, `sortBy`, `search`, and `status` publicly. Validate the raw
query-key allowlist and value shapes before mapping to `nestjs-paginate`.

- page: positive integer, default 1
- limit: integer 1–100, default 20
- sortBy: one `field:ASC|DESC` value; documented sortable fields
- search: non-empty trimmed text, matching name or SKU
- status: exact `ACTIVE` or `INACTIVE`
- default order: `createdAt DESC`, then `id ASC`

Map the library result to an owned response DTO:

```json
{
  "data": [],
  "meta": {
    "currentPage": 1,
    "pageSize": 20,
    "totalItems": 0,
    "totalPages": 0
  }
}
```

### Rationale

`nestjs-paginate` also supports query keys and special limit values that are not part of
this feature. Unknown keys may otherwise be ignored, conflicting with FR-015. An owned
response prevents a dependency-specific `meta`/`links` shape from becoming the public API.

### Alternatives considered

- Expose `nestjs-paginate` query/response objects directly: rejected because they allow a
  broader contract and couple clients to a library.
- Use `throwOnInvalidFilter` alone: rejected because it validates filter operators, not
  arbitrary top-level query keys or special limit modes.
- Offset/limit names: rejected because the approved user model uses page/page size.

### Sources

- [nestjs-paginate package documentation](https://www.npmjs.com/package/nestjs-paginate)

## 7. Product data and money representation

### Decision

Persist UUID `id`, unique `sku`, `name`, `numeric(12,2)` `price`, three-character
`currency`, `ACTIVE | INACTIVE` `status`, and timezone-aware `createdAt`/`updatedAt`.
Expose price as a decimal string. Preserve `currency` from the approved specification
while adding the requested status and update timestamp.

### Rationale

PostgreSQL numeric preserves decimal money values. A JSON string prevents binary
floating-point conversion in JavaScript. The named SKU uniqueness constraint enforces the
critical seed invariant under concurrency.

### Alternatives considered

- JavaScript number price: rejected because it silently introduces binary decimal
  representation.
- Integer minor units: viable for a richer money domain, but unnecessary for the fixed
  two-decimal training catalog.
- Omitting currency: rejected because FR-018 explicitly requires it.

## 8. TypeORM migrations and seed lifecycle

### Decision

Use one TypeORM DataSource for Nest and CLI, with `synchronize: false` everywhere. Run
migrations transactionally. The initial migration has an explicit `up` and `down`.

Use a separate seed command that begins a transaction and upserts at least 25
deterministic records by SKU. Re-running seed restores canonical fields, creates no
duplicates, and does not delete unrelated records.

### Rationale

Migrations make schema state repeatable and reviewable. A transactional SKU upsert makes
the documented seed safe to rerun and also demonstrates multiple pages at the default
page size.

### Alternatives considered

- TypeORM synchronize in development/e2e: rejected because it hides missing migrations
  and violates the database-safety principle.
- Seed-on-start: rejected because migration and seed are explicitly visible lifecycle
  operations.
- Delete-all-then-insert seed: rejected because it is destructive and could remove
  developer-created rows.

### Sources

- [TypeORM migration setup](https://typeorm.io/docs/migrations/setup)
- [TypeORM executing migrations](https://typeorm.io/docs/migrations/executing)

## 9. PostgreSQL 18.4 local infrastructure

### Decision

Use `postgres:18.4-bookworm`, a top-level named `postgres_data` volume mounted at
`/var/lib/postgresql`, and a `pg_isready` health check. Normal stop and recreation omit
`--volumes`; only `db:reset` uses `down --volumes`.

### Rationale

The official PostgreSQL image changed its declared volume root for PostgreSQL 18.
Mounting the named volume at `/var/lib/postgresql` preserves the expected PG18 data
layout across non-destructive container recreation.

### Alternatives considered

- `postgres:latest`, `postgres:18`, or a floating Alpine tag: rejected because the
  requested patch must not float.
- Old `/var/lib/postgresql/data` mount: rejected for PostgreSQL 18 lifecycle correctness.
- Host bind mount: rejected because it adds cross-platform ownership and path friction.

### Sources

- [PostgreSQL 18.4 release notes](https://www.postgresql.org/docs/release/18.4/)
- [Official PostgreSQL image](https://hub.docker.com/_/postgres)
- [Docker Compose volume lifecycle](https://docs.docker.com/compose/gettingstarted/)

## 10. Errors, logging, security, and health

### Decision

Configure `nestjs-pino` and `pino-http` request IDs. Accept a validated incoming
`X-Request-ID` or generate a UUID, echo the header, and place the same ID in errors and
logs. A global exception filter owns:

```json
{
  "statusCode": 400,
  "code": "VALIDATION_ERROR",
  "message": "The request is invalid.",
  "errors": [],
  "path": "/api/v1/products",
  "requestId": "uuid",
  "timestamp": "2026-07-30T00:00:00.000Z"
}
```

Use Helmet, exact-origin CORS, and the global Throttler guard with its in-process store.
Redact authorization, cookies, passwords, tokens, database credentials, and payment-like
fields.

Use Terminus with an application indicator and TypeORM database ping. Adapt its result to
the owned health contract. Healthy is 200. Database unavailable is 503 with the standard
error fields and explicit overall/application/database statuses.

### Rationale

Nest/Terminus defaults do not produce the required error or health shapes. An explicit
adapter preserves framework checks without leaking their response structure. In-memory
rate limiting matches a single-process modular monolith and needs no Redis.

### Alternatives considered

- Default Nest/Terminus error bodies: rejected because they omit the specified fields.
- Unrestricted CORS: rejected by the security principle.
- Redis-backed throttling: rejected because no distributed use case exists.

### Sources

- [nestjs-pino](https://github.com/iamolegga/nestjs-pino)
- [pino-http request IDs](https://github.com/pinojs/pino-http)
- [NestJS Helmet](https://docs.nestjs.com/security/helmet)
- [NestJS CORS](https://docs.nestjs.com/security/cors)
- [NestJS rate limiting](https://docs.nestjs.com/security/rate-limiting)
- [NestJS Terminus](https://docs.nestjs.com/recipes/terminus)

## 11. Test and CI strategy

### Decision

Test public behavior at the lowest useful level:

- API unit: query mapping, configuration sanitization, error mapping, request ID, health
  mapping, seed convergence.
- API e2e: real migrated PostgreSQL, all product query cases, error shapes, docs JSON,
  Swagger UI, health 200/503, seed/uniqueness, headers/security/rate limit.
- Web integration: loading, empty, populated, initial failure, recovery, previous-data
  failure, exact retry, pagination, search, and status filter through MSW.
- CI: frozen install, lint, typecheck, migrate, test, and build with PostgreSQL 18.4.

Pin GitHub Actions to immutable commit SHAs, with comments recording their release tags.

### Rationale

The strategy covers every business rule and public route while avoiding mock-only API
confidence. A real migrated CI database ensures missing migrations cannot be hidden by
synchronization.

### Alternatives considered

- SQLite API tests: rejected because PostgreSQL-specific constraints, numeric behavior,
  and migrations would not be exercised.
- Frontend tests that mock the query hook: rejected for critical states because they would
  skip the Axios/Query integration boundary.
- CI installation without `--frozen-lockfile`: rejected because it could mutate or resolve
  a different graph.

### Sources

- [GitHub Node.js CI guide](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [GitHub Actions hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
