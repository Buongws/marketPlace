# Tasks: Remove Automated Tests

**Input**: Design documents from `specs/002-remove-automated-tests/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, and
`quickstart.md`

**Verification Policy**: Automated unit, integration, end-to-end, smoke, and database
tests and their supporting infrastructure are prohibited. Every acceptance scenario is
verified manually with recorded expected/observed outcomes; final quality gates are lint,
typecheck, and production builds only.

**Organization**: Tasks are grouped by user story. Because production parity requires a
before/after comparison, the pre-cleanup baseline blocks deletion and the stories then
complete in priority order.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches different files and does not depend on
  an incomplete task.
- **[Story]**: Maps the task to US1, US2, or US3 from `spec.md`.
- Every task names the exact file or directory it changes or the evidence file it updates.

## Phase 1: Setup (Evidence and Toolchain)

**Purpose**: Establish the auditable records and exact toolchain needed before changing
the repository.

- [X] T001 Activate/install Node.js 24.18.0 with Corepack pnpm 11.17.0 and record Node, pnpm, Docker, OS, browser, verifier, timezone, revision, and environment profile names without secrets in `specs/002-remove-automated-tests/evidence/before.md`
- [X] T002 [P] Inventory every cleanup candidate using the Cleanup Candidate fields and initial `remove`, `preserve`, or `exclude` rationale in `specs/002-remove-automated-tests/evidence/candidate-inventory.md`

**Checkpoint**: The exact toolchain and complete pre-change cleanup inventory are
recorded.

---

## Phase 2: Foundational (Blocking Before-Cleanup Baseline)

**Purpose**: Capture production behavior before deletion so all later parity claims have
a trusted comparison.

**⚠️ CRITICAL**: No cleanup task may begin until this phase passes. A baseline failure
must be recorded and resolved or explicitly accepted before implementation continues.

- [X] T003 Run the pre-cleanup `pnpm lint`, `pnpm typecheck`, and `pnpm build` gates with zero automated-test commands and record commands, exit codes, timestamps, and output references in `specs/002-remove-automated-tests/evidence/before.md`
- [X] T004 Execute the pre-cleanup MV-API, MV-ERROR, MV-WEB, and MV-RECOVERY scenarios from `specs/002-remove-automated-tests/quickstart.md`, recording each expected result, observed result, screenshot/curl/DevTools evidence path, and PASS/FAIL in `specs/002-remove-automated-tests/evidence/before.md`
- [X] T005 Execute the pre-cleanup MV-DB and MV-CONFIG scenarios from `specs/002-remove-automated-tests/quickstart.md` against the disposable local `.env` stack, excluding `db:reset` and migration rollback, and record expected/observed outcomes and PASS/FAIL in `specs/002-remove-automated-tests/evidence/before.md`

**Checkpoint**: Backend, frontend, database, error, recovery, and configuration behavior
have a passing pre-cleanup evidence record.

---

## Phase 3: User Story 1 - Maintain a Test-Free Active Repository (Priority: P1) 🎯 MVP

**Goal**: Remove all project-owned automated-test source and supporting infrastructure
from the active repository without deleting production false positives or historical
records.

**Independent Manual Verification**: Run MV-RESIDUE from
`specs/002-remove-automated-tests/quickstart.md`. Evidence must show no project-owned test
suite, runner, fixture/mock/setup, dedicated environment, command, direct dependency,
test-only lock entry, delivery job, or stale generated artifact; every retained match must
have a production, third-party, generated, governance, or historical rationale.

### Implementation for User Story 1

- [X] T006 [P] [US1] Delete all 14 backend unit/e2e/setup/fixture files under `apps/api/test/` and delete `apps/api/jest.config.ts`
- [X] T007 [P] [US1] Delete all seven frontend unit/integration/smoke/setup/fixture files under `apps/web/test/` and delete `apps/web/vitest.config.ts`
- [X] T008 [P] [US1] Delete the dedicated `.env.test` and `.env.acceptance` environments and delete the automated smoke verifier `scripts/verify-workspace.mjs`
- [X] T009 [P] [US1] Remove the root `test` and `verify:workspace` scripts from `package.json`, remove `allowBuilds.msw` from `pnpm-workspace.yaml`, and remove coverage-only entries from `.gitignore` and `.dockerignore` while preserving generic secret and generated-output ignores
- [X] T010 [P] [US1] Remove API `test`, `test:unit`, and `test:e2e` scripts plus `@nestjs/testing`, `@types/jest`, `@types/supertest`, `jest`, `supertest`, and `ts-jest` from `apps/api/package.json`; remove Jest/test/coverage references from `apps/api/tsconfig.json`, `apps/api/tsconfig.build.json`, and `apps/api/eslint.config.mjs`; and remove only the dedicated `test` runtime value from `apps/api/src/platform/config/environment.schema.ts`
- [X] T011 [P] [US1] Remove the frontend `test` script plus `@testing-library/jest-dom`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`, `msw`, and `vitest` from `apps/web/package.json`, then remove test globals and coverage-only settings from `apps/web/tsconfig.json` and `apps/web/eslint.config.mjs`
- [X] T012 [US1] After T009–T011, regenerate `pnpm-lock.yaml` with Node 24.18.0 and `corepack pnpm install --lockfile-only`, then verify `corepack pnpm install --frozen-lockfile` succeeds and document any retained test-named transitive package with its production/build dependency path in `specs/002-remove-automated-tests/evidence/candidate-inventory.md`
- [X] T013 [US1] Remove stale generated references from `apps/api/dist/`, `apps/web/.next/`, and `apps/web/tsconfig.tsbuildinfo`, regenerate normal production output with `pnpm build`, and record that generated files originate only from retained source configuration in `specs/002-remove-automated-tests/evidence/candidate-inventory.md`
- [X] T014 [US1] Execute MV-RESIDUE across active source, configuration, manifests, environment definitions, scripts, dependency records, delivery paths, and current guidance; preserve and justify `RegExp.test()`, `infra/docker/compose.yaml` healthcheck `test`, production seed/migrations, historical `specs/001-project-foundation/`, and reachable build dependencies; record scope, exclusions, results, and PASS/FAIL in `specs/002-remove-automated-tests/evidence/after.md`

**Checkpoint**: User Story 1 is complete when the active repository is test-free, the
regenerated dependency graph is valid, production false positives remain, and MV-RESIDUE
passes.

---

## Phase 4: User Story 2 - Preserve Production Behavior (Priority: P2)

**Goal**: Demonstrate that the cleanup did not change externally visible frontend,
backend, configuration, health, database, migration, seed, error, or recovery behavior.

**Independent Manual Verification**: Re-run the same MV-API, MV-ERROR, MV-WEB,
MV-RECOVERY, MV-DB, and MV-CONFIG scenarios used in the before record. All after results
must pass and the comparison must report no externally visible difference.

### Implementation and Manual Verification for User Story 2

- [X] T015 [US2] Execute post-cleanup MV-API and MV-ERROR from `specs/002-remove-automated-tests/quickstart.md`, including request-ID correlation, health, OpenAPI 3.1 paths, 25-product pagination, `TRAIN-001` search, two inactive products, and standard HTTP 400 envelopes, then record expected/observed results and evidence paths in `specs/002-remove-automated-tests/evidence/after.md`
- [X] T016 [US2] Execute post-cleanup MV-WEB and MV-RECOVERY from `specs/002-remove-automated-tests/quickstart.md`, including pagination/page-size reset, search/filter/sort, 360px accessibility, initial API failure, retained rows on later-page failure, exact-query Retry, and recovery, then record screenshots, DevTools requests, and PASS/FAIL in `specs/002-remove-automated-tests/evidence/after.md`
- [X] T017 [US2] Execute post-cleanup MV-DB and MV-CONFIG from `specs/002-remove-automated-tests/quickstart.md`, confirming migration status, seed idempotence at 25 products, stop/start data persistence, 503 database health and recovery, API/web validation failures without value disclosure, and a successful normal rebuild; record evidence and PASS/FAIL in `specs/002-remove-automated-tests/evidence/after.md`
- [X] T018 [US2] Compare every before/after API, error, frontend, recovery, database, configuration, logging, health, and public-contract observation and record differences or `none`, candidate-preservation confirmation, and the US2 decision in `specs/002-remove-automated-tests/evidence/after.md`

**Checkpoint**: User Story 2 is complete when all post-cleanup production-like flows pass
and the evidence shows zero externally visible regression.

---

## Phase 5: User Story 3 - Verify Changes Manually (Priority: P3)

**Goal**: Make manual verification the clear, repeatable operational quality path and
prove one maintainer can complete it with auditable evidence.

**Independent Manual Verification**: A maintainer unfamiliar with the cleanup follows the
current README and `quickstart.md` without running any automated-test command, completes
the post-service flow within 30 minutes, and records all required environment, scenario,
evidence, and decision fields.

### Implementation for User Story 3

- [X] T019 [P] [US3] Create `README.md` with installation, non-secret environment setup, database start/migration/seed, separate and combined application run commands, manual verification entry point, lint/typecheck/build gates, common recovery guidance, and no automated-test instruction
- [X] T020 [P] [US3] Reconcile actual post-cleanup commands, expected outcomes, safety warnings, exclusions, and the evidence template in `specs/002-remove-automated-tests/quickstart.md`, keeping destructive `db:reset` and `db:migrate:revert` outside the default flow
- [X] T021 [US3] Have one maintainer follow `README.md` and the complete after-cleanup flow in `specs/002-remove-automated-tests/quickstart.md`, then record service-ready/completion timestamps, environment, scenario results, evidence paths, duration, and overall PASS/FAIL in `specs/002-remove-automated-tests/evidence/reviewer.md`
- [X] T022 [US3] Review current operational guidance and delivery scope, record that `README.md`, `packages/contracts/README.md`, active scripts/manifests, and any delivery workflow contain no automated-test instruction/job, and preserve `specs/001-project-foundation/` as excluded history in `specs/002-remove-automated-tests/evidence/reviewer.md`

**Checkpoint**: User Story 3 is complete when the current documentation is runnable,
the independent reviewer finishes within 30 minutes after services are ready, and the
evidence record is complete.

---

## Phase 6: Polish & Cross-Cutting Completion

**Purpose**: Reconfirm repository integrity, traceability, and the final quality decision
after all stories and documentation changes.

- [X] T023 Run final `pnpm lint`, `pnpm typecheck`, and `pnpm build` with Node 24.18.0, record exit code `0` and output references for both workspaces in `specs/002-remove-automated-tests/evidence/after.md`, and do not invoke any automated-test or automated-smoke command
- [X] T024 Re-run the final project-owned source and dependency reachability audit, classify every remaining match, confirm no test CI job exists, and record zero unexplained residue plus the final cleanup inventory state in `specs/002-remove-automated-tests/evidence/candidate-inventory.md`
- [X] T025 Audit FR-001–FR-015, SC-001–SC-008, and all US1–US3 acceptance scenarios against completed task and evidence references, then record the final before/after difference summary, 30-minute result, and merge PASS/FAIL decision in `specs/002-remove-automated-tests/evidence/after.md`

**Checkpoint**: The repository is runnable, all quality gates and manual scenarios pass,
and the feature has complete traceability and release evidence.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; T001 and T002 can start immediately.
- **Foundational baseline (Phase 2)**: Depends on T001 and T002 and blocks every cleanup
  task.
- **User Story 1 (Phase 3)**: Depends on the passing before-cleanup baseline. T006–T011
  remove independent file groups; T012 then regenerates the lockfile, T013 rebuilds
  generated state, and T014 verifies residue.
- **User Story 2 (Phase 4)**: Depends on US1 because production parity must be observed
  after the completed cleanup.
- **User Story 3 (Phase 5)**: Depends on the implemented commands and verified behavior
  from US1 and US2 so current guidance cannot document stale paths.
- **Polish (Phase 6)**: Depends on all three stories.

### User Story Dependency Graph

```text
Setup
  → Before-cleanup baseline
      → US1: test-free repository (MVP)
          → US2: production parity
              → US3: repeatable manual verification
                  → Final quality and traceability gates
```

### User Story Independence

- **US1** is independently complete when MV-RESIDUE passes after a clean install/build.
- **US2** is independently verifiable by comparing its runtime scenarios with the
  foundational before record; it does not require README completion.
- **US3** is independently verifiable by a new maintainer using only current operational
  documentation and the already-clean runtime.

### Within-Story Order

- **US1**: delete independent source/config groups → regenerate lockfile → clean/rebuild
  generated state → manually verify residue.
- **US2**: API/errors → frontend/recovery → database/configuration → before/after
  comparison.
- **US3**: update README and quickstart → independent maintainer run → documentation and
  delivery review.

## Parallel Opportunities

- T001 and T002 can run in parallel because they update different evidence files.
- T006, T007, T008, T009, T010, and T011 can run in parallel after the baseline because
  they modify distinct backend, frontend, environment/script, and root configuration
  paths.
- T019 and T020 can run in parallel after US2 because they update `README.md` and
  `quickstart.md` separately.
- Runtime verification tasks are intentionally sequential because they share local
  services and deliberately stop/restart API or PostgreSQL.

## Parallel Example: User Story 1

```text
Task T006: Delete apps/api/test/ and apps/api/jest.config.ts
Task T007: Delete apps/web/test/ and apps/web/vitest.config.ts
Task T008: Delete .env.test, .env.acceptance, and scripts/verify-workspace.mjs
Task T009: Clean root package.json, pnpm-workspace.yaml, .gitignore, and .dockerignore
Task T010: Clean API manifest, TypeScript, ESLint, and environment schema configuration
Task T011: Clean Web manifest, TypeScript, and ESLint configuration
```

After all six complete, run T012, then T013, then T014.

## Parallel Example: User Story 3

```text
Task T019: Create the current operational README.md
Task T020: Reconcile specs/002-remove-automated-tests/quickstart.md
```

After both complete, run T021 and T022 in order.

## Implementation Strategy

### MVP First

1. Complete Setup and capture the passing before-cleanup baseline.
2. Complete US1 in dependency order.
3. Stop and validate MV-RESIDUE.
4. The MVP is a clean active repository with a regenerated dependency graph and preserved
   production false positives.

### Incremental Delivery

1. **US1** removes the complete automated-test footprint and proves zero unexplained
   residue.
2. **US2** proves the cleanup preserved externally visible behavior.
3. **US3** makes the approved manual verification path usable by another maintainer.
4. Final polish reruns lean quality gates and closes all requirement/evidence mappings.

### Safe Execution Rules

- Preserve `infra/docker/compose.yaml` healthcheck `test`, production `RegExp.test()`,
  migrations, seed behavior, generic secret ignores, and required transitive build
  packages.
- Never hand-edit individual `pnpm-lock.yaml` entries; regenerate from manifests with the
  pinned toolchain.
- Treat `apps/api/dist/`, `apps/web/.next/`, `apps/web/tsconfig.tsbuildinfo`, and installed
  dependencies as generated state, not source.
- Do not modify `specs/001-project-foundation/`; it is excluded historical evidence.
- Do not run or recreate any automated test, smoke verification script, fixture, mock,
  coverage job, test environment, or test command.
- Do not run `pnpm db:reset` or `pnpm db:migrate:revert` in this feature's default
  verification flow.

## Notes

- Every task leaves the repository or its evidence record in an inspectable state.
- A failed manual scenario blocks the dependent phase and must include reproduction
  details before correction and confirmation afterward.
- Evidence files must never contain secrets, credentials, access tokens, or sensitive
  values.
- Commit after each task or coherent parallel group.
