# Implementation Plan: Initial Project Foundation

**Branch**: `001-project-foundation` | **Date**: 2026-07-30 |
**Spec**: [spec.md](./spec.md)

**Input**: Feature specification from
`/specs/001-project-foundation/spec.md`

## Summary

Create a native pnpm workspace containing a Next.js dashboard, a NestJS modular-monolith
API, and an exact-version PostgreSQL container. The first vertical slice persists and
seeds products, exposes strictly validated and documented product and health endpoints,
and renders the real product endpoint through a responsive Ant Design table with complete
loading, empty, error, retained-data, and retry behavior.

The implementation deliberately uses no workspace orchestrator, generated API client,
authentication, distributed infrastructure, or speculative shared abstractions. Database
startup, migration, and seeding remain explicit root operations; one subsequent root
command runs both applications.

## Technical Context

**Language/Version**: Node.js `24.18.0` LTS; TypeScript strict mode; pnpm `11.17.0`

**Primary Dependencies**:

- Web: Next.js `16.2.x` (pin the current stable patch, baseline `16.2.12`), React
  `19.2.x` supported by Next.js, Ant Design `6.5.x`, `@ant-design/nextjs-registry`,
  Tailwind CSS `4.3.x`, Axios, TanStack Query and Devtools `5.x`, `clsx`, and
  focused `lodash-es` imports.
- API: NestJS `11.1.x` with Express, `@nestjs/config` with Joi, TypeORM `1.1.x` with
  `pg`, `nestjs-paginate` `15.x`, `class-validator`, `class-transformer`,
  `@nestjs/swagger`, `nestjs-pino`, Helmet, `@nestjs/throttler`, and Terminus.
- Dependency manifests use exact direct versions and `savePrefix: ''`; the committed
  shared `pnpm-lock.yaml` pins the complete installed graph. Version upgrades are
  deliberate lockfile changes.

Planned exact primary manifest pins, verified on the planning date:

| Package family | Exact baseline |
|----------------|----------------|
| Next.js / React / React DOM | `16.2.12` / `19.2.8` / `19.2.8` |
| Ant Design / Next.js registry | `6.5.2` / `1.3.0` |
| Tailwind CSS / Tailwind PostCSS | `4.3.3` / `4.3.3` |
| TanStack Query / Devtools | `5.101.4` / `5.101.4` |
| Axios / clsx / lodash-es | `1.19.0` / `2.1.1` / `4.18.1` |
| Nest core/common/platform/testing | `11.1.28` |
| Nest config / Swagger / TypeORM integration | `4.0.4` / `11.4.6` / `11.0.3` |
| TypeORM / pg / nestjs-paginate | `1.1.0` / `8.22.0` / `15.0.1` |
| Terminus / Throttler | `11.1.1` / `6.5.0` |
| nestjs-pino / pino / pino-http | `4.6.1` / `10.3.1` / `11.0.0` |
| Joi / class-validator / class-transformer / Helmet | `18.2.3` / `0.15.1` / `0.5.1` / `8.3.0` |

**Storage**: PostgreSQL `18.4` in `postgres:18.4-bookworm`; TypeORM migrations with
`synchronize: false` in development, test, and production configuration

**Testing**: Jest and Supertest for API unit/e2e tests against migrated PostgreSQL;
Vitest, React Testing Library, and MSW for web component/integration tests

**Target Platform**: macOS or Linux development host with Docker Compose; current
evergreen browsers from 360 through 1440 CSS pixels; Ubuntu GitHub Actions runner

**Project Type**: pnpm workspace web application plus modular-monolith API; no Nx or
Turborepo

**Performance Goals**: documented clean-clone setup within 15 minutes excluding downloads;
healthy and database-unavailable health results within 5 seconds; responsive product-list
interactions without full-page navigation

**Constraints**: explicit database lifecycle; exact lockfile; no authentication,
microservices, brokers, queues, Redis, CQRS, generated clients, Redux, Zustand, SCSS, or
CSS Modules; public endpoints under `/api/v1`; Swagger UI at `/docs`; OpenAPI JSON at
`/docs-json`

**Scale/Scope**: one dashboard route, one read-only product capability, one health
capability, at least 25 deterministic seed records, and one local PostgreSQL instance

## Constitution Check

*GATE: Passed before Phase 0 research and re-checked after Phase 1 design.*

| Gate | Result | Design evidence |
|------|--------|-----------------|
| Artifact readiness | PASS | The specification contains prioritized scenarios, acceptance criteria, measurable outcomes, edge cases, and known trade-offs. Implementation remains blocked until `tasks.md` is generated and approved. |
| Architecture | PASS | Products owns its domain, application, persistence, and API layers inside one NestJS process. Platform facilities are infrastructure, not business modules. No distributed pattern is introduced. |
| Type and input safety | PASS | Shared strict TypeScript configuration, explicit exported types, DTO validation, strict query-key validation, and runtime environment validation are required. `any`, unsafe casts, non-null assertions, and duplicate boundary types are prohibited. |
| Frontend discipline | PASS | Ant Design is the component system; Tailwind is limited to layout/spacing/responsiveness; `clsx` and focused `lodash-es` imports follow their governed roles. Axios is isolated in the product API module and TanStack Query owns server state. |
| API quality | PASS | `/api/v1/products` and `/api/v1/health` are represented in the OpenAPI contract. Controllers map HTTP concerns only. Owned DTOs define pagination and the standard request-ID error envelope. |
| Data safety | PASS | PostgreSQL 18.4, a reversible TypeORM migration, `synchronize: false`, transactional idempotent seed behavior, a UUID primary key, and a named unique SKU constraint are designed. |
| Security | PASS | Strict property whitelisting, Helmet, exact-origin CORS, in-memory global rate limiting, Joi configuration validation, secret-free examples, and log redaction are included. |
| Testing | PASS | Product rules have unit coverage; every public route and error contract has e2e coverage; critical UI states have integration coverage; root lint, typecheck, test, and build gates cover both apps. |
| Operations and documentation | PASS | Pino structured request logs, validated/echoed request IDs, app/database health, README procedures, a quickstart, and an ADR for the initial architecture/toolchain are planned. |

### Post-design re-check

Phase 1 introduces no constitutional exceptions. The plan retains `currency` from the
approved specification and adds the explicitly requested `status` and `updatedAt` fields;
the specification was updated so observable search, filter, table, and product-contract
behavior remains spec-driven. `packages/contracts` is reserved only and does not duplicate
or generate types in this feature.

## Project Structure

### Documentation (this feature)

```text
specs/001-project-foundation/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── openapi.yaml
└── tasks.md                 # generated later by /speckit-tasks
```

### Source Code (repository root)

```text
.
├── .github/
│   └── workflows/
│       └── quality.yml
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── platform/
│   │   │   │   ├── config/
│   │   │   │   │   ├── configuration.ts
│   │   │   │   │   └── environment.schema.ts
│   │   │   │   ├── database/
│   │   │   │   │   ├── data-source.ts
│   │   │   │   │   └── migrations/
│   │   │   │   │       └── TIMESTAMP-create-products.ts
│   │   │   │   ├── health/
│   │   │   │   │   ├── health.controller.ts
│   │   │   │   │   ├── health.module.ts
│   │   │   │   │   └── health.service.ts
│   │   │   │   ├── http/
│   │   │   │   │   ├── api-error.dto.ts
│   │   │   │   │   ├── api-exception.filter.ts
│   │   │   │   │   └── request-id.ts
│   │   │   │   ├── logging/
│   │   │   │   │   └── logging.module.ts
│   │   │   │   └── security/
│   │   │   │       └── security.module.ts
│   │   │   └── modules/
│   │   │       └── products/
│   │   │           ├── product.module.ts
│   │   │           ├── domain/
│   │   │           │   ├── product.entity.ts
│   │   │           │   └── product-status.ts
│   │   │           ├── application/
│   │   │           │   ├── list-products.service.ts
│   │   │           │   └── seed-products.service.ts
│   │   │           ├── infrastructure/
│   │   │           │   └── typeorm-product.repository.ts
│   │   │           └── api/
│   │   │               ├── product.controller.ts
│   │   │               └── dto/
│   │   │                   ├── list-products-query.dto.ts
│   │   │                   ├── paginated-products.dto.ts
│   │   │                   └── product.dto.ts
│   │   ├── test/
│   │   │   ├── unit/
│   │   │   └── e2e/
│   │   ├── scripts/
│   │   │   └── seed.ts
│   │   └── package.json
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   │   ├── globals.css
│       │   │   ├── layout.tsx
│       │   │   ├── providers.tsx
│       │   │   └── (dashboard)/
│       │   │       ├── layout.tsx
│       │   │       ├── page.tsx
│       │   │       └── products/
│       │   │           └── page.tsx
│       │   ├── components/
│       │   │   └── layout/
│       │   │       ├── dashboard-shell.tsx
│       │   │       ├── sidebar.tsx
│       │   │       └── top-header.tsx
│       │   ├── platform/
│       │   │   └── http/
│       │   │       ├── api-error.ts
│       │   │       └── axios-client.ts
│       │   └── features/
│       │       └── products/
│       │           ├── api/
│       │           │   ├── product-api.ts
│       │           │   └── product-query-keys.ts
│       │           ├── components/
│       │           │   ├── product-filters.tsx
│       │           │   ├── product-list.tsx
│       │           │   └── product-table.tsx
│       │           ├── hooks/
│       │           │   └── use-products-query.ts
│       │           └── types/
│       │               └── product.ts
│       ├── test/
│       │   ├── fixtures/
│       │   └── integration/
│       ├── postcss.config.mjs
│       └── package.json
├── packages/
│   └── contracts/
│       ├── README.md        # reservation only; no generated client or runtime code
│       └── package.json
├── infra/
│   └── docker/
│       └── compose.yaml
├── docs/
│   └── adr/
│       └── 0001-modular-monolith-pnpm-workspace.md
├── .env.example
├── .gitignore
├── .node-version
├── .nvmrc
├── .npmrc
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── README.md
```

**Structure Decision**: The root owns toolchain orchestration only. `apps/api` owns the
server process; its Products module is the sole owner of product rules, persistence, and
HTTP mapping. Platform code may provide configuration, database, logging, security,
health, and HTTP primitives but cannot import Products internals. `apps/web` owns
presentation; `features/products` owns product transport, query keys, hooks, types, and UI.
Route files compose feature entry points but do not implement transport. No application
imports `packages/contracts` during this feature.

## Dependency Boundaries

- `apps/api/modules/products/api` depends on product application services and DTO mapping,
  never directly on TypeORM repositories.
- `apps/api/modules/products/application` depends on a product repository interface and
  domain types; the infrastructure adapter implements that interface.
- Product domain code does not import NestJS HTTP, Swagger, logging, or frontend code.
- Platform code contains cross-cutting technical facilities only and must not accumulate
  product or future order rules.
- `apps/web/app` composes Server Components by default. Only providers, the collapsible
  shell controls, filters, retry behavior, and interactive table cross a `'use client'`
  boundary.
- Product components call `useProductsQuery`; the hook calls the feature API module; only
  that API module calls the shared Axios instance.
- Product query keys follow
  `['products', 'list', { page, limit, sortBy, search, status }]` with normalized values.
- Web and API types remain locally owned for now. The OpenAPI document is the contract;
  contract generation is deferred explicitly.

## Environment Variables

The repository commits `.env.example` and `apps/web/.env.local.example`, ignores real
environment files, and validates before readiness. Nest loads the root `.env` for local
commands. Next loads only its app-local public environment file.

| Variable | Owner | Requirement and validation |
|----------|-------|----------------------------|
| `NODE_ENV` | API | Required enum: `development`, `test`, or `production` |
| `API_PORT` | API | Required integer TCP port; local example `3001` |
| `CORS_ORIGINS` | API | Required comma-separated absolute HTTP(S) origins; local example only `http://localhost:3000` |
| `DATABASE_HOST` | API | Required non-empty hostname; local example `127.0.0.1` |
| `DATABASE_PORT` | API | Required integer TCP port |
| `DATABASE_NAME` | API/Compose | Required PostgreSQL identifier |
| `DATABASE_USER` | API/Compose | Required non-empty user |
| `DATABASE_PASSWORD` | API/Compose | Required non-empty secret; never logged |
| `DATABASE_SSL` | API | Validated boolean; local default `false` |
| `POSTGRES_HOST_PORT` | Compose | Integer host port; local default `5432` |
| `LOG_LEVEL` | API | Valid Pino level; local default `info` |
| `RATE_LIMIT_TTL_MS` | API | Positive integer; default `60000` |
| `RATE_LIMIT_LIMIT` | API | Positive integer; default `100` |
| `NEXT_PUBLIC_API_BASE_URL` | Web | Required absolute URL ending in `/api/v1`; local example `http://localhost:3001/api/v1` |

Joi uses `abortEarly: false` so all invalid names are reported and permits unrelated
process variables. Error rendering strips values and Joi context for credential/secret
keys. `/api`, version `1`, `/docs`, and `/docs-json` are fixed code contracts, not
environment configuration.

## API and Data Contracts

The normative API design is
[contracts/openapi.yaml](./contracts/openapi.yaml). The server-generated `/docs-json`
document must match it semantically and is verified in e2e tests.

- `GET /api/v1/products` accepts only `page`, `limit`, `sortBy`, `search`, and `status`.
  Defaults are page `1`, limit `20`, and `createdAt:DESC` with `id:ASC` as the stable
  tie-breaker. Valid limits are 1 through 100. Sorting permits `name`, `sku`, `price`,
  `status`, `createdAt`, and `updatedAt`. Search matches name or SKU case-insensitively;
  status is exact `ACTIVE` or `INACTIVE`. Unknown keys and malformed values return 400.
- The public response is owned by the application:
  `{ data: Product[], meta: { currentPage, pageSize, totalItems, totalPages } }`.
  `nestjs-paginate` remains an implementation detail. A page beyond the end returns empty
  `data`, the requested `currentPage`, and accurate totals. Each response derives rows and
  metadata from the currently committed matching data for that request; separate page
  requests have no shared snapshot guarantee.
- Product uses UUID `id`, string `sku` and `name`, decimal-string `price`, ISO 4217
  `currency` (`USD` in seed data), `ACTIVE | INACTIVE` status, and ISO timestamps
  `createdAt` and `updatedAt`. Returning price as a decimal string avoids JavaScript
  binary-float loss.
- Every API error, including validation, unknown routes, rate limiting, and internal
  errors, returns
  `{ statusCode, code, message, errors, path, requestId, timestamp }`.
- `GET /api/v1/health` returns 200 only when application and database are healthy. When
  PostgreSQL is unavailable it returns 503 with the standard error fields plus
  non-sensitive `overall`, `application`, and `database` component statuses.

## Operational Design

**Request Correlation & Structured Logging**: Configure `nestjs-pino` before request
handling with `bufferLogs: true`. Accept an incoming `X-Request-ID` only when it matches
the documented safe format; otherwise generate a UUID. Echo it in the response and use it
in the global exception filter and request-scoped logs. Redact authorization, cookie,
password, database credential, token, and payment-like fields. Log request method, route,
status, duration, and safe exception context; never log bodies by default.

**Health & Availability**: Terminus performs an application indicator plus a PostgreSQL
ping with a one-second timeout. An adapter maps Terminus output to the owned 200/503
contract, so the default Terminus body cannot leak connection data or bypass the standard
error envelope. Enable Nest graceful shutdown hooks and verify active HTTP and TypeORM
resources close on SIGTERM.

**Security Controls**: Install Helmet before routes, restrict CORS to validated exact
origins and required GET/OPTIONS behavior, expose only `X-Request-ID`, and use the global
Throttler guard with in-memory storage. The global ValidationPipe enables `whitelist`,
`forbidNonWhitelisted`, and `transform`. The product query boundary performs a separate
allowlist check before mapping to `nestjs-paginate`. Swagger documents 400, 429, 500, and
503 responses. Swagger UI rendering is tested with the configured Helmet policy.

**Migration & Invariant Strategy**: One TypeORM DataSource serves both Nest and CLI.
Migration transactions use `all`; `synchronize` is always false. The initial reversible
migration creates a UUID primary key, named unique SKU constraint, `numeric(12,2)` price,
three-letter currency, constrained status, and timezone-aware created/updated timestamps,
plus indexes supporting default order and status/search access. Rollback drops the table
and its owned type/constraints. The seed command runs in one transaction and upserts at
least 25 fixed records by SKU, converging canonical fields without deleting user-added
rows or creating duplicates.

**Database Lifecycle**: Compose uses `postgres:18.4-bookworm`, a `pg_isready` health check,
and a named volume mounted at `/var/lib/postgresql`, the PostgreSQL 18 image volume root.
`db:stop` and documented non-destructive recreation omit `--volumes`; only the clearly
named `db:reset` uses `down --volumes`.

**Test Strategy**:

- API unit tests cover environment error sanitization, pagination mapping/defaults,
  product query allowlisting, deterministic sorting, error-code mapping, request-ID
  handling, health-result mapping, and idempotent seed behavior including canonical
  convergence, unrelated-row preservation, and transaction rollback.
- API e2e tests use PostgreSQL with migrations, never synchronization. They cover default
  and explicit pagination, beyond-end pages, limits, sorting, name/SKU search, status
  filtering, count changes between consecutive requests, unknown/malformed query
  rejection, response/error schemas, seed reruns and SKU uniqueness, health 200/503,
  Swagger UI/JSON coverage, request ID correlation, Helmet, CORS, 429 behavior, and
  graceful close.
- Web integration tests use MSW at the transport boundary to cover initial loading,
  populated, empty, initial unavailable, retry recovery, page/page-size requests,
  page-size reset to page 1, search, status filter, and retaining last successful rows
  while a failed later request is retried with the exact query. Dashboard-shell tests
  compose loading, empty, and error product states inside the responsive layout.
- Root `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` recurse through both
  applications and fail on any workspace failure. CI installs with
  `pnpm install --frozen-lockfile`, starts PostgreSQL 18.4, runs migrations, and executes
  those gates.

**Documentation & ADR Impact**: Create the root README with prerequisites, exact
environment preparation, root-only setup and verification commands, database persistence
and explicit reset, migration/seed commands, ports, docs/health/product URLs, tests,
builds, a timed clean-clone procedure that excludes dependency-download duration, and
port/config/database troubleshooting. Record
`docs/adr/0001-modular-monolith-pnpm-workspace.md` for the pnpm modular-monolith layout,
native orchestration, and deferred contract generation. No other ADR is needed because
the remaining choices implement the constitution and approved scope directly.

## Root Commands and Implementation Sequence

Root scripts:

```text
pnpm db:start
pnpm db:migrate
pnpm db:seed
pnpm dev
pnpm db:stop
pnpm db:reset
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Implementation proceeds in dependency order, and every task must end runnable:

1. Create root workspace, exact Node/pnpm pins, strict shared TypeScript configuration,
   exact dependency policy, workspace boundaries, and committed lockfile.
2. Add environment examples and fail-fast API/web validation without printing values.
3. Add PostgreSQL 18.4 Compose infrastructure, named volume, health check, and explicit
   root lifecycle scripts; verify persistence and reset behavior.
4. Scaffold the NestJS and Next.js applications; configure App Router, `src`, Ant Design
   registry, Tailwind, root parallel development, and basic readiness.
5. Add the shared TypeORM DataSource, reversible product migration, migration scripts,
   deterministic transactional seed, and database lifecycle tests.
6. Implement request ID/logging, error filter, validation, versioning, Swagger, security,
   rate limiting, health, and graceful shutdown.
7. Implement Products domain/application/infrastructure/API layers and the strict owned
   product query/response contract.
8. Implement web providers and the responsive dashboard shell, keeping Server Components
   as the default boundary.
9. Implement the feature API module, query keys/hook, filters, Ant Design table, pagination,
   and all loading/empty/error/retained-data/retry states.
10. Add complete API unit/e2e and web integration tests, then CI with frozen installation,
    migrations, lint, typecheck, tests, and builds.
11. Add README and ADR, run the quickstart from a clean database, exercise destructive and
    non-destructive lifecycle paths, and run all quality gates.

## Complexity Tracking

No constitution-permitted complexity is introduced. The modular monolith, native pnpm
workspace orchestration, in-process rate-limit store, and direct HTTP/database flow are
the simplest designs that meet the approved acceptance criteria.
