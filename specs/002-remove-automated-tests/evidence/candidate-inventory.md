# Cleanup Candidate Inventory

## Initial classification

| Identifier | Category / owner | Production reachable | Disposition | Reason and requirements | Evidence |
|------------|------------------|----------------------|-------------|-------------------------|----------|
| `apps/api/test/` (14 files listed below) | source/setup/fixture/runner; API | No | Remove | Backend unit/e2e/database verification only; FR-001, FR-002 | Pre-cleanup file inventory |
| `apps/api/jest.config.ts` | runner; API | No | Remove | Jest-only configuration; FR-002 | Pre-cleanup file inventory |
| `apps/web/test/` (7 files listed below) | source/setup/fixture/mock; Web | No | Remove | Frontend unit/integration/smoke verification only; FR-001, FR-002 | Pre-cleanup file inventory |
| `apps/web/vitest.config.ts` | runner; Web | No | Remove | Vitest-only configuration; FR-002 | Pre-cleanup file inventory |
| `.env.test` | environment; database/API | No | Remove | Dedicated test runtime/database; FR-002, FR-007 | Pre-cleanup file inventory |
| `.env.acceptance` | environment; database/API | No | Remove | Dedicated acceptance-test runtime/database; FR-002, FR-007 | Pre-cleanup file inventory |
| `scripts/verify-workspace.mjs` | command/source; root | No | Remove | Programmatic smoke verifier; FR-001, FR-003 | Source review |
| `package.json` test/smoke scripts | command; root | No | Remove entries | Automated entry points; FR-003 | Manifest review |
| `apps/api/package.json` test scripts/dependencies | command/dependency; API | No | Remove entries | Six direct test-only dependencies and commands; FR-003, FR-004 | Manifest review |
| `apps/web/package.json` test script/dependencies | command/dependency; Web | No | Remove entries | Six direct test-only dependencies and command; FR-003, FR-004 | Manifest review |
| `pnpm-workspace.yaml` `allowBuilds.msw` | dependency config; root | No after MSW removal | Remove entry | Test mock-server build allowance; FR-004 | Workspace review |
| `pnpm-lock.yaml` test-only graph | lock-entry; root | No | Regenerate/remove | Derived entries reachable only from deleted direct dependencies; FR-005 | Post-regeneration graph review |
| API/Web TypeScript and ESLint test settings | configuration; API/Web | No | Remove entries | Runner globals, test includes, and coverage settings; FR-002 | Config review |
| `.gitignore` and `.dockerignore` `coverage/` | configuration; root | No | Remove entry | Coverage-only residue; FR-002 | Ignore review |
| API `NODE_ENV=test` schema member | configuration; API | No | Remove member | Dedicated runtime mode prohibited; FR-007 | `apps/api/src/platform/config/environment.schema.ts` |
| `apps/api/dist/`, `apps/web/.next/`, `apps/web/tsconfig.tsbuildinfo` | generated; API/Web | Derived | Exclude then regenerate | Disposable stale output, not source; FR-015 | Clean build review |
| `node_modules/` and third-party internals | dependency/generated; third-party | Derived | Exclude then reinstall | Not project-owned; retain only reachable graph; FR-005, FR-015 | Frozen install and graph review |
| Production `RegExp.test()` calls | source; API | Yes | Preserve | Runtime validation/matching; FR-008, FR-010 | Source review |
| `infra/docker/compose.yaml` `healthcheck.test` | configuration; database | Yes | Preserve | Docker availability probe syntax; FR-008, FR-010 | Compose review |
| Migrations, TypeORM configuration, constraints | source; database | Yes | Preserve | Production schema and invariants; FR-009 | Source and lifecycle review |
| Canonical seed service and `db:seed` | source/command; API/root | Yes | Preserve | Setup and manual data verification; FR-009, FR-010 | Seed/idempotence review |
| Generic `.env.*` secret ignore | configuration; root | Yes | Preserve | Prevents secret commits; FR-008, FR-010 | Ignore review |
| `specs/001-project-foundation/` | documentation; historical | N/A | Exclude | Approved completed history; FR-015 | Scope decision |
| `specs/002-remove-automated-tests/` | governance/evidence; documentation | N/A | Preserve | Records prohibition and manual policy, not a test entry point; FR-011–FR-015 | Feature artifacts |
| Delivery workflows | delivery | N/A | Preserve absence | No `.github`, GitLab, CircleCI, Buildkite, or Azure workflow exists; FR-006 | Repository inventory |

## Exact backend test files (14)

1. `apps/api/test/e2e/config-startup.e2e-spec.ts`
2. `apps/api/test/e2e/database-lifecycle.e2e-spec.ts`
3. `apps/api/test/e2e/health.e2e-spec.ts`
4. `apps/api/test/e2e/openapi.e2e-spec.ts`
5. `apps/api/test/e2e/products-list.e2e-spec.ts`
6. `apps/api/test/e2e/products-query.e2e-spec.ts`
7. `apps/api/test/fixtures/database.ts`
8. `apps/api/test/jest-e2e.json`
9. `apps/api/test/setup-e2e.ts`
10. `apps/api/test/unit/environment.schema.spec.ts`
11. `apps/api/test/unit/health.service.spec.ts`
12. `apps/api/test/unit/list-products-query.spec.ts`
13. `apps/api/test/unit/list-products.service.spec.ts`
14. `apps/api/test/unit/seed-products.service.spec.ts`

## Exact frontend test files (7)

1. `apps/web/test/fixtures/products.ts`
2. `apps/web/test/integration/product-list-states.test.tsx`
3. `apps/web/test/integration/product-pagination.test.tsx`
4. `apps/web/test/server.ts`
5. `apps/web/test/setup.ts`
6. `apps/web/test/smoke/providers.test.tsx`
7. `apps/web/test/unit/environment.test.ts`

## Final dependency residue

`corepack pnpm install --lockfile-only` regenerated the lock with Node.js 24.18.0 and
pnpm 11.17.0. `corepack pnpm install --frozen-lockfile` then completed and removed 302
installed packages.

| Package family | Relationship | Production/build reachable | Disposition | Evidence |
|----------------|--------------|----------------------------|-------------|----------|
| Jest 30 and `@jest/*` | Removed direct/transitive test graph | No | Removed | No regenerated lock match |
| Vitest and `@vitest/*` | Removed direct/transitive test graph | No | Removed | No regenerated lock match |
| Testing Library | Removed direct test graph | No | Removed | No regenerated lock match |
| Supertest and its types | Removed direct test graph | No | Removed | No regenerated lock match |
| `ts-jest` | Removed direct test graph | No | Removed | No regenerated lock match |
| jsdom | Removed direct test graph | No | Removed | No regenerated lock match |
| MSW | Removed direct test graph | No | Removed | No regenerated lock match |
| Istanbul / `test-exclude` | Former transitive coverage graph | No | Removed | No regenerated lock match |
| `jest-worker@27.5.1` | Transitive build tool | Yes | Retained | `@marketplace/api -> @nestjs/cli -> webpack -> terser-webpack-plugin -> jest-worker` |

The direct dependency listing contains 51 retained packages across four workspace
projects and no direct automated-test dependency.

## Generated-state refresh

The prior `apps/api/dist/`, `apps/web/.next/`, and
`apps/web/tsconfig.tsbuildinfo` state was moved out of the workspace, then placed in the
system Trash after verification. A fresh root production build regenerated API and Web
output successfully. No regenerated file name contains Jest, Vitest, or automated-test
source terminology.

## Final state

All `remove` candidates are absent from active source/configuration. Every `preserve`
candidate remains, including production regular-expression checks, Docker health checks,
migrations, constraints, seed behavior, normal environment profiles, secret ignores, and
the reachable Nest CLI build chain. Exclusions remain limited to historical records,
third-party internals, and disposable generated output. MV-RESIDUE passed with zero
unexplained match. A second audit after README/quickstart completion produced no
project-owned test-like file name, no forbidden source/config/manifests match, no
delivery-workflow file, and only the three documented `jest-worker@27.5.1` lockfile
references.
