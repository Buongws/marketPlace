# Implementation Plan: Remove Automated Tests

**Branch**: `002-remove-automated-tests` | **Date**: 2026-07-30 | **Spec**:
[`spec.md`](./spec.md)

**Input**: Feature specification from `specs/002-remove-automated-tests/spec.md`

## Summary

Remove the complete project-owned automated-test footprint from the backend, frontend,
database-related workflows, workspace commands, dependency graph, generated configuration,
and current operational guidance while preserving every production interface and behavior.
The implementation will classify each candidate as remove, preserve, or exclude; edit
manifests before regenerating the pnpm lockfile; clean stale generated output; and replace
the former automated smoke path with a repeatable, evidence-based manual verification flow.

## Technical Context

**Language/Version**: TypeScript 5.9.3 on Node.js 24.18.0

**Primary Dependencies**: pnpm 11.17.0 workspace; NestJS 11.1.28, Next.js 16.2.12,
React 19.2.8, TypeORM 1.1.0, Ant Design 6.5.2, Axios 1.19.0, and TanStack Query 5.101.4
remain; Jest, Vitest, Testing Library, Supertest, MSW, jsdom, and their direct support
packages are removed.

**Storage**: PostgreSQL 18.4 through Docker Compose and TypeORM; no schema, migration,
seed contract, or persisted business-data change

**Manual Verification**: Execute the documented before/after API, frontend, database
lifecycle, configuration-failure, and recovery scenarios; run lint, typecheck, and
production builds; record environment, expected/observed outcomes, evidence paths, and
pass/fail results.

**Target Platform**: Local macOS/Linux development environment with Docker Compose;
production NestJS and Next.js builds

**Project Type**: TypeScript web monorepo with backend and frontend workspaces

**Performance Goals**: Zero externally visible runtime regression; one maintainer can
complete the post-service manual verification flow within 30 minutes.

**Constraints**: No automated unit, integration, e2e, smoke, or database tests; no
test-only database/environment, fixture, mock, runner, dependency, script, CI job, or
current operational instruction; no blind deletion of production constructs containing
test-related terms; historical feature records remain unchanged.

**Scale/Scope**: Two application workspaces; 21 files under application test directories,
two runner configs, two dedicated test environment files, one automated smoke script,
12 direct test-only dependencies, related TypeScript/ESLint/workspace/lockfile entries,
and current runtime documentation.

## Constitution Check

*GATE: PASS before Phase 0 research; PASS again after Phase 1 design.*

- **Artifact readiness — PASS**: The specification contains prioritized user stories,
  acceptance scenarios, 15 functional requirements, eight measurable outcomes, edge
  cases, assumptions, and explicit trade-offs. Implementation remains blocked until
  `tasks.md` is generated and approved.
- **Architecture — PASS**: This is repository-maintenance work owned at the workspace
  boundary. The product remains one modular monolith; no business-module boundary,
  distributed component, or new cross-module dependency is introduced.
- **Type and input safety — PASS**: Strict TypeScript and production boundary validation
  remain intact. Only Jest/Vitest global types, test source includes, and the dedicated
  `test` runtime value are removed; no `any`, cast, assertion, or duplicate type is added.
- **Frontend discipline — PASS**: Ant Design, Tailwind, `clsx`, `lodash-es`, Axios feature
  modules, TanStack Query, and query-key conventions are unchanged.
- **API quality — PASS**: Versioned OpenAPI endpoints, whitelisted validation, request-ID
  errors, list semantics, and controller/service responsibilities are unchanged.
- **Data safety — PASS**: PostgreSQL, migrations, synchronization settings, constraints,
  transactions, production seed behavior, and business data are preserved. There is no
  migration or rollback requirement because the production schema does not change.
- **Security — PASS**: Secure headers, CORS, throttling, environment validation, secret
  ignores, and redaction remain. Removing `test` from the accepted runtime modes narrows
  configuration without exposing values.
- **Manual verification — PASS**: `quickstart.md` maps repository cleanup, API/UI
  parity, database lifecycle, configuration failure, and recovery to human-executed
  steps and evidence. The only quality commands are lint, typecheck, and production
  builds; no automated-test suite or test command is added.
- **Operations and documentation — PASS**: Request-ID logging and health reporting are
  preserved. Implementation will create the missing root `README.md` from the current
  manual run guidance. No ADR is required because this plan implements Constitution
  2.0.0 rather than introducing a new architecture decision.

## Project Structure

### Documentation (this feature)

```text
specs/002-remove-automated-tests/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md                 # Created later by /speckit-tasks
```

No `contracts/` directory is created. The feature changes internal repository maintenance
only and deliberately leaves the HTTP, UI, database, and command contracts used in
production unchanged.

### Source Code (repository root)

```text
.
├── package.json                         # Remove automated test/smoke entry points
├── pnpm-lock.yaml                       # Regenerate from retained manifests
├── pnpm-workspace.yaml                  # Remove the MSW build allowance
├── .env.test                            # Remove
├── .env.acceptance                      # Remove
├── .gitignore                           # Remove coverage-only residue
├── .dockerignore                        # Remove coverage-only residue
├── apps/
│   ├── api/
│   │   ├── package.json                 # Remove Jest/Supertest scripts and dependencies
│   │   ├── jest.config.ts               # Remove
│   │   ├── test/                        # Remove all unit/e2e/setup/fixture assets
│   │   ├── tsconfig.json                # Remove test types and includes
│   │   ├── tsconfig.build.json          # Remove obsolete test exclusions
│   │   ├── eslint.config.mjs            # Remove Jest/coverage settings
│   │   └── src/platform/config/
│   │       └── environment.schema.ts    # Retain dev/prod; remove dedicated test mode
│   └── web/
│       ├── package.json                 # Remove Vitest/Testing Library/MSW dependencies
│       ├── vitest.config.ts             # Remove
│       ├── test/                        # Remove unit/integration/smoke/support assets
│       ├── tsconfig.json                # Remove test global types
│       └── eslint.config.mjs            # Remove coverage setting
├── scripts/
│   └── verify-workspace.mjs             # Remove automated smoke verifier
├── infra/docker/compose.yaml            # Preserve production healthcheck.test
└── README.md                            # Add current run/manual-verification guidance
```

**Structure Decision**: The cleanup is repository-wide because the prohibited
infrastructure spans both workspaces and the root dependency/tooling layer. Product-owned
modules under `apps/api/src/modules`, frontend features under `apps/web/src/features`,
database migrations, operational seed code, Docker health checks, and public application
interfaces remain in their existing owners. Generated `dist`, `.next`, build-info, and
installed dependency state are cleaned and regenerated rather than edited as source.

## Operational Design

**Request Correlation & Structured Logging**: Preserve API request-ID generation and
propagation, structured Pino logging, and secret redaction. Manual verification confirms
that an explicit `X-Request-ID` is returned and that validation errors carry a request ID.

**Health & Availability**: Preserve `/api/v1/health` application/database reporting and
the Docker Compose `healthcheck.test` key. Manual verification observes healthy state,
database-unavailable state, and recovery without replacing either with an automated probe.

**Security Controls**: Preserve DTO/query whitelisting, Helmet, restricted CORS,
throttling, validated environment values, and generic secret ignores. Remove only
dedicated test environment files and the `test` `NODE_ENV` member; keep development and
production configuration.

**Migration & Invariant Strategy**: No production data-model change. Existing TypeORM
migrations, disabled synchronization, product constraints, canonical seed service, and
named PostgreSQL volume remain unchanged. Manual verification uses normal local migration
status, idempotent seed, stop/start persistence, and health recovery. Destructive
`db:reset` and migration rollback are excluded from the default flow.

**Manual Verification Strategy**: Capture the same externally visible scenarios before
and after cleanup. Run non-mutating quality gates first, then manually exercise health,
OpenAPI, list pagination/search/filter/sort, validation errors, responsive UI, API
failure/retry, database failure/recovery, seed idempotence, configuration validation, and
candidate classification. Evidence records revision, phase, environment, timestamps,
expected/observed results, artifact paths, differences, and final decision.

**Documentation & ADR Impact**: Add a root `README.md` with installation, environment,
migration, run, and manual-verification instructions based on `quickstart.md`. Preserve
`specs/001-project-foundation/**` as historical evidence and keep this feature's
governance documents. No ADR is added or changed because Constitution 2.0.0 already
authorizes and explains the manual-verification policy.

## Phase 0: Research Outcome

Research is consolidated in [`research.md`](./research.md). All technical questions are
resolved:

- cleanup uses explicit remove/preserve/exclude classification;
- manifests are edited before deterministic pnpm lockfile regeneration;
- test-named packages are judged by dependency reachability, not name alone;
- generated output is cleaned and rebuilt instead of hand-edited;
- the automated workspace smoke verifier is removed;
- manual verification uses the ordinary local environment and normal runtime interfaces.

There are no remaining `NEEDS CLARIFICATION` items.

## Phase 1: Design Outcome

- [`data-model.md`](./data-model.md) defines the planning/evidence records used to keep
  cleanup decisions auditable; it introduces no runtime entity or database table.
- [`quickstart.md`](./quickstart.md) defines the runnable before/after verification flow,
  expected outcomes, evidence schema, scope/exclusions, and safety limits.
- Interface contracts are intentionally skipped because external API, UI, database, and
  production command behavior are unchanged.

The post-design Constitution Check remains **PASS**: no prohibited automated-test asset is
introduced, every acceptance area has a manual verification path, and no architecture,
data, API, security, or observability rule is weakened.

## Complexity Tracking

No constitution-permitted additional complexity or deviation is required.
