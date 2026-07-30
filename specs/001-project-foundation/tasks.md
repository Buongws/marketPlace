# Tasks: Initial Project Foundation

**Input**: Design documents from `/specs/001-project-foundation/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md),
[research.md](./research.md), [data-model.md](./data-model.md),
[contracts/openapi.yaml](./contracts/openapi.yaml), and
[quickstart.md](./quickstart.md)

**Tests**: Business-rule unit tests and public-API e2e tests are mandatory. Within each
story, create the required tests first and confirm they fail for the missing behavior
before implementing it.

**Organization**: Execution is grouped into setup, backend foundation, frontend
foundation, product vertical slice, integration/operational stories, consolidated
testing, CI, and documentation. User-story phases preserve direct traceability to the
approved specification.

## Checklist format

- `[P]` means the task can run in parallel after its stated phase prerequisites are met
  because it changes different files and does not depend on another incomplete task.
- `[USn]` maps a task to the corresponding specification user story.
- Every task names its exact file targets and an objective completion condition.
- Commit one task or one tightly coupled adjacent task pair at a time. Do not mix tracks
  in a commit.

---

# Track A — Setup

## Phase 1: Workspace Setup

**Purpose**: Establish the exact toolchain, workspace layout, and package graph without
introducing application behavior.

- [X] T001 Create the native pnpm workspace and exact Node/pnpm pins in `package.json`, `pnpm-workspace.yaml`, `.npmrc`, `.nvmrc`, `.node-version`, `.gitignore`, and `tsconfig.base.json`. Complete when Node `24.18.0`, pnpm `11.17.0`, `savePrefix=''`, strict TypeScript, and the `apps/*`/`packages/*` workspace boundaries are declared with no Nx or Turborepo dependency.
- [X] T002 [P] Scaffold the NestJS workspace package and exact API dependencies/scripts in `apps/api/package.json`, `apps/api/nest-cli.json`, `apps/api/tsconfig.json`, `apps/api/tsconfig.build.json`, and `apps/api/src/app.module.ts`. Complete when `pnpm --filter @marketplace/api typecheck` resolves a strict, empty NestJS application graph.
- [X] T003 [P] Scaffold the Next.js workspace package and exact web dependencies/scripts in `apps/web/package.json`, `apps/web/next.config.ts`, `apps/web/tsconfig.json`, and `apps/web/next-env.d.ts`. Complete when `pnpm --filter @marketplace/web typecheck` resolves a strict App Router project using `src/`.
- [X] T004 [P] Reserve the non-runtime contracts workspace in `packages/contracts/package.json` and `packages/contracts/README.md`. Complete when the package is private, contains no generated client or runtime exports, and neither application depends on it.
- [X] T005 Generate and commit the exact shared dependency graph in `pnpm-lock.yaml` from the manifests created in T001–T004. Complete when `pnpm install --frozen-lockfile` succeeds from the repository root and no manifest uses floating direct dependency ranges.
- [X] T006 Configure root orchestration and quality commands in `package.json` plus app lint configurations in `apps/api/eslint.config.mjs` and `apps/web/eslint.config.mjs`. Complete when root `dev`, `lint`, `typecheck`, `test`, and `build` commands address both applications using native pnpm filtering and the scaffolded lint/typecheck commands pass.

**Checkpoint**: Commit the workspace skeleton. A frozen root install, lint, and typecheck
must succeed before foundation work begins.

---

# Track B — Backend Foundation

## Phase 2: Backend Foundation

**Purpose**: Build the shared API runtime, local PostgreSQL infrastructure, and HTTP
platform facilities that block every backend story.

**Dependency**: Phase 1 complete.

- [X] T007 [P] Define PostgreSQL `18.4` local infrastructure and safe environment examples in `infra/docker/compose.yaml` and `.env.example`. Complete when Compose uses `postgres:18.4-bookworm`, a `pg_isready` health check, and named `postgres_data` mounted at `/var/lib/postgresql`, while the example contains every API/database variable and no working secret.
- [X] T008 Implement typed configuration loading and baseline Joi parsing in `apps/api/src/platform/config/configuration.ts` and `apps/api/src/platform/config/environment.schema.ts`. Complete when all variables in the plan have explicit output types, unrelated process variables are permitted, and missing database/application settings stop API bootstrap without logging their values.
- [X] T009 Configure the single Nest/CLI TypeORM DataSource with migrations and synchronization disabled in `apps/api/src/platform/database/data-source.ts` and `apps/api/src/platform/database/database.module.ts`. Complete when the CLI and Nest use the same validated settings, `synchronize` is false in every environment, and migration transaction mode is `all`.
- [X] T010 [P] Implement request-ID generation/propagation and structured secret-redacted logging in `apps/api/src/platform/http/request-id.ts` and `apps/api/src/platform/logging/logging.module.ts`. Complete when a safe incoming `X-Request-ID` is reused, an invalid/missing value produces a UUID, the response echoes the ID, and configured Pino redaction covers credentials, authorization, cookies, tokens, and payment-like fields.
- [X] T011 [P] Implement the owned API error DTO and global exception mapping in `apps/api/src/platform/http/api-error.dto.ts` and `apps/api/src/platform/http/api-exception.filter.ts`. Complete when validation, unknown route, rate-limit, and unexpected errors map to `statusCode`, `code`, `message`, `errors`, `path`, `requestId`, and `timestamp` without stacks or rejected secret values.
- [X] T012 [P] Configure Helmet, exact-origin CORS, and in-memory global throttling in `apps/api/src/platform/security/security.module.ts`. Complete when only validated origins and required methods are accepted, `X-Request-ID` is exposed, Helmet is active, and no Redis or external rate-limit store is introduced.
- [X] T013 Assemble API bootstrap, URI versioning, global validation, logging, security, Swagger routes, and graceful shutdown in `apps/api/src/main.ts` and `apps/api/src/app.module.ts`. Complete when the API starts on the validated port, uses `/api/v1`, serves `/docs` and `/docs-json`, enables `whitelist`, `forbidNonWhitelisted`, and `transform`, and closes cleanly on a shutdown signal.
- [X] T014 [P] Configure API unit/e2e test infrastructure in `apps/api/jest.config.ts`, `apps/api/test/jest-e2e.json`, `apps/api/test/setup-e2e.ts`, and `apps/api/test/fixtures/database.ts`. Complete when tests can connect to a dedicated PostgreSQL database, run migrations explicitly, clean owned rows, and never enable schema synchronization.
- [X] T015 Add explicit database lifecycle and migration orchestration scripts in `package.json` and `apps/api/package.json`. Complete when root `db:start`, `db:stop`, `db:reset`, `db:migrate`, `db:migrate:revert`, `db:migrate:show`, and `db:seed` target `infra/docker/compose.yaml`, and only `db:reset` deletes volumes.
- [X] T016 Validate the backend-foundation checkpoint using `apps/api/package.json`, `infra/docker/compose.yaml`, and `.env.example`. Complete when PostgreSQL reaches healthy status, the empty API starts, `/docs` renders under Helmet, and root lint, typecheck, test, and API production build pass.

**Checkpoint**: Commit the backend foundation. PostgreSQL and the empty versioned API must
start through root commands, and the repository must be runnable before product work.

---

# Track C — Frontend Foundation

## Phase 3: Frontend Foundation

**Purpose**: Establish the App Router, Ant Design registry, Tailwind boundary, query
provider, Axios transport, and frontend test harness.

**Dependency**: Phase 1 complete. This phase can proceed alongside Phase 2.

- [X] T017 [P] Configure Tailwind CSS 4.3 and global-only styling in `apps/web/postcss.config.mjs` and `apps/web/src/app/globals.css`. Complete when Tailwind loads through `@tailwindcss/postcss`, the stylesheet contains no component system, and no SCSS or CSS Module exists.
- [X] T018 [P] Configure the Ant Design App Router registry and stable TanStack Query client with development-only Devtools in `apps/web/src/app/providers.tsx`. Complete when `AntdRegistry`, `ConfigProvider`, Ant Design `App`, and `QueryClientProvider` compose in the correct order and Devtools is excluded from production rendering.
- [X] T019 [P] Implement validated public API-base configuration, the shared Axios instance, and typed API-error normalization in `apps/web/.env.local.example`, `apps/web/src/platform/http/environment.ts`, `apps/web/src/platform/http/axios-client.ts`, and `apps/web/src/platform/http/api-error.ts`. Complete when startup/build rejects a missing or non-absolute API URL, the local example ends in `/api/v1`, and no component imports Axios.
- [X] T020 Create the Server Component root layout and a minimal runnable route in `apps/web/src/app/layout.tsx` and `apps/web/src/app/page.tsx`. Complete when the layout imports global CSS, mounts the providers from T018, declares page metadata, and the route renders without making the whole tree a Client Component.
- [X] T021 [P] Configure Vitest, React Testing Library, jsdom, and MSW in `apps/web/vitest.config.ts`, `apps/web/test/setup.ts`, and `apps/web/test/server.ts`. Complete when a smoke component test runs through `pnpm --filter @marketplace/web test` without a live API.
- [X] T022 Validate the frontend-foundation checkpoint using `apps/web/package.json`, `apps/web/src/app/layout.tsx`, and `apps/web/src/app/page.tsx`. Complete when the web app starts on port 3000 and root lint, typecheck, test, and web production build pass without SCSS, CSS Modules, Redux, or Zustand.

**Checkpoint**: Commit the frontend foundation. The styled App Router shell entry must be
runnable independently of unfinished product UI.

---

# Track D — Product Vertical Slice

## Phase 4: User Story 2 — Persistent Local Database (Priority: P1)

**Goal**: A developer can migrate, seed, restart, recreate, and explicitly reset a local
PostgreSQL database without installing PostgreSQL on the host.

**Independent Test**: Start PostgreSQL from the root, migrate and seed it twice, restart
and non-destructively recreate the container, and confirm the same canonical products
remain; then run the explicit reset and confirm the volume data is gone.

### Required tests

- [X] T023 [US2] Write failing seed business-rule unit tests plus migration/constraint/lifecycle e2e tests in `apps/api/test/unit/seed-products.service.spec.ts` and `apps/api/test/e2e/database-lifecycle.e2e-spec.ts`. Complete when unit cases cover idempotency, canonical convergence, unrelated-row preservation, and transaction rollback; e2e cases cover migrations and SKU uniqueness with synchronization disabled; and both suites fail because the product migration/seed do not yet exist.

### Implementation

- [X] T024 [P] [US2] Define Product status and persistence ownership in `apps/api/src/modules/products/domain/product-status.ts` and `apps/api/src/modules/products/domain/product.entity.ts`. Complete when the entity explicitly types UUID, SKU, name, decimal-string price handling, currency, `ACTIVE|INACTIVE`, and timezone-aware created/updated fields with no `any`, unsafe casts, or non-null assertions.
- [X] T025 [P] [US2] Create the reversible initial product-table migration in `apps/api/src/platform/database/migrations/202607300001-create-products.ts`. Complete when `up` creates all fields, named primary/unique/check constraints and planned indexes, `down` removes every owned object, and no synchronize-generated schema is required.
- [X] T026 [US2] Implement the transactional canonical seed and at least 25 deterministic records in `apps/api/src/modules/products/application/seed-products.service.ts` and `apps/api/src/modules/products/application/canonical-products.ts`. Complete when reruns upsert by SKU, converge canonical fields, preserve unrelated rows, and commit all changes or none.
- [X] T027 [US2] Wire the repeatable seed CLI and Products persistence module in `apps/api/scripts/seed.ts`, `apps/api/src/modules/products/product.module.ts`, and `apps/api/package.json`. Complete when root `pnpm db:seed` exits successfully, closes the DataSource, returns non-zero on failure, and a second run creates no duplicate SKU.
- [X] T028 [US2] Make the database-lifecycle acceptance tests pass in `apps/api/test/e2e/database-lifecycle.e2e-spec.ts` and verify Compose persistence through `infra/docker/compose.yaml`. Complete when migration up/down, two seed runs, stop/start, non-destructive recreation, and explicit reset exhibit the specified lifecycle in a disposable acceptance Compose project/volume—not the developer volume—and API lint/typecheck/tests/build remain green.

**Checkpoint**: Commit US2. The database phase is independently demonstrable through root
commands and leaves the repository runnable.

---

## Phase 5: User Story 3 — Browse Products End to End (Priority: P1)

**Goal**: The real persisted first product page is exposed by the API and rendered by the
frontend with initial loading, empty, and populated states.

**Independent Test**: Seed PostgreSQL, open `/products`, and confirm the Ant Design table
shows exactly the records and totals returned by `GET /api/v1/products`, with no mock data
supplying displayed rows.

### Required tests

- [X] T029 [P] [US3] Write failing API e2e tests for the default product page, owned response DTO, empty database, decimal price, and response request-ID header in `apps/api/test/e2e/products-list.e2e-spec.ts`. Complete when the tests use migrated PostgreSQL and fail because `/api/v1/products` is not implemented.
- [X] T030 [P] [US3] Write failing frontend integration tests for initial loading, populated rows/totals, and empty results through MSW in `apps/web/test/integration/product-list-states.test.tsx` and `apps/web/test/fixtures/products.ts`. Complete when the tests exercise the Axios/Query boundary and fail because the product feature UI is absent.

### Implementation

- [X] T031 [P] [US3] Define explicit public Product and pagination DTOs in `apps/api/src/modules/products/api/dto/product.dto.ts` and `apps/api/src/modules/products/api/dto/paginated-products.dto.ts`. Complete when Swagger-visible DTOs match `contracts/openapi.yaml`, expose price as a decimal string, and do not expose the TypeORM entity.
- [X] T032 [US3] Implement the product repository boundary, TypeORM adapter, and default list application service in `apps/api/src/modules/products/application/product.repository.ts`, `apps/api/src/modules/products/infrastructure/typeorm-product.repository.ts`, and `apps/api/src/modules/products/application/list-products.service.ts`. Complete when the service delegates persistence, uses page 1/limit 20/default deterministic order, and maps library output to the owned `data/meta` response.
- [X] T033 [US3] Expose the documented read-only product operation in `apps/api/src/modules/products/api/product.controller.ts` and `apps/api/src/modules/products/product.module.ts`. Complete when `GET /api/v1/products` delegates entirely to the application service, returns persisted rows, and T029 passes.
- [X] T034 [P] [US3] Define frontend-owned Product contracts, normalized query keys, and the feature Axios request in `apps/web/src/features/products/types/product.ts`, `apps/web/src/features/products/api/product-query-keys.ts`, and `apps/web/src/features/products/api/product-api.ts`. Complete when only `product-api.ts` calls Axios and its response/query types match the owned API contract without importing backend or reserved-contract code.
- [X] T035 [US3] Implement the first-page TanStack Query hook in `apps/web/src/features/products/hooks/use-products-query.ts`. Complete when TanStack Query owns loading/error/data state, the key includes every normalized list input, and the hook calls only the feature API module.
- [X] T036 [US3] Implement the initial Product list states and route in `apps/web/src/features/products/components/product-list.tsx`, `apps/web/src/features/products/components/product-table.tsx`, and `apps/web/src/app/(dashboard)/products/page.tsx`. Complete when Ant Design renders loading, Empty, and populated Table states from the real hook, Server Components remain the default route boundary, and T030 passes.
- [X] T037 [US3] Verify the real product slice using `apps/api/test/e2e/products-list.e2e-spec.ts` and `apps/web/test/integration/product-list-states.test.tsx`. Complete when seeded API output and rendered rows/totals agree, network inspection shows the real endpoint, and lint, typecheck, both test suites, and both builds pass.

**Checkpoint**: Commit US3. This is the first visible database-to-browser business slice
and must remain runnable before pagination work.

---

# Track E — Integration and Operational Stories

## Phase 6: User Story 1 — Install and Start the Workspace (Priority: P1)

**Goal**: A developer can install once at the root, prepare the database explicitly, and
start both applications with one development command.

**Approved dependency correction (2026-07-30)**: Execute T056–T059 before this phase
because T038 and T040 require the live Health route. This changes execution order only;
all acceptance criteria remain unchanged.

**Independent Test**: From a clean dependency state and example environments, execute only
the documented root sequence and confirm ports 3000/3001 plus the live product flow.

### Verification and implementation

- [X] T038 [US1] Create an automated local workspace smoke verifier in `scripts/verify-workspace.mjs` and expose it through `package.json`. Complete when it waits for the web route, API docs, health route, and first real product page; reports the failing address clearly; and terminates child processes without leaving ports occupied.
- [X] T039 [US1] Align root/app development scripts for simultaneous startup in `package.json`, `apps/api/package.json`, and `apps/web/package.json`. Complete when `pnpm dev` uses native pnpm parallel filtering, does not auto-start/migrate/seed PostgreSQL, forwards shutdown to both apps, and T038 succeeds after the explicit database sequence.
- [X] T040 [US1] Validate the clean root workflow against `scripts/verify-workspace.mjs`, `.env.example`, and `apps/web/.env.local.example`. Complete when frozen install, `db:start`, `db:migrate`, `db:seed`, `dev`, and the smoke verifier succeed without changing directories or undocumented commands, and the repository remains green.

**Checkpoint**: Commit US1. Together, US1–US3 form the recommended P1 MVP.

---

## Phase 7: User Story 4 — Change Product Pages (Priority: P2)

**Goal**: Users can page, resize, search, filter, and sort through strict server-side
queries while preserving the last successful table if a later request fails.

**Independent Test**: Exercise every valid query, beyond-last page, invalid/unknown query,
page/page-size interaction, and exact failed-request retry against a multi-page seed.

### Required tests

- [X] T041 [P] [US4] Write failing unit tests for raw query-key allowlisting, page/limit boundaries, sortable fields, search/status mapping, default ordering, and pagination response mapping in `apps/api/test/unit/list-products-query.spec.ts` and `apps/api/test/unit/list-products.service.spec.ts`. Complete when all documented business-rule cases exist and fail for missing strict-query behavior.
- [X] T042 [P] [US4] Extend failing product API e2e coverage for explicit pages, page beyond end, limit 1/100, invalid 0/negative/non-numeric/101 values, unknown keys, sorting, name/SKU search, status filtering, and changed product counts between consecutive requests in `apps/api/test/e2e/products-query.e2e-spec.ts`. Complete when invalid requests assert the standard 400 envelope with no product data and the later response reflects currently committed rows/totals without a cross-request snapshot.
- [X] T043 [P] [US4] Write failing frontend tests for page changes, page-size reset to page 1, search/status reset, changed server totals, retained rows on later failure, and exact-query retry in `apps/web/test/integration/product-pagination.test.tsx`. Complete when requests and UI outcomes are asserted through MSW, the newest successful metadata replaces older totals, and tests fail for missing controls/behavior.

### Implementation

- [X] T044 [US4] Implement the strict owned query boundary in `apps/api/src/modules/products/api/dto/list-products-query.dto.ts` and `apps/api/src/modules/products/api/product-query.pipe.ts`. Complete when only `page`, `limit`, `sortBy`, `search`, and `status` are accepted, all bounds/patterns are runtime validated before `nestjs-paginate`, and unknown keys return the standard 400 error.
- [X] T045 [US4] Implement pagination, sorting, search, status filtering, beyond-end behavior, per-request current totals, and stable tie-breaking in `apps/api/src/modules/products/application/list-products.service.ts` and `apps/api/src/modules/products/infrastructure/typeorm-product.repository.ts`. Complete when each owned response uses currently committed matching rows/metadata for that request, preserves the requested page, applies `createdAt DESC, id ASC`, and T041/T042 pass.
- [X] T046 [US4] Implement server-side controls and retained-data failure behavior in `apps/web/src/features/products/components/product-filters.tsx`, `apps/web/src/features/products/components/product-table.tsx`, `apps/web/src/features/products/components/product-list.tsx`, and `apps/web/src/features/products/hooks/use-products-query.ts`. Complete when Ant Design search/status/pagination controls issue normalized queries, page-size/search/status reset page 1, previous rows remain during a failed later request, and Retry refetches the exact failed key.
- [X] T047 [US4] Verify pagination end to end with `apps/api/test/e2e/products-query.e2e-spec.ts` and `apps/web/test/integration/product-pagination.test.tsx`. Complete when every server request and rendered page matches its response metadata and all US4 unit/integration/e2e tests plus quality gates pass.

**Checkpoint**: Commit US4. Pagination is independently verifiable without relying on
documentation, health, or recovery stories.

---

## Phase 8: User Story 5 — Inspect the Public API (Priority: P2)

**Goal**: Swagger UI and OpenAPI JSON describe every public route, parameter, validation
constraint, success response, and error response.

**Independent Test**: Open `/docs`, fetch `/docs-json`, and compare every public operation
implemented at this checkpoint with `contracts/openapi.yaml`. Each later public endpoint
must add its documentation assertion in its own story tests.

### Required tests

- [X] T048 [US5] Write failing Swagger UI and OpenAPI JSON e2e contract tests in `apps/api/test/e2e/openapi.e2e-spec.ts`. Complete when tests require rendered `/docs`, `/docs-json`, the implemented versioned product path, every product query constraint, product success schema, and documented 400/429/500 errors.

### Implementation

- [X] T049 [US5] Complete Product Swagger operations and schema decorators in `apps/api/src/modules/products/api/product.controller.ts`, `apps/api/src/modules/products/api/dto/list-products-query.dto.ts`, `apps/api/src/modules/products/api/dto/product.dto.ts`, `apps/api/src/modules/products/api/dto/paginated-products.dto.ts`, and `apps/api/src/platform/http/api-error.dto.ts`. Complete when the generated Product operation, parameters, success schema, and 400/429/500 errors semantically match the Product portion of `specs/001-project-foundation/contracts/openapi.yaml` without exposing persistence entities; T058 adds Health documentation and T068 verifies final full-contract parity.
- [X] T050 [US5] Finalize Swagger document generation and Helmet compatibility in `apps/api/src/main.ts` and `apps/api/test/e2e/openapi.e2e-spec.ts`. Complete when interactive assets render in a browser, JSON is valid OpenAPI, T048 passes, and every public controller implemented through this checkpoint appears under `/api/v1`.

**Checkpoint**: Commit US5. API consumers can integrate without reading server source.

---

## Phase 9: User Story 6 — Diagnose Invalid Startup Configuration (Priority: P2)

**Goal**: Missing or malformed API/web environment configuration stops startup with
actionable, secret-safe errors.

**Independent Test**: Start each app with one missing and one malformed required setting,
then confirm the setting name and expected shape appear but its value does not.

### Required tests

- [ ] T051 [P] [US6] Write failing API unit/process-start tests for missing fields, malformed ports/origins/booleans, multi-error reporting, and credential redaction in `apps/api/test/unit/environment.schema.spec.ts` and `apps/api/test/e2e/config-startup.e2e-spec.ts`. Complete when tests fail because actionable sanitized formatting is incomplete.
- [ ] T052 [P] [US6] Write failing web environment tests for missing, relative, and incorrectly prefixed API URLs in `apps/web/test/unit/environment.test.ts`. Complete when tests assert the variable name/expected absolute `/api/v1` shape without echoing its value.

### Implementation

- [ ] T053 [US6] Implement sanitized multi-error Joi startup reporting in `apps/api/src/platform/config/environment.schema.ts` and `apps/api/src/platform/config/configuration.ts`. Complete when bootstrap stops before readiness, lists every affected variable and expected shape, allows unrelated OS variables, and never includes password/secret values or Joi value context.
- [ ] T054 [US6] Implement the frontend environment assertion and startup/build integration in `apps/web/src/platform/http/environment.ts`, `apps/web/src/platform/http/axios-client.ts`, and `apps/web/next.config.ts`. Complete when the web process fails before serving a page for missing/invalid API base configuration and T052 passes.
- [ ] T055 [US6] Verify the startup-failure matrix in `apps/api/test/e2e/config-startup.e2e-spec.ts` and `apps/web/test/unit/environment.test.ts`. Complete when both application processes fail clearly and safely for every required case while valid example environments still start and build.

**Checkpoint**: Commit US6. Valid environments remain runnable and invalid ones never
report readiness.

---

## Phase 10: User Story 7 — Verify Application Health (Priority: P2)

**Goal**: A versioned endpoint reports application and PostgreSQL availability within five
seconds using the owned healthy/503 contracts.

**Independent Test**: Call health with PostgreSQL available and unavailable; assert 200
healthy and 503 application-healthy/database-unhealthy without sensitive details.

### Required tests

- [X] T056 [P] [US7] Write failing unit tests for Terminus-result adaptation and secret-free health mapping in `apps/api/test/unit/health.service.spec.ts`. Complete when healthy and database-error mappings are fully asserted and fail because the health service is absent.
- [X] T057 [P] [US7] Write failing health e2e tests for 200/503 status, component fields, standard 503 error fields, request ID, one-second database timeout, absence of connection data, and `/docs-json` health success/error schemas in `apps/api/test/e2e/health.e2e-spec.ts`. Complete when both database states are reproducible and the tests fail because `/api/v1/health` is absent.

### Implementation

- [X] T058 [US7] Implement the Terminus application/database checks, owned response adapter, and Swagger response contracts in `apps/api/src/platform/health/health.service.ts`, `apps/api/src/platform/health/health.controller.ts`, `apps/api/src/platform/health/health.module.ts`, and `apps/api/src/app.module.ts`. Complete when 200 is returned only for two healthy components, PostgreSQL failure maps to the documented 503 envelope/statuses, generated OpenAPI contains the health operation/schemas, no connection detail escapes, and T056/T057 pass.
- [X] T059 [US7] Verify health timing and graceful database recovery in `apps/api/test/e2e/health.e2e-spec.ts`. Complete when healthy and unavailable checks both finish within five seconds, the API remains responsive while PostgreSQL is down, and the next check returns healthy after PostgreSQL recovers.

**Checkpoint**: Commit US7. Health behavior is independently callable and documented.

---

## Phase 11: User Story 8 — Use the Dashboard Shell (Priority: P2)

**Goal**: A desktop-first, responsive dashboard provides collapsible navigation, a top
header, breadcrumbs, page title, and accessible content from 360–1440 CSS pixels.

**Independent Test**: Render and navigate the shell at narrow and wide viewports, collapse
navigation, and confirm the Products route remains accessible without page-level
horizontal scrolling.

### Required tests

- [ ] T060 [US8] Write failing shell integration tests for navigation, collapse behavior, top header, breadcrumb/title, current-route indication, narrow/wide accessibility, and composed Product loading/empty/error states in `apps/web/test/integration/dashboard-shell.test.tsx`. Complete when each Product state is rendered inside the dashboard layout, remains visible and accessible without overlap or page-level horizontal scrolling, and the tests fail because the composed shell is absent.

### Implementation

- [ ] T061 [P] [US8] Implement Ant Design sidebar navigation and top header components in `apps/web/src/components/layout/sidebar.tsx` and `apps/web/src/components/layout/top-header.tsx`. Complete when the sidebar is collapsible on desktop, becomes accessible navigation on narrow screens, uses `clsx` for conditional utility classes, and introduces no custom replacement for available Ant Design controls.
- [ ] T062 [US8] Compose responsive shell state and content layout in `apps/web/src/components/layout/dashboard-shell.tsx`. Complete when navigation/header/content do not overlap, the content container prevents unintended page overflow, and only the interactive shell boundary is a Client Component.
- [ ] T063 [US8] Replace the temporary root page with dashboard routing, breadcrumb, and product page title composition in `apps/web/src/app/page.tsx`, `apps/web/src/app/(dashboard)/layout.tsx`, `apps/web/src/app/(dashboard)/page.tsx`, and `apps/web/src/app/(dashboard)/products/page.tsx`. Complete when the conflicting temporary `app/page.tsx` route is removed, `/` leads coherently to Products, the route title/breadcrumb are visible, and T060 passes.
- [ ] T064 [US8] Verify the shell at 360, 768, 1024, and 1440 CSS pixels against `apps/web/test/integration/dashboard-shell.test.tsx` and `apps/web/src/components/layout/dashboard-shell.tsx`. Complete when all destinations/content remain accessible, no unintended horizontal page scrolling occurs, and web lint/typecheck/tests/build pass.

**Checkpoint**: Commit US8. The shell remains runnable with all completed product states.

---

## Phase 12: User Story 9 — Recover from API Unavailability (Priority: P3)

**Goal**: An initial unavailable API shows a full retryable error, and successful retry
recovers without a page refresh.

**Independent Test**: Start with an MSW/network failure, restore the endpoint, choose
Retry, and confirm empty or populated content replaces the error; also retain US4's rows
for a later failure.

### Required tests

- [ ] T065 [US9] Write failing frontend recovery tests for initial network failure, stopped loading, user-safe full error, retry without refresh, empty/populated recovery, and retained-data regression in `apps/web/test/integration/product-recovery.test.tsx`. Complete when exact request counts/parameters are asserted and tests fail for missing full-error recovery behavior.

### Implementation

- [ ] T066 [US9] Implement initial unavailable and recovery presentation in `apps/web/src/features/products/components/product-list.tsx` and `apps/web/src/features/products/hooks/use-products-query.ts`. Complete when Ant Design `Result`/`Alert` distinguishes initial and later failures, loading always terminates, Retry refetches without page reload, and no raw server/transport detail is shown.
- [ ] T067 [US9] Verify unavailable-to-recovered behavior in `apps/web/test/integration/product-recovery.test.tsx` without weakening `apps/web/test/integration/product-pagination.test.tsx`. Complete when initial and retained-data paths pass together and the web production build remains green.

**Checkpoint**: Commit US9. Every specified frontend server-state path is reproducible.

---

# Track F — Consolidated Testing and Quality Gates

## Phase 13: Cross-Cutting Verification

**Purpose**: Close platform-level coverage that spans multiple stories and enforce the
constitution before CI.

**Dependency**: All selected user-story phases complete.

- [ ] T068 [P] Add API e2e coverage for request-ID correlation, standard 404/429/500 envelopes, Helmet headers, accepted/rejected CORS origins, Swagger rendering, final `/docs-json` product/health contract parity, and graceful application close in `apps/api/test/e2e/http-platform.e2e-spec.ts`. Complete when each platform contract is asserted through the running Express adapter and the suite passes without leaking secrets.
- [ ] T069 [P] Add API unit coverage for request-ID validation, exception-code mapping, redaction configuration, and controller-to-service delegation in `apps/api/test/unit/request-id.spec.ts`, `apps/api/test/unit/api-exception.filter.spec.ts`, `apps/api/test/unit/logging.module.spec.ts`, and `apps/api/test/unit/product.controller.spec.ts`. Complete when every platform/business boundary has focused passing tests and controllers contain no business logic.
- [ ] T070 Strengthen architecture/type-safety lint rules in `apps/api/eslint.config.mjs` and `apps/web/eslint.config.mjs`. Complete when lint rejects explicit `any`, non-null assertions, unsafe assignments/casts, direct Axios imports from product components, backend persistence imports in controllers, SCSS/CSS Modules, and app imports from `packages/contracts`.
- [ ] T071 Run and repair the complete local quality sequence defined by `package.json`, `apps/api/package.json`, and `apps/web/package.json`. Complete when frozen install, migration status, lint, strict typecheck, all unit/integration/e2e tests, and both production builds pass consecutively with no pending migration, dead dependency, or disabled required test.

**Checkpoint**: Commit testing/quality changes separately from CI and documentation.

---

# Track G — Continuous Integration

## Phase 14: CI

**Purpose**: Reproduce all mandatory gates in GitHub Actions using the exact toolchain and
PostgreSQL version.

- [ ] T072 Create the deterministic quality workflow in `.github/workflows/quality.yml`. Complete when it uses read-only contents permission, a timeout, immutable action SHAs with release-tag comments, Node `24.18.0`, pnpm from `packageManager`, `postgres:18.4-bookworm` with health check, frozen install, migrations, lint, typecheck, tests, and builds.
- [ ] T073 Validate CI/local parity in `.github/workflows/quality.yml`, `.env.example`, and `package.json`. Complete when the workflow's environment matches validated variable names, the exact documented command sequence passes locally against a fresh CI-style database, and no deployment, cache service, queue, or secret application credential is introduced.

**Checkpoint**: Commit CI only after the equivalent local sequence is green.

---

# Track H — Documentation and Final Validation

## Phase 15: Documentation

**Purpose**: Make clean-clone operation, architecture decisions, and acceptance
verification self-contained.

- [ ] T074 Record the modular-monolith pnpm workspace decision in `docs/adr/0001-modular-monolith-pnpm-workspace.md`. Complete when the ADR states context, accepted structure/boundaries, native pnpm orchestration, exact-lockfile policy, consequences, and explicit deferral of distributed patterns and generated clients.
- [ ] T075 Write root setup and operations documentation in `README.md`. Complete when it covers prerequisites, exact environment files, root install, database start/migrate/seed/dev sequence, persistence/recreation/reset warning, ports, docs/JSON/health/product verification, test/build commands, a timestamped setup-duration procedure that excludes dependency-download time, and troubleshooting for ports, configuration, CORS, migrations, empty seed, and Swagger styles.
- [ ] T076 Reconcile implemented behavior with `specs/001-project-foundation/quickstart.md`, `specs/001-project-foundation/contracts/openapi.yaml`, `specs/001-project-foundation/data-model.md`, and `specs/001-project-foundation/plan.md`. Complete when the runnable commands and generated `/docs-json` semantics match the artifacts, known trade-offs remain accurate, and any observable implementation change is first reflected in `spec.md`.
- [ ] T077 Execute the clean-clone acceptance flow documented in `README.md` and `specs/001-project-foundation/quickstart.md`, then remove unused dependencies from `package.json`, `apps/api/package.json`, `apps/web/package.json`, and `pnpm-lock.yaml`. Complete when start/end timestamps and separately recorded dependency-download duration prove effective setup time is at most 15 minutes, SC-002–SC-010 are evidenced individually, reset/recovery paths are verified, frozen install and every root quality gate pass, and the repository is left runnable.

**Final checkpoint**: Commit documentation and any lockfile cleanup separately. The
feature is implementation-ready only when all selected tasks and checkpoints are green.

---

## Dependencies and Execution Order

### Track dependencies

```text
Track A Setup
├── Track B Backend Foundation ──> US2 Database ──> US3 Products
└── Track C Frontend Foundation ─────────────────> US3 Products

US2 + US3 + both foundations ──> US1 Workspace Integration (P1 MVP)
US3 ──> US4 Pagination ──> US9 Recovery
Backend Foundation ──> US5 Docs
Backend Foundation ──> US6 Configuration
Backend Foundation + US2 ──> US7 Health
Frontend Foundation ──> US8 Dashboard Shell

Selected stories ──> Cross-Cutting Testing ──> CI ──> Documentation/Final Validation
```

### User-story dependencies

- **US2 (P1)** starts after Backend Foundation and supplies the migrated/seeded Product
  data required by US1 and US3.
- **US3 (P1)** starts after US2 plus both foundations and supplies the real vertical slice.
- **US1 (P1)** is verified after US2/US3 because its clean startup proof includes a real
  migrated, seeded frontend-to-backend product request.
- **US4 (P2)** extends US3 but is independently verified through its strict query and UI
  interaction tests.
- **US5 (P2)** documents the Product surface after US3. US7 adds Health documentation, and
  T068 performs final full-contract parity after both public surfaces exist.
- **US6 (P2)** can run after both foundations and does not depend on product UI behavior.
- **US7 (P2)** can run after Backend Foundation and US2's database connection/migration.
- **US8 (P2)** can run after Frontend Foundation and can proceed alongside backend-only
  US5–US7.
- **US9 (P3)** builds on US3/US4 query state and can proceed alongside US5–US8 once those
  product prerequisites are complete.

### Within every story

1. Write required tests and confirm they fail for the missing behavior.
2. Implement domain/data contracts before services.
3. Implement services before controllers or feature UI composition.
4. Run the story's focused tests, then root lint/typecheck/test/build.
5. Commit only after the story checkpoint leaves both applications runnable.

---

## Parallel Execution Opportunities

### Setup and foundations

```text
After T001:
  T002 API scaffold
  T003 Web scaffold
  T004 Contracts reservation

After Phase 1:
  Track B Backend Foundation
  Track C Frontend Foundation

Within Backend Foundation after T008:
  T010 Request IDs/logging
  T011 Error mapping
  T012 Security
  T014 Test harness
```

### Product vertical slice

```text
US2 after T023:
  T024 Product entity/status
  T025 Product migration

US3 test-first:
  T029 API list e2e tests
  T030 Frontend list-state tests

US3 implementation after contracts are clear:
  T031 API response DTOs
  T034 Frontend-owned contracts/API/query keys
```

### Integration stories

```text
After US3:
  US4 Pagination
  US5 OpenAPI completion
  US6 Startup diagnostics
  US8 Dashboard shell

After US2:
  US7 Health

US4 test-first:
  T041 API unit tests
  T042 API e2e tests
  T043 Frontend pagination tests

US6 test-first:
  T051 API configuration tests
  T052 Web configuration tests

US7 test-first:
  T056 Health unit tests
  T057 Health e2e tests
```

Do not parallelize tasks that edit the same file, even if their surrounding stories can
otherwise proceed in parallel. Rebase and rerun the affected phase checkpoint before
merging parallel work.

---

## Implementation Strategy

### Recommended MVP

The smallest honest MVP is the complete P1 slice:

1. Track A — Setup
2. Track B — Backend Foundation
3. Track C — Frontend Foundation
4. US2 — Persistent database/migration/seed
5. US3 — Real product browse slice
6. US1 — Clean root startup and communication verification

Stop after T040 and validate the clean workflow. This MVP proves the repository,
frontend, backend, persistent database, and real data path work together without pulling
P2/P3 behavior forward.

### Incremental delivery

1. Complete and commit one foundation checkpoint at a time.
2. Complete US2, then US3, then US1 to establish the P1 MVP.
3. Add US4 and rerun the entire P1 slice.
4. Add independently testable US5–US8 in dependency-safe parallel branches.
5. Add US9 after product query-state behavior is stable.
6. Finish cross-cutting tests, CI, and documentation; then run the clean-clone flow.

### Scope guard

Tasks in this file must not introduce authentication, order processing, microservices,
Redis, brokers, queues, CQRS, deployment automation, or generated API clients. Any such
need requires a separate approved specification and plan.
