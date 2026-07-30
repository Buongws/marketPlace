---

description: "Task list template for feature implementation"
---

# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Verification Policy**: Automated unit, integration, end-to-end, smoke, and database
tests and their supporting infrastructure are prohibited. Generate repeatable manual
verification tasks for acceptance scenarios, plus lint, typecheck, and production-build
quality gates.

**Organization**: Tasks are grouped by user story to enable independent implementation
and manual verification of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend capability**: `backend/src/modules/[business-capability]/`
- **Backend platform concerns**: `backend/src/platform/`
- **Frontend feature**: `frontend/src/features/[feature]/`
- **Manual verification guide**: `specs/[###-feature-name]/quickstart.md`
- Replace all placeholders with exact paths from plan.md.

<!--
  ============================================================================
  IMPORTANT: The tasks below are SAMPLE TASKS for illustration purposes only.

  The /speckit-tasks command MUST replace these with actual tasks based on:
  - User stories from spec.md (with their priorities P1, P2, P3...)
  - Feature requirements from plan.md
  - Entities from data-model.md
  - Endpoints from contracts/

  Tasks MUST be organized by user story so each story can be:
  - Implemented independently
  - Verified manually and independently
  - Delivered as an MVP increment

  DO NOT keep these sample tasks in the generated tasks.md file.
  ============================================================================
-->

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize [language] project with [framework] dependencies
- [ ] T003 [P] Configure linting and formatting tools
- [ ] T004 [P] Configure TypeScript strict mode and production typecheck command

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

Examples of foundational tasks (adjust based on your project):

- [ ] T005 Setup PostgreSQL and TypeORM migrations with synchronize disabled
- [ ] T006 [P] Implement authentication/authorization framework
- [ ] T007 [P] Setup versioned API routing, OpenAPI, and validated DTO infrastructure
- [ ] T008 Create base models/entities that all stories depend on
- [ ] T009 Configure the standard request-ID error structure and structured logging
- [ ] T010 Setup validated environment configuration and secret-safe logging
- [ ] T011 Configure secure headers, restricted CORS, and rate limiting
- [ ] T012 Add application and database health endpoints

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - [Title] (Priority: P1) 🎯 MVP

**Goal**: [Brief description of what this story delivers]

**Manual Verification**: [How to verify this story manually on its own and what evidence
to record]

### Implementation for User Story 1

- [ ] T013 [P] [US1] Create [Entity1] in backend/src/modules/[capability]/domain/[entity1].ts
- [ ] T014 [P] [US1] Create [Entity2] in backend/src/modules/[capability]/domain/[entity2].ts
- [ ] T015 [US1] Implement [Service] in backend/src/modules/[capability]/application/[service].ts (depends on T013, T014)
- [ ] T016 [US1] Implement [endpoint] in backend/src/modules/[capability]/api/[controller].ts
- [ ] T017 [US1] Add runtime validation and standard request-ID error handling
- [ ] T018 [US1] Add structured, secret-safe logging for user story 1 operations
- [ ] T019 [US1] Document and perform the story's manual acceptance flow in specs/[###-feature-name]/quickstart.md

**Checkpoint**: User Story 1 is functional and has recorded manual verification evidence.

---

## Phase 4: User Story 2 - [Title] (Priority: P2)

**Goal**: [Brief description of what this story delivers]

**Manual Verification**: [How to verify this story manually on its own and what evidence
to record]

### Implementation for User Story 2

- [ ] T020 [P] [US2] Create [Entity] in backend/src/modules/[capability]/domain/[entity].ts
- [ ] T021 [US2] Implement [Service] in backend/src/modules/[capability]/application/[service].ts
- [ ] T022 [US2] Implement [endpoint] in backend/src/modules/[capability]/api/[controller].ts
- [ ] T023 [US2] Integrate with User Story 1 components (if needed)
- [ ] T024 [US2] Document and perform the story's manual acceptance flow in specs/[###-feature-name]/quickstart.md

**Checkpoint**: User Stories 1 and 2 work independently and have recorded manual
verification evidence.

---

## Phase 5: User Story 3 - [Title] (Priority: P3)

**Goal**: [Brief description of what this story delivers]

**Manual Verification**: [How to verify this story manually on its own and what evidence
to record]

### Implementation for User Story 3

- [ ] T025 [P] [US3] Create [Entity] in backend/src/modules/[capability]/domain/[entity].ts
- [ ] T026 [US3] Implement [Service] in backend/src/modules/[capability]/application/[service].ts
- [ ] T027 [US3] Implement [endpoint] in backend/src/modules/[capability]/api/[controller].ts
- [ ] T028 [US3] Document and perform the story's manual acceptance flow in specs/[###-feature-name]/quickstart.md

**Checkpoint**: All user stories are independently functional and manually verified.

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] TXXX [P] Documentation updates in docs/
- [ ] TXXX Code cleanup and refactoring
- [ ] TXXX Performance optimization across all stories
- [ ] TXXX Security hardening
- [ ] TXXX Update README and create or amend required ADRs
- [ ] TXXX Confirm no automated test files, infrastructure, dependencies, commands, or delivery jobs were introduced
- [ ] TXXX Run lint, typecheck, and production builds
- [ ] TXXX Perform quickstart.md manual validation and record evidence

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but must remain independently verifiable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but must remain independently verifiable

### Within Each User Story

- Models before services
- Services before endpoints
- Core implementation before integration
- Manual verification after implementation, with evidence recorded
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all models for User Story 1 together:
Task: "Create [Entity1] in backend/src/modules/[capability]/domain/[entity1].ts"
Task: "Create [Entity2] in backend/src/modules/[capability]/domain/[entity2].ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Perform and record manual verification for User Story 1
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Verify manually → Deploy/Demo (MVP!)
3. Add User Story 2 → Verify manually → Deploy/Demo
4. Add User Story 3 → Verify manually → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and manually verifiable
- Do not add automated test source or supporting infrastructure
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
