# Manual Verification: Remove Automated Tests

Run this guide from the repository root once before cleanup and once after cleanup. It is
a human-executed validation guide, not an automated test workflow. Save terminal output,
screenshots, and notes under a reviewer-selected evidence directory outside committed
secrets and generated application folders.

The 30-minute target starts when the local services are ready and applies to the
post-service scenarios. Dependency download and production-build time are recorded
separately.

## Safety and prerequisites

Required:

- Node.js `24.18.0`
- Corepack-enabled pnpm `11.17.0`
- Docker Engine with Docker Compose v2
- A current browser with responsive mode and network inspection
- `curl` and `rg`

Use only a disposable local database. Confirm `.env` does not point at shared or
production infrastructure before migration, seed, stop, or start commands. Do not run
`pnpm db:reset` or `pnpm db:migrate:revert`; they can destroy local data. Do not overwrite
an existing `.env` or `apps/web/.env.local`.

Create missing local configuration only:

```bash
test -f .env || cp .env.example .env
test -f apps/web/.env.local || cp apps/web/.env.local.example apps/web/.env.local
corepack enable
corepack pnpm install --frozen-lockfile
```

## Evidence header

Create one record for each phase.

| Field | Value |
|-------|-------|
| Revision | |
| Phase | `before` / `after` |
| Verifier and timezone | |
| OS and browser | |
| Node / pnpm / Docker versions | |
| Environment profile names (no secrets) | |
| Dependency install duration | |
| Build duration | |
| Services ready at | |
| Manual flow completed at | |

For every scenario below, record its ID, expected result, observed result, evidence path,
and `PASS` or `FAIL`.

## Acceptance traceability

| Specification coverage | Manual evidence |
|------------------------|-----------------|
| US1-AS1, FR-001, SC-001 | MV-RESIDUE source inventory |
| US1-AS2, FR-002, FR-007, SC-001 | MV-RESIDUE environment/config review and MV-CONFIG |
| US1-AS3, FR-003, FR-004, FR-005, SC-002, SC-003 | MV-RESIDUE manifest, direct graph, and regenerated lock review |
| US1-AS4, FR-006, SC-002 | MV-RESIDUE delivery/current-guidance review |
| US2-AS1, FR-008, SC-004, SC-005 | Before/after MV-API, MV-ERROR, MV-WEB, and MV-RECOVERY |
| US2-AS2, FR-007, FR-008 | Normal startup and MV-CONFIG |
| US2-AS3, FR-009 | MV-DB |
| US2-AS4, FR-010, SC-008 | MV-RESIDUE classified-preservation review |
| US3-AS1, FR-011, FR-014, FR-015 | This complete guide and MV-RESIDUE scope/exclusions |
| US3-AS2, FR-012, SC-007 | Evidence header, per-scenario results, and 30-minute timestamps |
| US3-AS3, FR-013, SC-006 | Lint, typecheck, and production-build exit codes |

## 1. Quality gates and local startup

Run quality gates before development processes so the Next.js build and development
server do not compete for `.next`:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

All commands must exit `0` and neither application may invoke an automated-test command.
Record the three exit codes.

Prepare and run the normal local environment:

```bash
pnpm db:start
pnpm db:migrate
pnpm db:seed
corepack pnpm --filter @marketplace/api dev
```

In a second terminal:

```bash
corepack pnpm --filter @marketplace/web dev
```

Expected addresses:

| Surface | Address |
|---------|---------|
| Products UI | `http://localhost:3000/products` |
| Health | `http://localhost:3001/api/v1/health` |
| Products API | `http://localhost:3001/api/v1/products` |
| Swagger UI | `http://localhost:3001/docs` |
| OpenAPI JSON | `http://localhost:3001/docs-json` |

Record the services-ready timestamp.

## 2. API, health, and public contracts (MV-API, target 5 minutes)

```bash
curl -i -H 'X-Request-ID: manual-health' \
  http://localhost:3001/api/v1/health
curl -i 'http://localhost:3001/api/v1/products?page=1&limit=20'
curl -i 'http://localhost:3001/api/v1/products?page=2&limit=10&sortBy=name:ASC'
curl -i 'http://localhost:3001/api/v1/products?search=TRAIN-001'
curl -i 'http://localhost:3001/api/v1/products?status=INACTIVE'
curl -i http://localhost:3001/docs-json
```

Expected:

- Health is HTTP 200, application/database/overall state is healthy, and the response
  returns `manual-health` as the request ID.
- Page 1 contains 20 rows with pagination metadata for 25 canonical products and two
  total pages.
- Page 2 with limit 10 contains the correct second page and deterministic name ordering.
- `TRAIN-001` finds the matching SKU; inactive filtering returns two products.
- Swagger UI displays Health and Products. OpenAPI JSON is 3.1 and includes both
  versioned paths.

## 3. Validation errors (MV-ERROR, target 3 minutes)

Use `curl -i`, not `--fail`, so response bodies remain visible:

```bash
curl -i 'http://localhost:3001/api/v1/products?page=0'
curl -i 'http://localhost:3001/api/v1/products?limit=101'
curl -i 'http://localhost:3001/api/v1/products?unknown=value'
```

Each response must be HTTP 400 with the standard envelope: `VALIDATION_ERROR`, an
`errors` collection, request path, request ID, and timestamp. No secret or rejected value
may be logged as sensitive data.

## 4. Frontend behavior (MV-WEB, target 7 minutes)

1. Open `http://localhost:3000/products` and confirm loading becomes a populated Ant
   Design table.
2. Change page and confirm the browser requests that server-side page.
3. Change page size and confirm the request resets to page 1.
4. Search for `TRAIN-001`, filter by inactive status, and change sorting.
5. At 360 CSS pixels, confirm navigation and page content remain accessible without
   page-level horizontal scrolling. The table's own horizontal scroll is acceptable.

Capture the UI and relevant Network query parameters.

## 5. API interruption and recovery (MV-RECOVERY, target 5 minutes)

Use the browser's Network panel to switch between Offline and Online. This verifies the
same client-side failure/recovery behavior without repeatedly stopping local services.

1. Switch Offline and reload Products with no usable cached result. Confirm the initial
   error state says products are unavailable and offers Retry.
2. Switch Online, select Retry, and confirm recovery without a full browser reload.
3. After a successful product page, switch Offline and request page 2.
4. Confirm old rows remain visible, `Could not update products` is prominent, and Retry
   keeps the exact failed page query.
5. Switch Online and confirm Retry recovers page 2.

Capture both error states and the retried Network request.

## 6. Database lifecycle and seed idempotence (MV-DB, target 5 minutes)

Record the Products API `totalItems` value, expected to be 25, then run:

```bash
pnpm db:seed
pnpm db:migrate:show
pnpm db:stop
curl -i http://localhost:3001/api/v1/health
pnpm db:start
curl -i http://localhost:3001/api/v1/health
curl -i 'http://localhost:3001/api/v1/products?page=1&limit=20'
```

Expected:

- Re-seeding leaves the canonical product count at 25.
- The production migration is shown as applied.
- While PostgreSQL is stopped, health is HTTP 503 with application healthy, database
  unhealthy, and `DATABASE_UNAVAILABLE`.
- After restart, health returns HTTP 200 and the product total remains 25, proving the
  named volume was preserved.

## 7. Configuration failure and recovery (MV-CONFIG)

Stop both development processes with Ctrl+C, keep the local database running, and use
process-scoped invalid values. Do not edit environment files.

After a normal API build:

```bash
API_PORT=invalid node apps/api/dist/src/main.js
```

Startup must exit non-zero, name `API_PORT`, explain that a whole number is expected, and
not disclose sensitive values.

For the web:

```bash
NEXT_PUBLIC_API_BASE_URL=invalid corepack pnpm --filter @marketplace/web build
pnpm build
```

The invalid build must exit non-zero, name `NEXT_PUBLIC_API_BASE_URL`, and explain the
absolute `/api/v1` shape. The final normal build must pass and restore generated output.

## 8. Test-residue review after cleanup (MV-RESIDUE, target 5 minutes)

Review project-owned active source while excluding installed/generated output and
historical feature records:

```bash
find apps scripts infra -type f \
  -not -path '*/node_modules/*' \
  -not -path '*/dist/*' \
  -not -path '*/.next/*' \
  -not -name '*.tsbuildinfo' | sort

rg -n -i \
  'jest|vitest|testing-library|supertest|\\bmsw\\b|jsdom|test:unit|test:e2e|verify:workspace|coverage/' \
  package.json pnpm-workspace.yaml apps scripts infra .gitignore .dockerignore \
  --glob '!**/node_modules/**' \
  --glob '!**/dist/**' \
  --glob '!**/.next/**' \
  --glob '!**/*.tsbuildinfo'

corepack pnpm --recursive list --depth 0
```

Expected:

- No project-owned automated-test source, runner, setup, fixture, mock, dedicated test
  environment, test command, direct test-only dependency, or current operational
  instruction remains.
- There is no delivery workflow/test job; no replacement job is created.
- Any match is manually classified. Preserve valid production matches such as
  `RegExp.test()`, Docker Compose `healthcheck.test`, and a transitive package proven
  reachable from retained build/runtime dependencies.
- `specs/001-project-foundation/**`, third-party internals, and disposable generated
  output are excluded from zero-residue source counts. Fresh install/build output must
  contain no stale artifact sourced from removed project configuration.

Inspect `pnpm-lock.yaml` by reachability rather than demanding zero test-related words.
For example, `jest-worker@27.5.1` may remain through the retained Nest CLI/Webpack build
chain, while Jest 30, Vitest, Testing Library, Supertest, MSW, jsdom, and
Istanbul/coverage entries reachable only from deleted test dependencies must be gone.

## 9. Before/after comparison and decision

Compare matching evidence records.

| Scenario | Before | After | Difference | Decision |
|----------|--------|-------|------------|----------|
| MV-API | | | | |
| MV-ERROR | | | | |
| MV-WEB | | | | |
| MV-RECOVERY | | | | |
| MV-DB | | | | |
| MV-CONFIG | | | | |
| MV-RESIDUE | N/A | | | |
| Lint / typecheck / build | | | | |

Overall result is `PASS` only when every after-cleanup scenario and quality gate passes,
all behavior comparisons show no externally visible regression, residue matches are
classified, and the post-service manual flow finishes within 30 minutes. Record any
failure with reproduction steps; do not compensate by adding automated tests.
