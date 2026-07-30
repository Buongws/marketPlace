<!--
Sync Impact Report
- Version change: 1.0.0 -> 2.0.0
- Modified principles:
  - I. Spec-Driven Development -> I. Spec-Driven Development
  - V. Frontend Data Access -> V. Frontend Data Access
  - VI. Backend API Quality -> VI. Backend API Quality
  - VII. Database Safety -> VII. Database Safety
  - IX. Testing and Quality Gates -> IX. Manual Verification and Lean Quality Gates
  - XII. Documentation -> XII. Documentation
- Added sections: none
- Removed sections: none
- Templates and command guidance:
  - ✅ updated: .specify/templates/constitution-template.md
  - ✅ updated: .specify/templates/plan-template.md
  - ✅ updated: .specify/templates/spec-template.md
  - ✅ updated: .specify/templates/tasks-template.md
  - ✅ updated: .agents/skills/speckit-specify/SKILL.md
  - ✅ updated: .agents/skills/speckit-plan/SKILL.md
  - ✅ updated: .agents/skills/speckit-tasks/SKILL.md
  - ✅ updated: .agents/skills/speckit-implement/SKILL.md
  - ✅ updated: .agents/skills/speckit-analyze/SKILL.md
  - ✅ updated: .agents/skills/speckit-checklist/SKILL.md
  - ✅ updated: .agents/skills/speckit-clarify/SKILL.md
  - ✅ reviewed: .agents/skills/speckit-constitution/SKILL.md
  - ✅ reviewed: .agents/skills/speckit-converge/SKILL.md
  - ✅ reviewed: .agents/skills/speckit-taskstoissues/SKILL.md
- Runtime guidance:
  - ✅ updated: specs/001-project-foundation/quickstart.md
  - ✅ reviewed: packages/contracts/README.md
  - ⚠ pending: README.md does not exist yet
- Follow-up TODOs:
  - TODO(RUNTIME_GUIDANCE): create README.md during project setup, before implementation,
    with the installation, environment, migration, manual verification, and run guidance
    required by Principle XII
  - TODO(HISTORICAL_ARTIFACTS): specs/001-project-foundation retains the approved
    historical testing plan; create a new cleanup feature rather than rewriting completed
    feature history
-->
# Marketplace Order Fulfillment Training Constitution

## Core Principles

### I. Spec-Driven Development

Every feature MUST have an approved specification, implementation plan, task list, and
objectively verifiable acceptance criteria before implementation begins. Specifications
MUST describe what users or the business need and why; technical decisions MUST live in
the implementation plan. Any code change that alters observable behavior MUST update the
relevant specification in the same change. This keeps implementation traceable to an
agreed outcome and prevents design decisions from being hidden in code.

### II. Modular Monolith First

The system MUST begin and remain a modular monolith until a documented use case proves
that another topology is necessary. Each business capability MUST have an explicit module
boundary, owned domain logic, and controlled interfaces to other modules. Microservices,
brokers, queues, Redis, CQRS, and other distributed patterns MUST NOT be introduced
without an approved plan that documents the concrete need, rejected simpler alternatives,
operational cost, and migration path. This preserves delivery speed while keeping future
separation possible.

### III. Type Safety and Boundary Validation

TypeScript strict mode is mandatory. Production code MUST avoid `any`, unsafe casts,
non-null assertions, and duplicated type definitions. Public functions and application
boundaries MUST declare explicit input and output types. All external input MUST be
validated at runtime before it enters domain logic. A single owned definition MUST be
reused where a concept crosses layers. Compile-time types and runtime validation together
prevent invalid state from silently crossing system boundaries.

### IV. Frontend UI Discipline

Ant Design is the default component system. Existing Ant Design components MUST be used
before a custom component is created. Tailwind CSS MAY be used only for layout, spacing,
responsive behavior, and small utility styling; SCSS and CSS Modules MUST NOT be used.
Conditional class names MUST use `clsx`. Established collection and object operations
MUST use `lodash-es` when it already provides the required behavior. A generic UI
abstraction MUST NOT be created until at least two concrete use cases exist. These rules
maintain a coherent UI without creating a second, ungoverned component system.

### V. Frontend Data Access

Axios MUST be the HTTP transport layer. TanStack Query MUST own asynchronous server state,
caching, retries, invalidation, and mutations. UI components MUST NOT call Axios directly;
requests MUST live in the owning feature's API module. Each feature MUST define and use a
consistent query-key convention. This separation keeps components focused on rendering
and makes server-state behavior predictable and manually verifiable.

### VI. Backend API Quality

Every endpoint MUST be versioned and documented in OpenAPI. Request DTOs MUST perform
runtime validation and whitelist accepted properties. All errors MUST use one documented
response structure and include a request ID. List endpoints MUST follow the project's
single pagination, filtering, and sorting conventions. Controllers MUST delegate business
rules to application or domain services and MUST NOT contain business logic. These
contracts make the API consistent for clients and keep domain behavior independently
verifiable.

### VII. Database Safety

PostgreSQL is the primary database. Every schema change MUST be delivered through a
TypeORM migration. Database synchronization MUST remain disabled in every environment.
Transactions and database constraints, including unique constraints, MUST enforce
critical invariants where concurrent operations could otherwise violate them. Schema
changes without forward and rollback considerations MUST NOT be merged. These controls
make data evolution repeatable and protect order-fulfillment correctness under concurrency.

### VIII. Security by Default

All request properties MUST be validated and whitelisted. Applications MUST use secure
HTTP headers, restricted CORS, rate limiting, and validated environment configuration.
Secrets MUST NOT be committed. Logs and errors MUST NOT expose passwords, access tokens,
secrets, or sensitive payment data. Security controls MUST be part of the normal
implementation and review path, not deferred cleanup, because marketplace and fulfillment
data crosses trust boundaries.

### IX. Manual Verification and Lean Quality Gates

Automated test suites and their supporting infrastructure MUST NOT be maintained in this
training project. This prohibition includes unit, integration, end-to-end, smoke, and
database tests; test-only databases and environments; fixtures, mocks, coverage
configuration, test-only dependencies, test commands, and test jobs in delivery
workflows. Every change MUST instead define a repeatable manual verification procedure
mapped to its acceptance scenarios and record pass/fail evidence before merge. Database
changes MUST include manual forward and rollback verification using disposable local
data. Pull requests MUST pass lint, typecheck, and applicable production builds. Bugs
MUST document manual reproduction before the fix and manual confirmation afterward. This
policy deliberately trades automated regression protection for lower implementation and
maintenance effort while retaining explicit human accountability for release quality.

### X. Simplicity and Maintainability

Implementations MUST prefer direct, readable solutions over speculative abstractions.
Dumping-ground files such as `common.ts`, `helpers.ts`, and `utils.ts` MUST NOT be created.
Shared code MUST have a clear owner and a documented reason for being shared. Dead code
and unused dependencies MUST be removed. Every completed task MUST leave the repository
in a runnable state. This limits accidental coupling and makes the training project easy
to understand, change, and operate.

### XI. Observability

Backend requests MUST emit structured logs correlated by request ID. Errors MUST include
enough operational context to investigate the failure without exposing secrets or
sensitive data. Health endpoints MUST report application and database availability.
Features that add important business transitions MUST define the log events needed to
trace those transitions. Observability is part of correctness because failures in order
fulfillment must be diagnosable.

### XII. Documentation

The README MUST document installation, environment configuration, migrations, manual
verification, and run instructions. Significant architecture decisions MUST be recorded
as ADRs. Every feature specification MUST contain acceptance criteria and known
trade-offs, and its plan MUST link any ADR it creates or changes. Documentation MUST be
updated in the same change as the behavior or decision it describes. This keeps
operational knowledge and design intent available to future contributors.

## Required Delivery Workflow

Work MUST proceed through the following gates:

1. The feature specification is approved with prioritized user scenarios, functional
   requirements, measurable success criteria, acceptance criteria, assumptions, edge
   cases, and known trade-offs.
2. The implementation plan records architecture, module ownership, data and API contracts,
   security controls, observability, migrations, manual verification strategy, and any ADR
   impact.
3. The task list maps implementation and manual verification work to the specification and
   plan, preserves a runnable repository after each task, excludes automated test artifacts,
   and includes final quality-gate checks.
4. Implementation begins only after the first three artifacts are approved.
5. Review verifies traceability from changed behavior to specification, plan, tasks, manual
   verification evidence, and documentation, then runs lint, typecheck, and production
   builds.

A failed gate MUST block progression. Any justified complexity MUST be recorded in the
plan's Complexity Tracking section with the concrete need and simpler alternative that was
rejected.

## Architecture and Technology Constraints

- Business capabilities MUST expose deliberate module interfaces; cross-module access to
  internal controllers, persistence details, or private types is prohibited.
- Frontend work MUST use Ant Design, Tailwind CSS within its limited role, `clsx`,
  `lodash-es`, Axios feature API modules, and TanStack Query as governed above.
- Backend work MUST provide versioned OpenAPI contracts, validated DTOs, consistent list
  semantics, request-correlated errors, and controller-to-service delegation.
- Persistence work MUST use PostgreSQL, TypeORM migrations, transactions, and constraints
  appropriate to the invariant.
- Plans and task lists MUST exclude automated test suites and supporting test
  infrastructure. They MUST provide manual verification steps and expected outcomes for
  each acceptance scenario.
- Plans proposing a prohibited distributed technology MUST document the proven use case
  and receive explicit approval through the plan's Constitution Check before
  implementation, as permitted by Principle II.

## Governance

This constitution supersedes conflicting project practices, templates, and local
conventions. All specifications, plans, task lists, code reviews, and pull requests MUST
verify compliance. A reviewer MUST reject an unexplained violation of a MUST rule.

Amendments require an approved written proposal that states the motivation, affected
principles, compatibility impact, and required migration or template updates. The
constitution and all dependent Spec Kit artifacts MUST be updated together. Ratification
and amendment dates use ISO `YYYY-MM-DD`.

Versions follow semantic versioning:

- MAJOR for removal or backward-incompatible redefinition of a governing principle.
- MINOR for a new principle or materially expanded mandatory guidance.
- PATCH for non-semantic clarification, wording, or correction.

Compliance is reviewed at specification approval, before and after implementation design,
during task generation, and at pull-request review. Deviations from a MUST rule require a
constitution amendment; they cannot be approved only in code review. The plan's Complexity
Tracking section MAY document constitution-permitted complexity when the constitution
explicitly allows a justified use case.

**Version**: 2.0.0 | **Ratified**: 2026-07-30 | **Last Amended**: 2026-07-30
