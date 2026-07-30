# Research: Remove Automated Tests

## Decision 1: Classify candidates instead of deleting by keyword

**Decision**: Every candidate is classified as `remove`, `preserve`, or `exclude` with a
reason and requirement reference before implementation.

**Rationale**: Test-related words occur in production behavior and third-party tooling.
`RegExp.test()` validates runtime values, Docker Compose uses `healthcheck.test`, and a
production build dependency can legitimately retain `jest-worker`. Classification meets
the zero-residue requirement without changing production behavior.

**Alternatives considered**:

- Delete every path or lock entry containing `test`: rejected because it would remove
  valid runtime/build behavior.
- Restrict cleanup to obvious test directories: rejected because commands, environment
  files, configs, dependencies, generated residue, and documentation would remain.

## Decision 2: Remove the complete project-owned test surface

**Decision**: Remove 26 whole files/assets: 21 files under `apps/api/test/` and
`apps/web/test/`, two runner configs, `.env.test`, `.env.acceptance`, and the automated
`scripts/verify-workspace.mjs`. Also remove their scripts, dependency declarations,
TypeScript globals/includes, ESLint coverage/Jest settings, MSW build allowance, and the
dedicated `test` runtime mode.

**Rationale**: These artifacts exist solely to define, support, run, or configure unit,
integration, e2e, smoke, or test-database verification. `verify:workspace` starts services
and programmatically asserts routes, so it is an automated smoke test despite not using a
test runner.

**Alternatives considered**:

- Keep disabled test files or commands for possible future use: rejected because the
  specification requires zero project-owned automated-test residue.
- Keep `.env.acceptance` for manual verification: rejected because it is a dedicated
  `NODE_ENV=test` database environment; the manual flow can use the ordinary local stack.

## Decision 3: Preserve production false positives and shared operations

**Decision**: Preserve production `RegExp.test()` calls, Compose health checks, general
`NODE_ENV` handling for development/production, `silent` log level, migrations, TypeORM
configuration, canonical product seed logic, `db:seed`, generic secret ignores, and
development tooling such as React Query Devtools.

**Rationale**: These artifacts serve runtime validation, availability, data setup,
security, or developer operations independently of automated tests. Removing them would
violate the production-parity and database-safety requirements.

**Alternatives considered**:

- Remove the canonical seed because tests once consumed it: rejected because setup and
  manual database verification still require it.
- Remove every `NODE_ENV` branch: rejected because development/production behavior is
  still required; only the dedicated test member is obsolete.

## Decision 4: Regenerate the pnpm lockfile from manifests

**Decision**: Patch workspace and application manifests first, remove
`allowBuilds.msw`, then run `corepack pnpm install --lockfile-only` with the pinned
pnpm 11.17.0. Validate determinism with `corepack pnpm install --frozen-lockfile` and
inspect the resulting direct and transitive graph.

**Rationale**: The lockfile is derived state. Regeneration safely removes packages
reachable only from deleted test dependencies while preserving integrity and required
production/build transitive dependencies. A trial regeneration showed Jest 30, Vitest,
Testing Library, Supertest, MSW, jsdom, and Istanbul/coverage families disappear.
The current shell defaults to Node 20.19.6, which cannot run the pinned pnpm release;
implementation must activate/install the manifest-required Node 24.18.0 before refreshing
the lockfile. A locally installed 24.18.1 can run it for diagnostics but emits an exact
engine-version warning and is not the documented final environment.

**Alternatives considered**:

- Hand-edit lockfile package entries: rejected because peer snapshots and integrity links
  are easy to corrupt.
- Require zero lockfile names containing `test` or `jest`: rejected because
  `@nestjs/cli -> webpack -> terser-webpack-plugin -> jest-worker@27.5.1` remains a
  legitimate production-build tool dependency.
- Use an unpinned global pnpm: rejected because it can create unrelated lockfile format or
  resolution changes.

## Decision 5: Clean generated state and verify source separately

**Decision**: Do not edit generated or installed content as authoritative source. Remove
stale generated artifacts through a clean install/build cycle, then verify project-owned
source and freshly generated state separately.

**Rationale**: Existing `apps/api/dist/jest.config.*`, web build-info references, Vitest
cache, `.next`, and `node_modules` are disposable outputs. A source cleanup can be correct
while stale local output still reflects the old graph.

**Alternatives considered**:

- Commit hand-edited generated files: rejected because the next build would overwrite
  them and source-of-truth configuration could remain wrong.
- Ignore generated state entirely: rejected because the success criteria also require a
  clean installation/build to demonstrate that removed dependencies do not return.

## Decision 6: Replace automated smoke checks with repeatable human verification

**Decision**: Use a time-boxed manual guide that runs once before and once after cleanup,
with separate API and frontend processes for controlled failure/recovery. Record evidence
for API contracts, validation errors, UI interactions, responsive behavior, database
lifecycle, seed idempotence, configuration failure, dependency residue, and quality
gates.

**Rationale**: This directly implements Constitution Principle IX and allows observed
before/after behavior to be compared. The canonical seed contains 25 products
(`TRAIN-001` through `TRAIN-025`, including two inactive products), giving stable manual
checks without fixtures.

**Alternatives considered**:

- Retain `verify:workspace` as a “verification script”: rejected because it automatically
  launches services and asserts responses, which is a prohibited smoke test.
- Use only lint/typecheck/build: rejected because those gates cannot prove runtime API,
  UI, database, recovery, or error behavior.
- Use `search=SKU` from historical guidance: rejected because canonical data does not
  guarantee that text; `search=TRAIN-001` is deterministic.

## Decision 7: Keep dangerous database operations outside the default flow

**Decision**: The standard guide uses migration status, idempotent seed, database
stop/start, and health recovery. It does not run `db:reset` or
`db:migrate:revert`. Negative configuration checks use process-scoped overrides instead
of editing existing environment files.

**Rationale**: Reset deletes the PostgreSQL volume and rollback can lose schema/data.
Neither is required when this feature makes no schema change. Process-scoped invalid
values provide safe evidence of validation behavior without risking committed secrets or
local configuration.

**Alternatives considered**:

- Reset the database during every verification: rejected as destructive and unnecessary.
- Mutate `.env` files for failure cases: rejected because values may be user-owned and
  accidental restoration errors could affect later checks.

## Decision 8: Skip contracts and ADR changes

**Decision**: Do not create a `contracts/` directory or an ADR for this feature. Add a
root README during implementation and retain the feature quickstart as the detailed
manual-verification contract.

**Rationale**: The cleanup changes repository maintenance only. HTTP, UI, database, and
production command behavior are explicitly unchanged, while Constitution 2.0.0 already
records the governing decision to prohibit automated tests.

**Alternatives considered**:

- Publish a new OpenAPI contract: rejected because no endpoint changes.
- Add an ADR duplicating the constitution amendment: rejected because it would add
  documentation without a distinct architecture decision.

## Delivery automation finding

No GitHub Actions, GitLab CI, CircleCI, Buildkite, Azure Pipelines, or equivalent delivery
workflow currently exists. Implementation records that there is no automated-test job and
does not create a replacement job.
