# Product Roadmap — College ERP Management System

## 1. Purpose

This roadmap sequences delivery from **Phase 0 (current)** through **MVP**, **Release 2**, **Future Scope**, and **Large-Scale Readiness** using explicit exit gates rather than invented calendar promises.

> [!NOTE]
> Duration estimates are intentionally **omitted** until team size, engineering velocity, budget, and institutional open questions (`OQ-*`) are confirmed by the Product Owner.

---

## 2. Release & Phase Flow

```mermaid
flowchart LR
    P0["Phase 0: Planning & Requirements"] --> G0{"Gate G0: PO Approval"}
    G0 --> P1["Phase 1: Foundation & Architecture"]
    P1 --> P2["Phase 2: MVP Build (16 Modules)"]
    P2 --> G1{"Gate G1: Single-College MVP Go-Live"}
    G1 --> R2["Release 2: Campus, Placement & BI (5 Modules)"]
    R2 --> G2{"Gate G2: Full AccSoft-Aligned Core Parity"}
    G2 --> FS["Future Scope: Extended Suite (5 Modules)"]
    FS --> MI["Multi-Institution & Scale-Out Horizon"]
```

---

## 3. Detailed Phase Breakdown

### Phase 0 — Product Planning & Requirements Engineering *(Current)*

- **Goal**: Establish complete, consistent, traceable product, requirements, role/permission, workflow, architectural-boundary, and scalability documentation.
- **Deliverables**: All 17 Markdown documents in `docs/`.
- **Strict Boundary**: Zero application code, zero SQL schemas, zero dependency installs.
- **Exit Gate `G0`**:
  - Product Owner approves scope, MVP module list, and roadmap.
  - Critical blocking `OQ-*` items (`OQ-001` to `OQ-016`, `OQ-024` to `OQ-026`) resolved or formally scheduled with owner and due date.
  - Phase 0 validation checklist passed.

### Phase 1 — Technical Architecture, Contracts & Scaffolding *(Requires `G0`)*

- **Goal**: Convert approved Phase 0 requirements into concrete, reviewable engineering designs before feature coding.
- **Key Deliverables**:
  - Layered modular monolith package structure & dependency enforcement rules (Maven multi-module or single-module package boundaries — ADR in Phase 1).
  - Conceptual-to-physical PostgreSQL schema design & migration plan (Flyway/Liquibase selection) including `institution_id` scoping.
  - Authentication/session design (Spring Security) and resource-level authorization enforcement architecture.
  - OpenAPI / REST API contract guidelines, pagination, idempotency, error envelope, versioning.
  - UX wireframes & design system for key dashboards (including consolidated reference-inspired navigation).
  - Dependency version selection with LTS & security audit criteria.
  - CI pipeline, branch protection, automated test harness, Linux JAR deployment runbook.
- **Exit Gate**: Architecture Design Records (ADRs) approved; skeleton app builds, passes health check, enforces RBAC deny-by-default, runs cleanly on target Linux test server.

### Phase 2 — MVP Delivery (16 Modules — Incremental Waves)

Deliver MVP in vertical waves matching the module dependency hierarchy so each wave can be demonstrated and tested end-to-end:

| Wave | Modules Included | Demonstrable Capability |
| :--- | :--- | :--- |
| **Wave 1 — Platform & Academic Foundation** | `MOD-IAM`, `MOD-DEPT`, `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-COM` (core notices/holidays) | Secure login, RBAC/audit hooks, academic session selector, departments, programs, courses, semesters, sections, holiday chart, notices |
| **Wave 2 — People & Enrollment** | `MOD-ADM`, `MOD-STD`, `MOD-PAR`, `MOD-FAC` | Admission capture & conversion, student profiles, faculty directory, verified parent-student linking, multi-child Parent Desk shell |
| **Wave 3 — Daily Academic Operations** | `MOD-TT`, `MOD-ATT` | Weekly timetable with clash checks, Today's Timetable widget, faculty attendance marking, edit window, shortage alerts & register export |
| **Wave 4 — Financial Backbone** | `MOD-FEE`, `MOD-PAY` | Fee heads & structures, invoice generation, concessions, offline/gateway payment handling, immutable receipts, reconciliation, defaulter export |
| **Wave 5 — Assessment & Results** | `MOD-EXAM`, `MOD-RES` | Exam scheduling, eligibility flags, marks entry, moderation/lock, SGPA/CGPA computation, publication, provisional marksheet export |
| **Wave 6 — Hardening & Pilot Go-Live** | Cross-cutting NFR validation | Penetration/security testing, parent-child IDOR testing, backup/restore drill, baseline load testing against real workload profile, staff training, pilot migration |

- **Exit Gate `G1` (MVP Go-Live)**:
  - All `MVP` `AC-*` pass.
  - Zero open critical/high security or authorization findings (especially cross-student / cross-parent isolation).
  - Verified automated PostgreSQL backup and tested full restore within confirmed RPO/RTO.
  - Parallel-run reconciliation sign-off by College Admin, Exam Cell, and Accountant on fictional/staging pilot data.

### Release 2 — Campus Services, Placements & Analytics (5 Modules)

| Wave | Modules Included | Key Additions |
| :--- | :--- | :--- |
| **R2-Wave 1** | `MOD-LIB`, `MOD-HST`, `MOD-TRN` | Library circulation & fine feed; hostel room/bed allocation & fee feed; transport route/pass allocation & fee feed |
| **R2-Wave 2** | `MOD-PLC` | Company directory, placement drives, configurable eligibility engine, applications, shortlisting, offer tracking |
| **R2-Wave 3** | `MOD-RPT` + MVP Module Enhancements | Executive BI dashboards, statutory/accreditation exports, omnichannel `MOD-COM` (SMS/WhatsApp/push, async queue if justified), public online admission portal (`MOD-ADM`), revaluation workflows (`MOD-RES`) |

- **Exit Gate `G2`**: All Release 2 modules live; fee-feed integrations reconcile cleanly with `MOD-FEE`/`MOD-PAY`; reference-portal core operational parity verified.

### Future Scope — Extended Enterprise Suite (5 Modules)

- **Staff ERP**: `MOD-HR` → `MOD-PRL` (payroll depends on HR employee master & leave/attendance).
- **Operations**: `MOD-INV` (institutional assets, labs, consumables, procurement).
- **Student Life & Learning**: `MOD-NAA` (clubs, events, NSS/NCC, Enrichment programs) and `MOD-LMS` (native content, assignments, quizzes synced with `MOD-EXAM`, CDN delivery for media).

### Multi-Institution & High-Scale Horizon *(Demand-Driven)*

Triggered **only** when measured demand, institutional growth, or business strategy justifies infrastructure investment (see [scalability-requirements.md](../architecture/scalability-requirements.md)):

1. **Horizontal App Tier**: Stateless Spring Boot JARs across multiple Linux servers behind load balancer, externalized Redis Cluster sessions/cache.
2. **Database Scaling**: Read replicas for heavy read dashboards/reports, partitioning high-volume append tables (attendance, audit, notifications), PgBouncer connection pooling.
3. **Async & Event Backbone**: Introduce Kafka or RabbitMQ strictly where burst decoupling (notifications, report generation, result fan-out, payment webhooks) shows measurable need.
4. **Edge & Protection**: CDN for static React bundle & public/signed media, WAF, centralized observability, multi-AZ disaster recovery.
5. **Multi-Institution Onboarding**: Activate tenant isolation controls, institution-level branding/domains, and per-tenant configuration console.

---

## 4. Sequencing Constraints & Rationale

- **`MOD-IAM` and `MOD-ACA` first**: Virtually every operational module depends on identity/authorization and active academic session context.
- **`MOD-FEE` before `MOD-LIB`/`MOD-HST`/`MOD-TRN`**: Campus services emit fee/fine charges into the unified student fee ledger rather than duplicating invoicing logic.
- **`MOD-RES` before `MOD-PLC` eligibility automation**: Automated placement eligibility relies on verified CGPA/backlog summaries produced by `MOD-RES`.
- **`MOD-HR` before `MOD-PRL`**: Payroll requires authoritative employee records, designations, and leave/attendance inputs.
- **Modular Monolith before service extraction**: Avoids distributed transaction complexity during MVP when team velocity and data correctness matter most.

---

## 5. Key Roadmap Dependencies & Risks

- Delay in resolving payment gateway (`OQ-010`), grading policy (`OQ-003`), or attendance policy (`OQ-002`) directly delays Waves 3–5.
- Historical data migration scope (legacy student/fee balances) is unconfirmed (`OQ-027`); migration effort must be scoped separately prior to Wave 6.
