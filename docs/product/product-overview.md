# Product Overview — College ERP Management System

## 1. Document Purpose

This document defines the product vision, business objectives, target user ecosystem, reference portal positioning, and strategic multi-institution direction for the **College ERP Management System** (`college-erp`).

> **Phase**: Phase 0 — Product Planning & Requirements Engineering  
> **Status**: Draft (Pending Product Owner Approval)  
> **Data Notice**: All examples in this documentation suite use fictional data only.

---

## 2. Executive Vision

Higher-education institutions frequently operate fragmented systems—separate spreadsheets for attendance, disconnected accounting registers for tuition fees, manual notices on bulletin boards, standalone examination sheets, and paper-based admission, hostel, library, and placement processes. This fragmentation creates:

- Duplicate and inconsistent student records across departments.
- Delayed visibility for students, parents, and leadership into attendance shortages, dues, and results.
- Error-prone manual fee reconciliation and receipt issuance.
- Weak audit trails for sensitive changes (marks, attendance overrides, concessions, role grants).
- Poor scalability during peak campus events (result declaration, fee deadline, exam registration, morning attendance burst).

**Product Vision**: Build a centralized, secure, auditable, enterprise-grade College ERP platform that unifies core academic, administrative, financial, campus-life, and career operations under one cohesive web portal—launching first for **a single college institution** while engineered with clean module boundaries and institution-level scoping so **future multi-institution expansion** remains viable without re-architecting the platform.

---

## 3. Primary Business Objectives

| Goal ID | Business Objective | Success Signal (Qualitative / Measurable Direction) |
| :--- | :--- | :--- |
| `BG-001` | **Single Source of Truth for Student Lifecycle** | One authoritative record links Admission → Enrollment → Academics → Attendance → Fees → Exams → Results → Alumni/Exit without manual re-entry. |
| `BG-002` | **Transparent Self-Service Portals** | Students and Parents gain role- and resource-scoped access to timetable, attendance, fee status, notices, holiday chart, and results (reducing routine office inquiries). |
| `BG-003` | **Operational Efficiency for Staff & Faculty** | Faculty mark attendance and authorized marks rapidly; Accountants manage structures, invoices, payments, and receipts with automated balance tracking. |
| `BG-004` | **Strict Security, Privacy & Auditability** | Every sensitive action (marks lock/override, attendance edit, fee concession/refund, parent-child link, role grant) is authorized at resource level and immutably audited. |
| `BG-005` | **Reference-Informed Modern UX** | Deliver clear portal navigation inspired by observed higher-education parent/student desks (without copying proprietary code or private college logic). |
| `BG-006` | **Maintainable & Scalable Architecture** | Start as a disciplined Layered Modular Monolith on PostgreSQL, deployable via Java executable JARs on Linux, with a clear path to horizontal scaling and async decoupling under heavy load. |
| `BG-007` | **Single-College First, Multi-Institution Ready** | Launch cleanly for one institution while preserving conceptual institution isolation (`institution_id` boundary) so multi-college groups can be onboarded later. |

---

## 4. Target Audience & Value Proposition

The platform serves **12 distinct ERP roles** (detailed in [stakeholder-analysis.md](stakeholder-analysis.md) and [user-roles-and-permissions.md](../requirements/user-roles-and-permissions.md)):

| Role Group | Roles | Core Value Delivered |
| :--- | :--- | :--- |
| **Platform & Governance** | Super Admin, College Administrator, Principal | Controlled onboarding, policy configuration, operational oversight, institutional KPIs, audit review |
| **Academic Leadership & Delivery** | HOD, Faculty | Department oversight, curriculum/course offerings, timetable visibility, rapid attendance and marks workflows |
| **Learners & Families** | Student, Parent | Unified academic dashboard, session selector, timetable, attendance %, fee dues & receipts, results, notices, holiday chart |
| **Finance & Campus Operations** | Accountant, Librarian, Hostel Administrator, Transport Administrator, Placement Officer | Structured fee ledgers and reconciliation, library circulation, hostel/bed allocation, route/pass management, placement drive eligibility & tracking |

---

## 5. Reference College Portal Position (JNCT AccSoft 2.0 Parent Desk)

The project uses **JNCT's AccSoft 2.0 Parent Desk** strictly as a **functional and visual reference** derived solely from supplied screenshots.

> [!WARNING]
> **Observation Boundary**: No claim is made of access to private college systems, hidden functionality, internal source code, proprietary databases, or backend architectures. We do **not** copy proprietary implementation details. Any behavior not explicitly shown in supplied screenshots is a proposed feature, assumption, or validation item.

### 5.1 Confirmed Screenshot Observations vs. Proposed ERP Mapping

| Observation ID | Confirmed Label / Widget Seen | Classification | Mapped ERP Module(s) | Planned Tier |
| :--- | :--- | :--- | :--- | :--- |
| `OBS-001` | `Academic` navigation/section | Confirmed observation | `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-ATT`, `MOD-EXAM`, `MOD-RES` | MVP |
| `OBS-002` | `Academics` navigation/section | Confirmed observation *(duplicate/overlapping label vs `OBS-001`; needs UI taxonomy validation — see `OQ-024`)* | `MOD-ACA`, `MOD-TT`, `MOD-ATT`, `MOD-RES` | MVP |
| `OBS-003` | `Fees` navigation/section | Confirmed observation | `MOD-FEE`, `MOD-PAY` | MVP |
| `OBS-004` | `General Info` navigation/section | Confirmed observation | `MOD-STD`, `MOD-PAR` (profile, linked wards, institute contacts) | MVP |
| `OBS-005` | `Placements` navigation/section | Confirmed observation | `MOD-PLC` | Release 2 |
| `OBS-006` | `Hostel` navigation/section | Confirmed observation | `MOD-HST` | Release 2 |
| `OBS-007` | `Transportation` navigation/section | Confirmed observation | `MOD-TRN` | Release 2 |
| `OBS-008` | `Library` navigation/section | Confirmed observation | `MOD-LIB` | Release 2 |
| `OBS-009` | `Non Academic` navigation/section | Confirmed observation | `MOD-NAA` | Future Scope |
| `OBS-010` | `Enrichment` navigation/section | Confirmed observation *(exact scope needs validation — see `OQ-025`)* | `MOD-NAA` (proposed grouping with co-curricular/skill programs) | Future Scope |
| `OBS-011` | `Communication` navigation/section | Confirmed observation | `MOD-COM` | MVP (Core Notices) / Release 2 (Omnichannel) |
| `OBS-012` | Dashboard: `Today's timetable` | Confirmed observation | `MOD-TT` | MVP |
| `OBS-013` | Dashboard: `Academic session selection` | Confirmed observation | `MOD-ACA` (global session context filter) | MVP |
| `OBS-014` | Dashboard: `Academic LMS` | Confirmed observation | `MOD-LMS` *(optional external LMS deep-link proposed for MVP/R2 if institution already operates one — see `OQ-026`)* | Future Scope |
| `OBS-015` | Dashboard: `News and notices` | Confirmed observation | `MOD-COM` | MVP |
| `OBS-016` | Dashboard: `Holiday chart` | Confirmed observation | `MOD-ACA` / `MOD-COM` | MVP |

### 5.2 Key Differences Between Reference Observations and Proposed Product

- **Expanded Role Coverage**: Supplied observations reflect a Parent Desk view; our proposed platform serves all 12 roles (including internal operations, finance, admissions, exams, and future HR/Payroll/Inventory).
- **Consolidated Navigation Proposal**: Because `Academic` (`OBS-001`) and `Academics` (`OBS-002`) both appeared in screenshots, Phase 0 proposes clarifying and consolidating navigation labels during UX design rather than duplicating menu entries blindly (tracked in `OQ-024`).
- **Phased Parity**: Campus services visible in the reference portal (`Library`, `Hostel`, `Transportation`, `Placements`, `Non Academic`, `Enrichment`, `Academic LMS`) are deliberately staged into Release 2 and Future Scope so core academic, attendance, fee, and examination workflows launch reliably first.

---

## 6. Strategic Direction: Single Institution Now, Multi-Institution Later

- **Initial Release (MVP)**: Single college institution with multiple departments, degree programs, academic sessions, batches, and sections.
- **Future Multi-Institution Expansion**:
  - Every institutional business record conceptually belongs to an institution boundary (`institution_id` concept; schema deferred to Phase 1).
  - Role assignments are conceptually scoped to an institution (with `SUPER_ADMIN` reserved strictly for platform-level provisioning and governance).
  - Institutional policies (grading scale, attendance shortage threshold, late fee formula, academic year start month) are designed as **configurable parameters**, never hard-coded rules.
  - Branding, domain mapping, and tenant-specific payment gateway accounts are deferred to Future Scope.

---

## 7. Guiding Product & Engineering Principles

1. **Academic & Financial Correctness First**: Authoritative transactional data in PostgreSQL takes precedence over caches or derived dashboards.
2. **Modular Monolith Before Microservices**: Clear domain boundaries in one deployable application minimize operational complexity while keeping extraction paths open if load justifies it later.
3. **Configurable Over Hard-Coded**: Do not bake assumed college rules (e.g., 75% attendance cutoff, GPA formula, fine rates) into core logic.
4. **Defense in Depth**: Role-based access (RBAC) is always paired with resource-level authorization (e.g., verified parent-child link, faculty-section assignment, department scoping).
5. **Auditability by Design**: Financial, academic-record, attendance-override, and access-control mutations must produce tamper-evident audit records.
6. **Honest Capacity Engineering**: Long-term 1-million-user ambition informs statelessness, pagination, caching boundaries, and async decoupling—without claiming guaranteed capacity prior to workload validation and benchmarking (see [scalability-requirements.md](../architecture/scalability-requirements.md)).

---

## 8. Related Documents

- [project-scope.md](project-scope.md) — Explicit in-scope/out-of-scope boundaries and release tiers
- [stakeholder-analysis.md](stakeholder-analysis.md) — Roles, interests, and governance
- [product-roadmap.md](product-roadmap.md) — Release timeline and phase gates
- [system-context.md](../architecture/system-context.md) — Architectural boundaries and technology direction
- [assumptions-and-open-questions.md](../decisions/assumptions-and-open-questions.md) — Observations, assumptions, decisions, and open questions
