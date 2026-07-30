# Feature Specification: Dashboard Foundation Completion

**Feature Branch**: `not-created-no-branch-hook`

**Created**: 2026-07-30

**Status**: Draft

**Input**: User description: "Hoàn thiện các phần còn thiếu của project foundation sau khi project đã chuyển sang manual verification. Phạm vi: tạo dashboard shell dùng chung cho frontend; tạo collapsible sidebar, top header, breadcrumb và route-aware navigation; tích hợp trang Products hiện tại vào dashboard layout; responsive tại 360px, 768px, 1024px và 1440px; hoàn thiện ESLint architecture guardrails để ngăn feature import trực tiếp Axios, application/domain import persistence implementation, sử dụng SCSS hoặc CSS Modules ngoài conventions hiện tại, vi phạm package/contracts boundary; viết ADR cho modular monolith và pnpm workspace; sửa API production start script để chạy đúng output sau build; cập nhật README/handover nếu quy trình startup thay đổi; xác minh clean startup bằng Docker, migration, seed, API và frontend. Không được tạo hoặc khôi phục bất kỳ automated test nào, gồm unit, integration, e2e, smoke, fixtures, mocks, test database, test environment, test dependency, test script hoặc CI test job. Acceptance verification chỉ gồm: pnpm install --frozen-lockfile, pnpm db:start, pnpm db:migrate, pnpm db:seed, pnpm lint, pnpm typecheck, pnpm build, manual verification giao diện tại các viewport yêu cầu, manual verification API health, products, Swagger và production start."

## User Scenarios & Acceptance *(mandatory)*

### User Story 1 - Navigate the Product Workspace in a Shared Dashboard (Priority: P1)

As a marketplace operator or developer, I can open the application and use a consistent dashboard frame to reach the existing Products page without losing product-list behavior.

**Why this priority**: The dashboard shell is the visible foundation for future marketplace workflows, and the existing Products page is the current end-to-end business slice that must remain usable.

**Manual Verification**: Start the frontend against the running backend and seeded data. Open the Products route, use the navigation elements to confirm the current route, inspect the breadcrumb, and verify the product page still shows product data, pagination, loading, empty, and retryable error states as applicable.

**Acceptance Scenarios**:

1. **Given** the application is open at a dashboard route, **When** the page renders, **Then** the user sees a shared layout containing persistent navigation, a top header, main content area, and route context.
2. **Given** the user opens the Products route, **When** products are available, **Then** the existing Products page appears inside the dashboard content area and retains its current data, search, filter, pagination, loading, empty, and error behaviors.
3. **Given** the user is on the Products route, **When** they inspect the navigation and breadcrumb, **Then** both clearly identify Products as the current location.
4. **Given** the user navigates between available dashboard destinations, **When** the route changes, **Then** the sidebar active item, header context, breadcrumb, and main content remain synchronized with the route.

---

### User Story 2 - Use the Dashboard Across Required Viewports (Priority: P1)

As a reviewer, I can manually verify the dashboard at the required viewport widths and confirm the layout remains readable, navigable, and usable.

**Why this priority**: The dashboard becomes the primary application frame, so poor responsive behavior would block practical use on common device widths.

**Manual Verification**: Open the dashboard and Products page at 360px, 768px, 1024px, and 1440px viewport widths. Record screenshots or notes showing navigation state, breadcrumb visibility, header behavior, product table usability, and absence of horizontal page-level overflow.

**Acceptance Scenarios**:

1. **Given** the viewport is 360px wide, **When** the dashboard loads, **Then** navigation remains reachable, the header and breadcrumb do not obscure content, and the Products page can be used without page-level horizontal scrolling.
2. **Given** the viewport is 768px wide, **When** the dashboard loads, **Then** the layout presents navigation and content in a compact but readable arrangement.
3. **Given** the viewport is 1024px wide, **When** the dashboard loads, **Then** the user can use the sidebar, header, breadcrumb, and Products page without content overlap.
4. **Given** the viewport is 1440px wide, **When** the dashboard loads, **Then** available space is used cleanly without stretched controls, orphaned navigation, or excessive whitespace that harms scanning.
5. **Given** the sidebar supports collapsed and expanded states, **When** the user toggles it at supported widths, **Then** the state change is clear, reversible, and does not hide the current page content.

---

### User Story 3 - Enforce Foundation Architecture Boundaries (Priority: P1)

As a maintainer, I want repository guardrails that prevent known architecture boundary violations so future work stays aligned with the approved modular-monolith foundation.

**Why this priority**: The project has moved to manual verification, so static guardrails are the primary repeatable defense against accidental architecture drift.

**Manual Verification**: Run the approved lint gate and review representative source paths to confirm the repository blocks prohibited direct transport imports, persistence leakage into application or domain logic, unsupported stylesheet patterns, and package/contracts boundary violations.

**Acceptance Scenarios**:

1. **Given** feature code attempts to import the HTTP transport directly instead of using its owned API boundary, **When** the lint gate is run, **Then** the violation is reported and the quality gate fails.
2. **Given** application or domain code attempts to import a persistence implementation directly, **When** the lint gate is run, **Then** the violation is reported and the quality gate fails.
3. **Given** source code introduces SCSS or CSS Modules outside the currently approved styling conventions, **When** the lint gate is run, **Then** the violation is reported and the quality gate fails.
4. **Given** code crosses the package/contracts boundary in a prohibited direction, **When** the lint gate is run, **Then** the violation is reported and the quality gate fails.
5. **Given** code follows the approved feature API, module, styling, and contracts boundaries, **When** the lint gate is run, **Then** these guardrails do not produce false-positive failures.

---

### User Story 4 - Start Production Output Reliably (Priority: P2)

As an operator or reviewer, I can build the applications and start the API from the produced production output using documented commands.

**Why this priority**: A successful build is insufficient if the documented production start path points at the wrong output or requires hidden local behavior.

**Manual Verification**: From a clean startup sequence, install dependencies, start the database, apply migrations, seed data, build the repository, start the API using the production start path, and verify health, products, and API documentation endpoints manually.

**Acceptance Scenarios**:

1. **Given** the repository has been built successfully, **When** the API production start command is run, **Then** it starts from the build output without referencing missing source-time paths.
2. **Given** the API is running in production-start mode with a migrated and seeded database, **When** a reviewer checks health, products, and API documentation, **Then** each endpoint is reachable and returns the expected externally visible result.
3. **Given** startup instructions have changed, **When** a developer reads the current README or handover guide, **Then** the documented commands match the working startup, migration, seed, build, and production-start sequence.

---

### User Story 5 - Preserve Manual-Verification-Only Delivery (Priority: P2)

As a maintainer, I can complete the foundation work without reintroducing automated test infrastructure or changing the approved acceptance gates.

**Why this priority**: The constitution now explicitly replaces automated testing with manual verification and lean static/build quality gates.

**Manual Verification**: Review project-owned files, manifests, commands, and delivery guidance after implementation. Confirm no unit, integration, end-to-end, smoke, fixture, mock, test database, test environment, test dependency, test script, or CI test job was created or restored.

**Acceptance Scenarios**:

1. **Given** this feature is implemented, **When** the repository is reviewed, **Then** no automated test source, supporting test infrastructure, test dependency, test command, or test delivery job has been added or restored.
2. **Given** acceptance verification is performed, **When** the reviewer follows the approved gates, **Then** verification consists only of dependency installation, database startup, migration, seed, lint, type-safety validation, production build, and manual UI/API/startup checks.
3. **Given** a reviewer needs evidence, **When** manual verification is complete, **Then** the evidence records command outcomes, viewport observations, API endpoint observations, production-start behavior, and any deviations.

### Edge Cases

- The sidebar is collapsed on a route with a long page title or breadcrumb; the current location must remain understandable.
- The Products page contains enough columns or long values to challenge small viewports; table usability must be preserved without page-level layout breakage.
- A route is opened directly in the browser rather than reached by clicking navigation; active navigation and breadcrumbs must still reflect the route.
- A user refreshes while the sidebar is collapsed or expanded; the resulting state must not render an unusable or contradictory layout.
- The API is built successfully but the production start path points to missing or stale output; startup must fail clearly or be corrected so the documented path works.
- A lint guardrail could be too broad and block approved imports or styles; false positives must be avoided for compliant code.
- Existing historical feature artifacts may still mention former automated testing practices; this feature must not modify completed history solely to remove historical references.

## Known Trade-offs *(mandatory)*

- The dashboard shell establishes only the shared application frame and integrates the existing Products experience; it does not add new marketplace workflows beyond navigation destinations needed for the current foundation.
- Collapsible navigation prioritizes space efficiency on smaller screens, accepting that some labels may be hidden while collapsed if route context remains clear elsewhere.
- Static architecture guardrails reduce accidental violations but do not replace code review for business-rule correctness or architectural judgment.
- Manual verification remains the sole behavioral acceptance method; the project accepts slower human regression checks in exchange for avoiding automated-test infrastructure.
- ADRs document the modular-monolith and workspace decisions as foundation decisions; alternative architectures remain out of scope unless a future approved plan justifies them.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The frontend MUST provide a shared dashboard shell with persistent navigation, top header, breadcrumb, and a main content region for dashboard routes.
- **FR-002**: The sidebar navigation MUST support expanded and collapsed states that are visible, reversible, and do not block access to the current page.
- **FR-003**: Navigation state, header context, breadcrumb, and displayed content MUST reflect the active route, including when a route is opened directly.
- **FR-004**: The existing Products page MUST be displayed inside the dashboard shell without losing its current user-visible product listing, search, filter, pagination, loading, empty, and error behaviors.
- **FR-005**: The dashboard and Products page MUST be manually usable at 360px, 768px, 1024px, and 1440px viewport widths.
- **FR-006**: The 360px viewport experience MUST keep navigation reachable and prevent page-level horizontal scrolling caused by the dashboard shell.
- **FR-007**: The repository MUST provide guardrails that reject feature-level direct use of the HTTP transport instead of an owned feature API boundary.
- **FR-008**: The repository MUST provide guardrails that reject application or domain imports of persistence implementation details.
- **FR-009**: The repository MUST provide guardrails that reject SCSS or CSS Modules usage outside the currently approved styling conventions.
- **FR-010**: The repository MUST provide guardrails that reject prohibited package/contracts boundary violations.
- **FR-011**: The architecture guardrails MUST allow compliant existing source code without false-positive failures.
- **FR-012**: The project MUST include an ADR documenting the modular-monolith decision, including its motivation, accepted constraints, and conditions for revisiting the decision.
- **FR-013**: The project MUST include an ADR documenting the workspace decision, including why a single multi-package workspace is used and what contributor workflow it supports.
- **FR-014**: The API production start path MUST run from the build output produced by the repository build.
- **FR-015**: Current README or handover documentation MUST match any changed startup, migration, seed, build, frontend, backend, API documentation, and production-start workflow.
- **FR-016**: Acceptance verification MUST include only the approved gates: `pnpm install --frozen-lockfile`, `pnpm db:start`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, manual UI verification at the required viewports, and manual API verification for health, products, API documentation, and production start.
- **FR-017**: This feature MUST NOT create or restore unit, integration, end-to-end, smoke, fixture, mock, test database, test environment, test dependency, test script, or CI test job artifacts.
- **FR-018**: Manual verification evidence MUST record the environment, command outcomes, viewport observations, API endpoint observations, production-start result, and overall pass/fail decision.

### Key Entities

- **Dashboard Shell**: The shared application frame that contains navigation, top header, breadcrumb, and the active route content.
- **Navigation Item**: A route-linked destination shown in the dashboard navigation, including its label, active state, and collapsed-state representation.
- **Breadcrumb Trail**: The route context shown to help users identify their current location within the dashboard.
- **Products Page**: The existing product-list experience that must continue to operate inside the dashboard shell.
- **Architecture Guardrail**: A repository rule that identifies and rejects a prohibited dependency, styling, or package-boundary relationship.
- **Architecture Decision Record**: A durable decision document describing foundation architecture choices, rationale, accepted constraints, and revisit conditions.
- **Manual Verification Evidence**: The recorded results from approved command gates and human UI/API/startup checks.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of dashboard routes show a consistent shell with navigation, header, breadcrumb, and main content area.
- **SC-002**: The Products page completes 100% of its existing documented manual product-list scenarios after being placed inside the dashboard shell.
- **SC-003**: Manual viewport review passes at all four required widths: 360px, 768px, 1024px, and 1440px.
- **SC-004**: The sidebar can be collapsed and expanded successfully in 100% of manually reviewed supported viewport states.
- **SC-005**: The approved lint gate reports 100% of representative prohibited direct transport, persistence, stylesheet, and package/contracts boundary violations used during manual review.
- **SC-006**: The approved lint gate produces zero guardrail-related false positives for compliant existing source during manual review.
- **SC-007**: Both required ADRs are present and can be found by a new contributor within 2 minutes from the repository documentation.
- **SC-008**: A reviewer can complete the documented clean startup sequence through dependency installation, database startup, migration, seed, build, API production start, and frontend/API manual checks without using undocumented commands.
- **SC-009**: Health, products, and API documentation endpoints all return their expected externally visible results during production-start manual verification.
- **SC-010**: Repository review finds zero newly created or restored automated-test artifacts, commands, dependencies, environments, or delivery jobs.
- **SC-011**: One reviewer can complete and record the full acceptance verification checklist within 45 minutes after dependencies are available.

## Assumptions

- The existing Products page remains the baseline business page and should be preserved rather than redesigned.
- Dashboard navigation may include only currently supported routes and placeholders needed to make the foundation coherent; unsupported future workflows remain out of scope.
- The current approved styling conventions remain in force: component-system defaults plus utility styling where already allowed, with SCSS and CSS Modules prohibited outside existing conventions.
- Manual verification evidence may be recorded in the handover, README-adjacent notes, or feature evidence location selected during planning.
- Historical specs and completed artifacts are immutable records and are excluded from this feature unless current operational documentation must be corrected.
- API documentation refers to the existing public interactive documentation and machine-readable contract exposed by the running API.
