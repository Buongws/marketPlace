# Data Model: Initial Project Foundation

**Date**: 2026-07-30

**Branch**: `001-project-foundation`

## Product aggregate

The Product capability owns the only business persistence model in this feature.

| Field | PostgreSQL representation | Domain/API representation | Rules |
|-------|---------------------------|---------------------------|-------|
| `id` | `uuid` primary key | UUID string | Generated once; immutable |
| `sku` | `varchar(64)` | string | Required, trimmed, uppercase canonical form, unique |
| `name` | `varchar(200)` | string | Required, trimmed, 1–200 characters |
| `price` | `numeric(12,2)` | decimal string | Required, greater than or equal to `0.00`, exactly two fractional digits in responses |
| `currency` | `char(3)` | string | Required uppercase ISO 4217 code; seed uses `USD` |
| `status` | constrained text/enum | `ACTIVE` or `INACTIVE` | Required; used by server-side filter |
| `createdAt` | `timestamptz` | ISO 8601 string | Set on insert; immutable |
| `updatedAt` | `timestamptz` | ISO 8601 string | Set on insert and every persisted update |

### Database invariants

- Primary key: `PK_products_id`.
- Unique constraint: `UQ_products_sku`.
- Price check: `price >= 0`.
- Currency check: exactly three uppercase ASCII letters.
- Status check or PostgreSQL enum: `ACTIVE` or `INACTIVE`.
- Default-order index: descending `created_at` plus ascending `id`.
- Status/default-order index: `status`, descending `created_at`, ascending `id`.

The migration names constraints explicitly so rollback and diagnostics are stable.

### Domain states

```text
ACTIVE   -> visible in unfiltered results; matches ACTIVE filter
INACTIVE -> visible in unfiltered results; matches INACTIVE filter
```

This read-only foundation has no public status transition. Seed execution may converge a
canonical seeded record from either state to its declared state.

### Seed ownership

The seed contains at least 25 canonical products so the default 20-row page has a second
page. Each canonical row has a stable SKU and all fields except `id` and timestamps are
declared in source. The transaction performs an upsert keyed by SKU:

1. insert missing canonical SKUs;
2. update canonical fields for an existing seeded SKU;
3. leave rows with non-canonical SKUs untouched;
4. commit all changes or none.

The database unique constraint, not an application pre-check, protects against concurrent
duplicate SKU creation.

## Product list request

| Field | Type | Default | Validation | Meaning |
|-------|------|---------|------------|---------|
| `page` | integer | `1` | `>= 1` | Requested server-side page |
| `limit` | integer | `20` | `1..100` | Rows per page |
| `sortBy` | string | `createdAt:DESC` | `<allowedField>:<ASC\|DESC>` | One explicit sort; `id ASC` is always appended as tie-breaker |
| `search` | string | absent | trimmed, 1–100 chars | Case-insensitive match against name or SKU |
| `status` | ProductStatus | absent | `ACTIVE` or `INACTIVE` | Exact status filter |

No additional query fields are accepted. Validation completes before a repository query
is executed. Invalid input produces the standard API error and no product data.

Allowed explicit sort fields are `name`, `sku`, `price`, `status`, `createdAt`, and
`updatedAt`. The stable identifier is a tie-breaker rather than a public sort option.

## Paginated product result

```text
PaginatedProductResult
├── data: Product[]
└── meta
    ├── currentPage: positive integer
    ├── pageSize: integer 1..100
    ├── totalItems: non-negative integer
    └── totalPages: non-negative integer
```

For a page beyond the end:

- `data` is empty;
- `currentPage` remains the requested page;
- `pageSize` remains the effective limit;
- `totalItems` is the actual matching count;
- `totalPages` is the actual matching page count.

Every response calculates its rows and metadata from the currently committed matching data
for that request. If products are added, removed, or changed between page requests, the
next response returns the new `totalItems`, `totalPages`, and corresponding rows. The
foundation does not retain a cross-request catalog snapshot.

## API error

| Field | Type | Rules |
|-------|------|-------|
| `statusCode` | integer | Actual HTTP status |
| `code` | string | Stable machine-readable error code |
| `message` | string | User-safe summary |
| `errors` | array | Field-level items; empty when not applicable |
| `path` | string | Request path without origin or secret query values |
| `requestId` | string | Valid accepted request ID or generated UUID |
| `timestamp` | string | UTC ISO 8601 timestamp |

Validation error items contain `field`, stable `code`, and user-safe `message`. They do
not echo rejected values. Internal errors use a generic message and never return stack
traces.

## Health result

### Healthy

```text
HealthResult
├── overall: HEALTHY
├── application.status: HEALTHY
├── database.status: HEALTHY
└── timestamp: ISO 8601 UTC string
```

### Database unavailable

The response status is 503 and includes all standard API error fields plus:

```text
overall: UNHEALTHY
application.status: HEALTHY
database.status: UNHEALTHY
```

No host, port, database name, username, password, connection string, driver error, or
stack trace appears in either health result.

## Frontend product-list state

The UI state is derived from TanStack Query plus the normalized request:

| State | Condition | Required presentation |
|-------|-----------|-----------------------|
| Initial loading | No successful data and first request pending | Table-area loading indicator/skeleton |
| Empty | Successful response with `data.length === 0` | Ant Design Empty with context-appropriate text |
| Populated | Successful response with rows | Table and server-provided totals |
| Initial error | No successful data and request failed | Full error Result and retry action |
| Refreshing | Successful data exists and next request pending | Retain table; show unobtrusive progress |
| Retained-data error | Successful data exists and newer request failed | Retain last rows; prominent Alert and retry exact failed request |
| Recovered | Retry succeeds | Replace error with empty or populated result for failed request |

Changing page size resets page to 1. Changing search or status also resets page to 1 so a
previous high page cannot conceal valid matching results.
