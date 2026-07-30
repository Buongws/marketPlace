# Manual Verification Evidence: After Cleanup

## Environment

| Field | Observed value |
|-------|----------------|
| Revision | Unversioned workspace snapshot; this directory is not a Git worktree |
| Phase | `after` |
| Verifier | Codex plus user confirmation for visual browser interactions |
| Verified at | 2026-07-30, Asia/Bangkok (UTC+07:00) |
| OS | macOS 15.7.2, arm64, Darwin 24.6.0 |
| Browser | Google Chrome 150.0.7871.187 / Codex embedded browser confirmation |
| Node.js | 24.18.0 |
| pnpm | 11.17.0 through Corepack |
| Docker / Compose | 29.0.1 / 2.40.3-desktop.1 |
| Environment profiles | Root `.env` and `apps/web/.env.local`; no values or secrets recorded |
| Services ready at | 2026-07-30 15:24:49 UTC+07:00 |
| Manual flow completed at | 2026-07-30 15:30:03 UTC+07:00 |
| Overall decision | PASS |

## MV-RESIDUE

**Scope**: Active files under `apps/`, `scripts/`, and `infra/`; root and workspace
manifests; TypeScript and ESLint configuration; environment definitions; `.gitignore`;
`.dockerignore`; `pnpm-lock.yaml`; direct dependency graph; delivery-workflow locations;
and current operational guidance.

**Excluded**: `specs/001-project-foundation/` historical records, project governance and
cleanup evidence under `specs/002-remove-automated-tests/`, required third-party internals
under `node_modules/`, and disposable/generated output under `dist/`, `.next/`, and
TypeScript build-info files.

| Check | Observed result | Status |
|-------|-----------------|--------|
| Project-owned automated-test source | `apps/api/test/`, `apps/web/test/`, and all 21 inventoried files removed | PASS |
| Runner/setup/fixture/mock assets | Jest/Vitest configs, setup files, fixtures, and MSW server removed | PASS |
| Dedicated environments | `.env.test` and `.env.acceptance` removed; ordinary local profiles retained | PASS |
| Commands and direct dependencies | Root/API/Web manifests expose no test or automated-smoke command and contain no direct test-only dependency | PASS |
| Lockfile | All removed test families absent; only justified `jest-worker@27.5.1` remains through the Nest CLI/Webpack/Terser build chain | PASS |
| Coverage settings | Coverage-only ignore/config entries removed | PASS |
| Delivery automation | No delivery workflow or automated-test job exists; no replacement job created | PASS |
| Generated state | Prior output moved outside the workspace and production output rebuilt without stale Jest/Vitest file names | PASS |
| Production false positives | Three runtime `RegExp.test()` calls and Docker Compose `healthcheck.test` preserved | PASS |
| Data operations | Production migrations, constraints, TypeORM settings, seed service, and `db:seed` preserved | PASS |

**MV-RESIDUE decision**: PASS. There is zero unexplained project-owned automated-test
residue in active source and configuration.

## Post-cleanup scenarios

| Scenario | Expected | Observed | Evidence | Status |
|----------|----------|----------|----------|--------|
| MV-API | Match before-cleanup API, health, product, and OpenAPI observations | HTTP 200 healthy response echoed `manual-health-after`; product totals/page sizes, `TRAIN-001`, two inactive products, OpenAPI 3.1, and both versioned paths matched baseline | 2026-07-30 curl transcript | PASS |
| MV-ERROR | Match standard HTTP 400 envelopes | All three invalid queries returned HTTP 400 with the same `VALIDATION_ERROR` structure, field error, path, request ID, and timestamp as baseline | 2026-07-30 curl transcript | PASS |
| MV-WEB | Match table, controls, and responsive behavior | User confirmed populated table, pagination, search/filter/sort, and 360px layout after cleanup | Consolidated user confirmation on 2026-07-30 | PASS |
| MV-RECOVERY | Match initial/retained-data Retry behavior | User used browser Network Offline/Online to confirm initial unavailable + Retry, recovery, retained rows + update error during page-2 failure, and Retry recovery on page 2 | Consolidated user confirmation on 2026-07-30 | PASS |
| MV-DB | Match migration, seed, stop/start persistence, and recovery | Applied migration unchanged; reseed retained 25 products; database stop returned the same HTTP 503 `DATABASE_UNAVAILABLE`; restart returned HTTP 200 and preserved 25 products | 2026-07-30 pnpm/curl transcript | PASS |
| MV-CONFIG | Match API/Web validation and normal rebuild | Invalid built API entry and invalid Web build produced the same secret-safe validation messages as baseline; normal root build passed afterward | 2026-07-30 process/build transcript | PASS |

## Final quality gates

| Command | Expected | Observed | Evidence | Status |
|---------|----------|----------|----------|--------|
| `pnpm lint` | Exit 0 | Both API and Web completed; exit 0 | 2026-07-30 transcript, 7.295 seconds | PASS |
| `pnpm typecheck` | Exit 0 | Both API and Web completed; exit 0 | 2026-07-30 transcript, 5.365 seconds | PASS |
| `pnpm build` | Exit 0 | Nest and Next production builds completed; exit 0 | 2026-07-30 transcript, 14.118 seconds | PASS |

## Before/after differences

| Area | Before | After | Externally visible difference |
|------|--------|-------|-------------------------------|
| Health and request ID | HTTP 200 healthy; supplied ID echoed | Same | None |
| Products API | 25 products; pagination/search/filter/sort results recorded | Same counts and metadata | None |
| Validation errors | Three HTTP 400 standard envelopes | Same structure and codes | None |
| OpenAPI/Swagger | OpenAPI 3.1 and two versioned paths | Same | None |
| Frontend | Table, controls, 360px layout passed | Same user-confirmed behavior | None |
| Failure/retry | Initial and retained-data flows passed | Same user-confirmed behavior | None |
| Database | Migration applied, idempotent 25-row seed, persistent volume | Same | None |
| Configuration | API/Web invalid values rejected safely | Same | None |
| API package `start` defect | `dist/main.js` missing | Unchanged and outside cleanup scope | None |

**US2 decision**: PASS. The only intended differences are removal of automated-test
source/support and the narrowed API `NODE_ENV` values; no public contract, runtime
journey, production data, migration, seed contract, logging, health, or error behavior
changed.

## Final traceability

| Requirement / criterion | Completion evidence |
|-------------------------|---------------------|
| FR-001, FR-002, SC-001 | T006–T011 and MV-RESIDUE confirm all 21 source files plus runner, setup, fixture, mock, environment, and coverage support removed |
| FR-003, FR-004, SC-002 | T009–T011 and final manifest/script audit show zero entry point or direct test-only dependency |
| FR-005, SC-003 | T012 frozen install and candidate inventory show all test-only graph families removed; retained `jest-worker` reachability documented |
| FR-006 | T014/T022 document current guidance and absence of delivery workflows/jobs |
| FR-007 | Dedicated environments and `NODE_ENV=test` support removed; normal local profiles and startup verified |
| FR-008, SC-004, SC-005 | T015–T018 before/after API, Web, error, recovery, and health results match |
| FR-009 | T005/T017 confirm migration, constraints, seed idempotence, volume persistence, and 25 products |
| FR-010, SC-008 | Candidate inventory confirms production regex, healthcheck, migrations, seeds, and build dependency were preserved |
| FR-011, FR-012, SC-007 | README, quickstart, before/after records, and reviewer record provide runnable steps and complete evidence in 5m14s |
| FR-013, SC-006 | T023 records lint, typecheck, and production-build exit code 0 for both applications |
| FR-014, FR-015 | MV-RESIDUE records active scope, historical/third-party/generated exclusions, and classified false positives |

## Final decision

All FR-001–FR-015, SC-001–SC-008, and US1–US3 acceptance scenarios have passing
implementation or manual evidence. The feature is ready to merge subject to the recorded
pre-existing API `start` path defect, which is unchanged by this cleanup.
