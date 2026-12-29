# College ERP Management System — Phase 0 Documentation Index

> **Phase Status**: Phase 0 — Product Planning and Requirements Engineering (**Draft — Pending Product Owner Approval**)  
> **Repository**: `college-erp`  
> **Architecture Direction**: Layered Modular Monolith (React + TypeScript, Java + Spring Boot + Spring Security + Spring Data JPA + Maven, PostgreSQL), deployable directly on Linux via executable JAR files (Docker optional).  
> **Last Updated**: 2026-12-28

> [!IMPORTANT]
> **Phase 0 Gate**: No application code, database schemas, migrations, dependency installations, or infrastructure configurations exist in this phase. Implementation (Phase 1) MUST NOT begin until the Product Owner formally approves Phase 0 deliverables and resolves critical blocking open questions in [assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md).

---

## 1. Documentation Map

| Area | Document | Primary Purpose | Status |
| :--- | :--- | :--- | :--- |
| **Index** | [docs/README.md](README.md) | Master navigation index, reading order, governance, and phase rules | Draft |
| **Product** | [product/product-overview.md](product/product-overview.md) | Vision, objectives, reference portal observations vs proposals, single-to-multi-institution direction | Draft |
| **Product** | [product/project-scope.md](product/project-scope.md) | In-scope/out-of-scope boundaries, release phasing (MVP / Release 2 / Future), exclusions | Draft |
| **Product** | [product/stakeholder-analysis.md](product/stakeholder-analysis.md) | 12 ERP roles, institutional/external stakeholders, power/interest matrix, RACI summary | Draft |
| **Product** | [product/product-roadmap.md](product/product-roadmap.md) | Phased delivery roadmap from Phase 0 approval through MVP, Release 2, Future Scope, and scaling readiness | Draft |
| **Requirements** | [requirements/functional-requirements.md](requirements/functional-requirements.md) | Detailed specifications for all 26 modules (`FR-AUTH-001` through `FR-LMS-006`, 167 requirements) | Draft |
| **Requirements** | [requirements/non-functional-requirements.md](requirements/non-functional-requirements.md) | 15 quality attribute categories (`NFR-SEC-001` through `NFR-OBS-005`, 71 requirements) | Draft |
| **Requirements** | [requirements/user-roles-and-permissions.md](requirements/user-roles-and-permissions.md) | RBAC matrix, resource-level authorization (ABAC/ownership rules), parent-child isolation, role interaction diagram | Draft |
| **Requirements** | [requirements/user-journeys.md](requirements/user-journeys.md) | End-to-end journeys for all 12 roles (`UJ-001` through `UJ-012`) including dashboard & reference-aligned flows | Draft |
| **Requirements** | [requirements/business-workflows.md](requirements/business-workflows.md) | Detailed operational workflows (`WF-001` through `WF-012`) with Mermaid lifecycle, attendance, fee, and exam diagrams | Draft |
| **Requirements** | [requirements/acceptance-criteria.md](requirements/acceptance-criteria.md) | Verifiable Given/When/Then acceptance criteria (`AC-*`) covering functional modules, security/authorization, and NFR gates | Draft |
| **Requirements** | [requirements/requirements-traceability.md](requirements/requirements-traceability.md) | End-to-end traceability from business goals/observations → modules → FR/NFR → roles → workflows → acceptance criteria → open questions | Draft |
| **Architecture** | [architecture/system-context.md](architecture/system-context.md) | System boundaries, external actors, system context diagram, high-level conceptual layered modular monolith diagram, technology direction | Draft |
| **Architecture** | [architecture/module-catalogue.md](architecture/module-catalogue.md) | Canonical registry of all 26 modules, IDs, release tiers, conceptual data ownership, team ownership, and public contracts | Draft |
| **Architecture** | [architecture/module-dependency-matrix.md](architecture/module-dependency-matrix.md) | Upstream/downstream dependency matrix, dependency Mermaid diagram, cycle analysis, and design-conflict resolution rules | Draft |
| **Architecture** | [architecture/scalability-requirements.md](architecture/scalability-requirements.md) | Long-term 1M-user design ambition decomposed into measurable dimensions, configurable workload model, and horizontal scaling path | Draft |
| **Decisions** | [decisions/assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md) | Reference observations (`OBS-*`), assumptions (`ASM-*`), open questions (`OQ-*`), baseline decisions (`DEC-*`), and risks (`RISK-*`) | Draft |

---

## 2. Recommended Reading Order

1. **Executives / Product Owner**: [product-overview.md](product/product-overview.md) → [project-scope.md](product/project-scope.md) → [product-roadmap.md](product/product-roadmap.md) → [assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md)
2. **Business Analysts / Institutional Admins**: [stakeholder-analysis.md](product/stakeholder-analysis.md) → [user-roles-and-permissions.md](requirements/user-roles-and-permissions.md) → [user-journeys.md](requirements/user-journeys.md) → [business-workflows.md](requirements/business-workflows.md)
3. **Architects / Backend & Frontend Leads**: [system-context.md](architecture/system-context.md) → [module-catalogue.md](architecture/module-catalogue.md) → [module-dependency-matrix.md](architecture/module-dependency-matrix.md) → [scalability-requirements.md](architecture/scalability-requirements.md) → [non-functional-requirements.md](requirements/non-functional-requirements.md)
4. **QA / Engineers (prior to Phase 1)**: [functional-requirements.md](requirements/functional-requirements.md) → [acceptance-criteria.md](requirements/acceptance-criteria.md) → [requirements-traceability.md](requirements/requirements-traceability.md)

---

## 3. Requirements & Identifier Conventions

| Prefix | Meaning | Example | Primary Definition File |
| :--- | :--- | :--- | :--- |
| `MOD-*` | Canonical ERP Module Code | `MOD-ATT` | [module-catalogue.md](architecture/module-catalogue.md) |
| `FR-<MOD>-NNN` | Functional Requirement | `FR-AUTH-001` | [functional-requirements.md](requirements/functional-requirements.md) |
| `NFR-<CAT>-NNN` | Non-Functional Requirement | `NFR-SEC-001` | [non-functional-requirements.md](requirements/non-functional-requirements.md) |
| `UJ-NNN` | User Journey | `UJ-006` | [user-journeys.md](requirements/user-journeys.md) |
| `WF-NNN` | Business Workflow | `WF-003` | [business-workflows.md](requirements/business-workflows.md) |
| `AC-<MOD>-NNN` / `AC-NFR-NNN` | Acceptance Criterion | `AC-ATT-001` | [acceptance-criteria.md](requirements/acceptance-criteria.md) |
| `OBS-NNN` | Confirmed Reference Screenshot Observation | `OBS-001` | [assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md) |
| `ASM-NNN` | Working Assumption | `ASM-001` | [assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md) |
| `OQ-NNN` | Open Question Requiring Validation | `OQ-001` | [assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md) |
| `DEC-NNN` | Phase 0 Baseline Decision | `DEC-001` | [assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md) |
| `RISK-NNN` | Architectural / Delivery Risk | `RISK-001` | [assumptions-and-open-questions.md](decisions/assumptions-and-open-questions.md) |

---

## 4. Document Quality Labels

Throughout Phase 0, statements affecting scope or behavior are explicitly distinguished into four categories:

- **Confirmed Observation (`OBS-*`)**: Directly visible in the supplied JNCT AccSoft 2.0 Parent Desk reference screenshots (labels/dashboard widgets only; no internal backend or schema knowledge is claimed).
- **Proposed Feature**: Designed by this team for the College ERP platform as an industry-standard capability.
- **Assumption (`ASM-*`)**: Working planning premise used until the institution confirms or overrides it.
- **Validation Required (`OQ-*`)**: Institutional rule, policy, or numeric target that MUST be confirmed before coding the affected module.

All names, student IDs, roll numbers, fee amounts, course codes, and organizational examples inside these documents are **100% fictional**.

---

## 5. Project Governance

This is a long-term collaborative engineering project. Not all contributors hold administrative privileges; least privilege applies to both repository governance and runtime ERP roles.

### 5.1 Module Ownership Model

Logical team tracks own module contracts, requirements quality, code review, and documentation updates (individual assignments are recorded externally by the Product Owner):

| Track / Logical Owner | Owned Modules | Primary Review Focus |
| :--- | :--- | :--- |
| **Platform & Security Track** | `MOD-IAM`, `MOD-COM`, `MOD-RPT` | AuthN/AuthZ, resource isolation, audit trails, notification contracts, reporting security |
| **Core Academic Track** | `MOD-DEPT`, `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-TT`, `MOD-ATT`, `MOD-EXAM`, `MOD-RES`, `MOD-LMS` | Academic rules, enrollment consistency, grading accuracy, timetable conflict prevention |
| **People & Enrollment Track** | `MOD-ADM`, `MOD-STD`, `MOD-PAR`, `MOD-FAC`, `MOD-HR` | Student/parent lifecycle, identity conversion, guardian verification, PII protection |
| **Finance & Operations Track** | `MOD-FEE`, `MOD-PAY`, `MOD-PRL`, `MOD-INV` | Ledger immutability, payment reconciliation, idempotency, receipts, financial auditability |
| **Campus Life & Career Track** | `MOD-LIB`, `MOD-HST`, `MOD-TRN`, `MOD-PLC`, `MOD-NAA` | Resource allocation integrity, eligibility rules, fee-feed contracts, student services |

Cross-cutting changes affecting module boundaries, dependency direction, authorization policy, or shared contracts require review by the **Principal Architect** and affected track owners.

### 5.2 Team Contribution Principles

- **Contract-first collaboration**: Modules interact through documented service interfaces/events, never by reaching into another module's internal data ownership.
- **No unilateral policy invention**: Missing institutional rules are logged as `OQ-*` items, never hard-coded from guesses.
- **Least-privilege repository access**: Developers work on feature branches; only designated maintainers/release managers may merge protected branches, modify CI/branch protection, or access staging/production credentials.
- **Small, traceable changes**: Every pull request (PR) references requirement IDs (`FR-*` / `NFR-*`) and updates corresponding docs when behavior changes.
- **Documentation as code**: Docs live alongside source in Git and undergo peer review identical to code.

### 5.3 Code Review & Approval Expectations (Phase 1+)

- At least **one peer approval** from the owning track is required for standard changes.
- At least **two approvals** (owning track + Security/Architect reviewer) are required for changes touching `MOD-IAM`, authorization policies, `MOD-FEE`/`MOD-PAY` ledger logic, `MOD-EXAM`/`MOD-RES` grade lock/publication, audit logging, or database schema migrations.
- Reviewers check: requirement traceability, resource-level authorization, edge/error cases, audit trail emission, absence of circular dependencies, and test coverage against `AC-*`.
- Authors must not approve or bypass checks on their own PRs.

### 5.4 Requirements Approval Process

1. **Draft**: Author proposes/updates requirements with unique IDs, rationale, and linked `AC-*`/`OQ-*`.
2. **Peer Review**: Track owners and QA check clarity, testability, dependencies, and conflicts.
3. **Architecture & Security Check**: Architect confirms boundary alignment, scalability impact, and privacy/authz compliance.
4. **Product Owner Sign-Off**: Product Owner approves baseline changes (major scope changes, release-tier moves, or `OQ-*` resolutions involving college policy).
5. **Change Control**: Post-approval changes require a change note referencing the impacted requirement IDs, updated traceability matrix, and a decision log entry (`DEC-*`).

### 5.5 Git Branching Strategy

| Branch Pattern | Purpose | Merge / Protection Policy |
| :--- | :--- | :--- |
| `main` | Always-releasable baseline (currently holds Phase 0 docs) | Protected; PR only; CI checks pass; no direct pushes or force-pushes |
| `develop` *(optional when Phase 1 starts)* | Integration branch for active release sprint | Protected; PR only; squash or merge commit per team convention |
| `feature/<req-id>-<short-slug>` | New feature or doc module work (e.g., `feature/FR-ATT-001-attendance-marking`) | Branched from active base; deleted after merge |
| `fix/<issue-id>-<short-slug>` | Defect fixes | Branched from active base; requires regression test reference |
| `hotfix/<ticket>-<short-slug>` | Critical production fixes (post-launch) | Branched from release tag/`main`; cherry-picked back |
| `docs/<topic>-<short-slug>` | Documentation-only updates | PR reviewed by affected track owner / PO |

Release tagging convention (Phase 1+): Semantic versioning tags (`vX.Y.Z`) created only by designated Release Managers after release-gate validation.

### 5.6 Documentation Update Policy

- Any PR changing functional behavior, permissions, workflows, API contracts, module dependencies, or NFR targets MUST update the affected `docs/` file(s) in the same PR.
- Requirement IDs are **never reused**; retired requirements are marked `Deprecated` with a note pointing to the replacement ID.
- Monthly/milestone reviews audit `assumptions-and-open-questions.md` to close resolved `OQ-*` items and convert confirmed ones into `FR-*`/`DEC-*` updates.

---

## 6. Repository Baseline & Phase 0 Restrictions

- Existing root files preserved untouched: `README.md`, `.gitignore`.
- No source code, build files (`pom.xml`, `package.json`), SQL scripts, migrations, Dockerfiles, or infrastructure manifests were created in Phase 0.
- Next milestone: **Product Owner Review & Phase 0 Sign-Off** before planning Phase 1 (Architecture Design, API Contracts, Schema Design, Repository Scaffolding).
