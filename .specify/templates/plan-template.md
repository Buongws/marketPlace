# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: [e.g., Python 3.11, Swift 5.9, Rust 1.75 or NEEDS CLARIFICATION]

**Primary Dependencies**: [e.g., FastAPI, UIKit, LLVM or NEEDS CLARIFICATION]

**Storage**: [if applicable, e.g., PostgreSQL, CoreData, files or N/A]

**Manual Verification**: [Repeatable scenarios, required environment, evidence to record,
or NEEDS CLARIFICATION]

**Target Platform**: [e.g., Linux server, iOS 15+, WASM or NEEDS CLARIFICATION]

**Project Type**: [e.g., library/cli/web-service/mobile-app/compiler/desktop-app or NEEDS CLARIFICATION]

**Performance Goals**: [domain-specific, e.g., 1000 req/s, 10k lines/sec, 60 fps or NEEDS CLARIFICATION]

**Constraints**: [domain-specific, e.g., <200ms p95, <100MB memory, offline-capable or NEEDS CLARIFICATION]

**Scale/Scope**: [domain-specific, e.g., 10k users, 1M LOC, 50 screens or NEEDS CLARIFICATION]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Artifact readiness**: Confirm the approved specification contains acceptance criteria
  and known trade-offs. Implementation MUST NOT begin until the plan and task list are
  approved.
- **Architecture**: Identify the owning business module and its public boundary. Confirm
  the design remains a modular monolith, or record the approved documented use case and
  simpler alternatives for any distributed pattern.
- **Type and input safety**: Confirm TypeScript strict mode, explicit boundary types,
  runtime validation, and no planned `any`, unsafe casts, non-null assertions, or duplicate
  type definitions.
- **Frontend discipline**: If applicable, confirm Ant Design reuse, limited Tailwind use,
  `clsx`, `lodash-es`, feature-owned Axios API modules, TanStack Query, and consistent query
  keys.
- **API quality**: If applicable, confirm versioned OpenAPI contracts, validated and
  whitelisted DTOs, the standard request-ID error shape, consistent list semantics, and
  controllers without business logic.
- **Data safety**: If applicable, confirm PostgreSQL, TypeORM migrations, disabled
  synchronization, and transaction/constraint enforcement of critical invariants.
- **Security**: Confirm secure headers, restricted CORS, rate limiting, environment
  validation, secret handling, and redaction requirements.
- **Manual verification**: Map every acceptance scenario to repeatable human-executed
  steps and expected evidence. Confirm the plan adds no automated test suites, test-only
  infrastructure, or test commands. Include lint, typecheck, and production builds.
- **Operations and documentation**: Confirm structured request-ID logs, health reporting,
  README impact, ADR impact, and a runnable quickstart validation path.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Expand the owning capability and feature with real paths.
  Preserve the modular-monolith and feature-ownership boundaries shown here.
-->

```text
backend/
├── src/
│   ├── modules/
│   │   └── [business-capability]/
│   │       ├── domain/
│   │       ├── application/
│   │       ├── infrastructure/
│   │       └── api/
│   └── platform/
│       ├── config/
│       ├── database/
│       ├── logging/
│       └── security/

frontend/
├── src/
│   ├── features/
│   │   └── [feature]/
│   │       ├── api/
│   │       ├── components/
│   │       ├── hooks/
│   │       └── pages/
│   └── app/
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above, including business-module ownership and allowed dependencies]

## Operational Design

**Request Correlation & Structured Logging**: [Request-ID propagation, structured events,
and sensitive-data redaction]

**Health & Availability**: [Application and PostgreSQL health behavior]

**Security Controls**: [Input whitelisting, headers, CORS, rate limiting, environment
validation, and secrets handling]

**Migration & Invariant Strategy**: [TypeORM migrations, transactions, unique constraints,
and rollback considerations, or N/A with rationale]

**Manual Verification Strategy**: [Human-executed acceptance flows, expected outcomes,
evidence capture, bug reproduction/confirmation, and lint/typecheck/build commands]

**Documentation & ADR Impact**: [README updates, known trade-offs, and ADRs created or
updated]

## Complexity Tracking

> **Fill ONLY for complexity explicitly permitted by the constitution after a documented
> use case. A deviation from any other MUST rule requires a constitution amendment and
> cannot be approved in this plan.**

| Permitted Complexity | Documented Need | Simpler Alternative Rejected Because |
|----------------------|-----------------|--------------------------------------|
| [e.g., message broker under Principle II] | [proven use case] | [why in-process handling is insufficient] |
