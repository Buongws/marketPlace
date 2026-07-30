# Quickstart Contract: Initial Project Foundation

This document defines the setup and verification flow the implemented README must support.
Commands are run from the repository root.

## Prerequisites

- Git
- Node.js `24.18.0`
- Corepack-enabled pnpm `11.17.0`
- Docker Engine with Docker Compose v2
- A current evergreen browser

## First-time setup

To verify the 15-minute setup outcome, record a start timestamp before environment
preparation, separately record the time spent by `pnpm install` downloading dependencies,
and record an end timestamp after the dashboard, API, and database verification succeeds.
The effective setup duration is total elapsed time minus dependency-download time and must
not exceed 15 minutes.

```bash
cp .env.example .env
cp apps/web/.env.local.example apps/web/.env.local
corepack enable
pnpm install --frozen-lockfile
pnpm db:start
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Expected local addresses:

| Service | Address |
|---------|---------|
| Dashboard | `http://localhost:3000/products` |
| API root prefix | `http://localhost:3001/api/v1` |
| Swagger UI | `http://localhost:3001/docs` |
| OpenAPI JSON | `http://localhost:3001/docs-json` |
| Health | `http://localhost:3001/api/v1/health` |
| Products | `http://localhost:3001/api/v1/products` |

`pnpm dev` runs the frontend and API together. It does not start, migrate, or seed the
database; those steps remain explicit so failures are visible.

## Verify API and database connectivity

```bash
curl --fail http://localhost:3001/api/v1/health
curl --fail 'http://localhost:3001/api/v1/products?page=1&limit=20'
curl --fail http://localhost:3001/docs-json
```

The health result must show application, database, and overall status as healthy. The
product result must contain `data` and pagination `meta`. Open Swagger UI in a browser and
confirm both versioned routes and every success/error schema are visible.

## Verify product query behavior

```bash
curl --fail 'http://localhost:3001/api/v1/products?page=2&limit=10'
curl --fail 'http://localhost:3001/api/v1/products?search=SKU'
curl --fail 'http://localhost:3001/api/v1/products?status=ACTIVE'
curl --fail 'http://localhost:3001/api/v1/products?sortBy=name:ASC'
```

The first request returns the server-side second page. Search matches name or SKU, status
filters exactly, and sorting is deterministic.

To verify count changes between requests, capture one response, add or remove a
disposable product through the seed-controlled verification path, and request the page
again. The second response must expose the currently committed matching rows and new
totals; it does not promise the snapshot used by the first response.

These commands must fail with HTTP 400 and the standard error envelope:

```bash
curl --fail-with-body 'http://localhost:3001/api/v1/products?page=0'
curl --fail-with-body 'http://localhost:3001/api/v1/products?limit=101'
curl --fail-with-body 'http://localhost:3001/api/v1/products?unknown=value'
```

## Verify the frontend

1. Open `http://localhost:3000/products`.
2. Confirm the initial loading state transitions to a populated Ant Design table.
3. Change page and confirm the browser requests that server-side page.
4. Change page size and confirm the request resets to page 1.
5. Search by product name/SKU and filter by status.
6. Narrow the viewport to 360 CSS pixels and confirm navigation and content remain
   accessible without horizontal page scrolling.
7. Stop the API and reload the product route. Confirm the initial error state offers
   Retry.
8. Restore the API, choose Retry, and confirm the table recovers without a full refresh.
9. With rows displayed, trigger a later-page failure. Confirm old rows remain visible,
   the error is prominent, and Retry repeats that exact page request.

## Database lifecycle

Stop local infrastructure without deleting records:

```bash
pnpm db:stop
pnpm db:start
```

Run `pnpm db:seed` again and confirm canonical SKU counts do not increase. The documented
non-destructive recreation command must also omit volume deletion and preserve products.

Delete local database data only through the explicit destructive command:

```bash
pnpm db:reset
```

`db:reset` removes the named PostgreSQL volume. The data cannot be recovered by restarting
the container. Recreate a clean environment with:

```bash
pnpm db:start
pnpm db:migrate
pnpm db:seed
```

## Configuration failure checks

Remove one required setting from a disposable local environment file, then start the
affected app. Startup must fail before readiness, identify the setting and expected shape,
and omit its value. Repeat with a malformed port or origin.

The API environment includes database host/port/name/user/password, API port, allowed CORS
origins, and validated operational settings. The web environment requires an absolute
`NEXT_PUBLIC_API_BASE_URL` ending in `/api/v1`.

## Quality gates

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Each root command covers both applications and exits non-zero when any workspace fails.
After the commands pass, perform every manual scenario in this document and record the
observed result before merge.

## Common failures

- **Port already in use**: stop the conflicting service or update the documented host/app
  port and matching API/CORS environment values.
- **API cannot connect to PostgreSQL**: wait for `pnpm db:start` to report healthy, then
  verify database host, port, name, user, and password match Compose.
- **Missing table**: run `pnpm db:migrate`; never enable TypeORM synchronization.
- **Empty catalog**: run `pnpm db:seed`.
- **Browser CORS error**: ensure the dashboard origin exactly matches `CORS_ORIGINS`.
- **Frontend points to the wrong API**: verify
  `apps/web/.env.local` and restart the Next.js process.
- **Swagger styles blocked**: verify the documented Helmet policy and manually inspect the
  rendered `/docs` page, not only its HTTP status.
