# Data Model: Cleanup Classification and Manual Evidence

This feature introduces no runtime entity, database table, migration, or persisted
business-data change. The following records are planning and review artifacts used to
make cleanup decisions and manual evidence auditable.

## Cleanup Candidate

Represents one project-owned source, configuration, dependency, generated artifact, or
documentation item reviewed during cleanup.

| Field | Type | Rules |
|-------|------|-------|
| `identifier` | path or package name | Required and unique within the inventory |
| `category` | enum | `source`, `runner`, `environment`, `fixture`, `mock`, `command`, `dependency`, `lock-entry`, `delivery`, `documentation`, `generated` |
| `owner` | enum | `root`, `api`, `web`, `database`, `delivery`, `documentation`, `third-party` |
| `productionReachable` | boolean | Required for dependencies and ambiguous runtime files |
| `disposition` | enum | `remove`, `preserve`, `exclude` |
| `reason` | text | Required; must explain test-only purpose or production/historical need |
| `requirements` | requirement IDs | At least one of FR-001 through FR-015 |
| `evidence` | path/reference | Required before final verification |

Validation rules:

- `remove` is valid only when the item is project-owned and has no required production
  behavior.
- `preserve` requires a concrete runtime, build, security, operations, or data reason.
- `exclude` is limited to historical records, required third-party internals, or
  disposable generated content.
- A name match alone cannot determine disposition.

## Dependency Residue

Represents a direct or transitive package reviewed after manifest edits and lockfile
regeneration.

| Field | Type | Rules |
|-------|------|-------|
| `package` | package name and version | Required |
| `workspace` | root/API/web | Required |
| `relationship` | enum | `direct`, `transitive` |
| `productionReachable` | boolean | Derived from the regenerated dependency graph |
| `reachableFrom` | dependency path | Required for any retained test-related name |
| `disposition` | enum | `removed`, `retained` |
| `reason` | text | Required |

Validation rules:

- Every direct dependency used exclusively for automated testing must be removed.
- A transitive package is removed when no retained manifest path reaches it after lockfile
  regeneration.
- A test-related transitive name may remain only with a retained dependency path, such as
  the Nest CLI build chain that uses `jest-worker`.

## Manual Verification Record

Captures human-executed before/after verification for review.

| Field | Type | Rules |
|-------|------|-------|
| `revision` | commit/revision identifier | Required |
| `phase` | enum | `before`, `after` |
| `verifier` | text | Required |
| `verifiedAt` | timestamp with timezone | Required |
| `environment` | text | OS, browser, Node, pnpm, Docker, and non-secret profile names |
| `serviceReadyAt` | timestamp | Required for the 30-minute measurement |
| `completedAt` | timestamp | Required |
| `scenarios` | Scenario Result[] | Must cover every quickstart scenario |
| `qualityGates` | Gate Result[] | Lint, typecheck, and production build |
| `residueReview` | review reference | Scope, exclusions, and classified false positives |
| `differences` | text | Required in the `after` phase; `none` is valid |
| `overallDecision` | enum | `pass`, `fail` |

### Scenario Result

| Field | Type | Rules |
|-------|------|-------|
| `scenarioId` | identifier | Required and unique within one record |
| `expected` | text/reference | Required |
| `observed` | text | Required |
| `evidencePath` | path/reference | Required |
| `status` | enum | `pass`, `fail` |

### Gate Result

| Field | Type | Rules |
|-------|------|-------|
| `command` | enum | `pnpm lint`, `pnpm typecheck`, `pnpm build` |
| `exitCode` | integer | Must be `0` for overall pass |
| `evidencePath` | path/reference | Required |

## Relationships

- One cleanup inventory contains many **Cleanup Candidates**.
- A dependency candidate can be detailed by one or more **Dependency Residue** records.
- One revision/phase produces one **Manual Verification Record**.
- One verification record contains many **Scenario Results** and exactly three
  **Gate Results**.
- The after record is compared with the before record to establish production parity.

## State transitions

```text
Discovered
  → Classified
      → Removed
      → Preserved
      → Excluded
  → Verified
```

- A candidate cannot move from `Discovered` directly to `Removed`.
- A preserved or excluded candidate must retain its rationale through final review.
- `Verified` requires source inventory review, clean dependency/build state, and an
  `after` manual record.
- Overall `pass` requires every scenario and quality gate to pass and no unexplained
  before/after difference.
