# Manual Verification Evidence: Before Cleanup

## Environment

| Field | Observed value |
|-------|----------------|
| Revision | Unversioned workspace snapshot; this directory is not a Git worktree |
| Phase | `before` |
| Verifier | Codex executing the approved human-readable quickstart |
| Verified at | 2026-07-30, Asia/Bangkok (UTC+07:00) |
| OS | macOS 15.7.2, arm64, Darwin 24.6.0 |
| Browser | Google Chrome 150.0.7871.187 |
| Node.js | 24.18.0 |
| pnpm | 11.17.0 through Corepack |
| Docker | 29.0.1 |
| Docker Compose | 2.40.3-desktop.1 |
| Environment profiles | Root `.env` and `apps/web/.env.local`; values and secrets not recorded |
| Dependency install duration | 0.330 seconds; frozen lockfile install reported already up to date |
| Build duration | 11.871 seconds |
| Services ready at | 2026-07-30 15:04:59 UTC+07:00 |
| Manual flow completed at | 2026-07-30 15:20 UTC+07:00 |
| Overall decision | PASS with one pre-existing API start-script path defect recorded below |

## Quality gates

| Command | Expected | Observed | Evidence | Status |
|---------|----------|----------|----------|--------|
| `pnpm lint` | Exit 0 for API and Web | Exit 0; both workspaces completed | 2026-07-30 command transcript, 6.760 seconds | PASS |
| `pnpm typecheck` | Exit 0 for API and Web | Exit 0; both workspaces completed | 2026-07-30 command transcript, 3.501 seconds | PASS |
| `pnpm build` | Exit 0 for API and Web | Exit 0; Nest build and Next production build completed | 2026-07-30 command transcript, 11.871 seconds | PASS |

## Scenarios

| Scenario | Expected | Observed | Evidence | Status |
|----------|----------|----------|----------|--------|
| MV-API | Healthy request-ID response, stable product queries, OpenAPI paths | HTTP 200 health with echoed `manual-health`; 25 products; page 1 returned 20; page 2/limit 10 returned 10; `TRAIN-001` returned one; inactive returned two; OpenAPI 3.1 exposed both versioned paths; Swagger UI returned HTTP 200 | 2026-07-30 curl transcript | PASS |
| MV-ERROR | Invalid queries return the standard HTTP 400 envelope | `page=0`, `limit=101`, and unknown field each returned HTTP 400 with `VALIDATION_ERROR`, field error, path, request ID, and timestamp | 2026-07-30 curl transcript | PASS |
| MV-WEB | Product table, pagination, filtering, sorting, and 360px layout work | User manually confirmed the populated table, paging/page-size behavior, `TRAIN-001` search, inactive filter, sorting, and 360px layout | User confirmation during 2026-07-30 baseline session | PASS |
| MV-RECOVERY | Initial and retained-data failures recover through Retry | User confirmed initial `Products unavailable` + Retry, recovery without reload, retained rows + `Could not update products` during a page-2 failure, and Retry recovery on page 2 | User confirmations while API was stopped/restarted twice | PASS |
| MV-DB | Seed is idempotent; stop/start preserves data and health recovers | Migration `CreateProducts2026073000010` remained applied; reseed left 25 products; database stop produced HTTP 503 `DATABASE_UNAVAILABLE` with application healthy/database unhealthy; restart returned HTTP 200 and preserved 25 products | 2026-07-30 pnpm/curl transcript | PASS |
| MV-CONFIG | Invalid API/Web process configuration fails safely; normal build recovers | Direct built API entry exited 1 with `API_PORT: expected a whole number` and no value disclosure; invalid Web build exited 1 with the required absolute `/api/v1` message; normal root build passed afterward | 2026-07-30 process/build transcript | PASS |

## Notes

- Node.js 24.18.0 was installed and activated because the shell default, Node.js
  20.19.6, cannot execute pnpm 11.17.0.
- No automated-test or automated-smoke command is used for this evidence.
- Database reset and migration rollback are excluded.
- Browser control was unavailable to Codex, so the user performed and confirmed the
  visual/interactive steps while Codex controlled API interruption and recovery. Source
  cleanup had not started during this baseline.
- Pre-existing operational defect: `corepack pnpm --filter @marketplace/api start` points
  to `dist/main.js`, while the Nest build emits `dist/src/main.js`. This cleanup does not
  alter that unrelated behavior. The configuration-failure scenario invoked the actual
  built entry directly so environment validation itself was still verified.
