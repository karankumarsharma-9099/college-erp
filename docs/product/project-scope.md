# Project Scope — College ERP Management System

## 1. Purpose

This document establishes clear boundaries for **what the College ERP Management System includes**, **what is deferred to later releases**, **what is explicitly out of scope**, and **strict Phase 0 restrictions**.

---

## 2. Scope Summary by Release Tier

The 26 proposed ERP modules are classified into three release tiers based on institutional operational criticality, dependency order, and risk reduction.

### 2.1 MVP Scope (16 Modules — Core College Operations)

MVP delivers a complete, usable institutional backbone for **one college institution**:

| # | Module Code | Module Name | MVP Deliverable Highlight | Deferred Inside Same Module |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `MOD-IAM` | Identity and Access Management | AuthN, session/token lifecycle, RBAC + resource-level authz framework, password reset, MFA-ready admin accounts, audit trail hooks | External SSO/OAuth2/SAML federation, hardware MFA enforcement for all users |
| 2 | `MOD-ADM` | Admission Management | Applicant capture, admission cycle config, eligibility/merit review, approval/rejection, conversion to Student record | Public self-service admission microsite, entrance-exam counseling sync, OCR document verification |
| 3 | `MOD-STD` | Student Management | Master student record, program/enrollment history, status lifecycle, document metadata, basic roster export | Automated ID card designer, alumni portal, biometric profile sync |
| 4 | `MOD-PAR` | Parent Management | Guardian profiles, verified parent-student linking, multi-child switcher, Parent Desk views | Granular per-field guardian consent matrix, digital permission slips |
| 5 | `MOD-FAC` | Faculty Management | Faculty profiles, department mapping, specialization, designation, active teaching assignment view | Workload optimization, faculty performance appraisal, research publication tracker |
| 6 | `MOD-DEPT` | Department Management | Department master, HOD assignment, program association, active/inactive lifecycle | Cross-institution department sharing, cost-center accounting links |
| 7 | `MOD-ACA` | Academic Management | Academic sessions, programs, regulations/schemes, academic calendar, holiday chart, global session selector | Multi-campus calendar overrides, outcome-based accreditation mapping (NBA/NAAC) |
| 8 | `MOD-CRS` | Course and Subject Management | Subject catalog, credits, theory/practical/lab types, course offerings per session, faculty allocation | Prerequisite/co-requisite rule engine, credit transfer equivalence engine |
| 9 | `MOD-SEM` | Semester and Section Management | Semesters/terms, batches, sections, student section enrollment, promotion/detention workflow | Automated balanced section generator, complex CBCS elective bidding |
| 10 | `MOD-TT` | Timetable Management | Time slots, rooms, weekly schedule authoring, basic clash detection (faculty/room/section), Today's Timetable widget | Automated AI/constraint timetable solver, live room-utilization analytics |
| 11 | `MOD-ATT` | Attendance Management | Lecture/session attendance marking, configurable edit window, shortage calculation & alerts, baseline attendance register export | Biometric/RFID/QR hardware integration, geo-fenced mobile check-in |
| 12 | `MOD-FEE` | Fees Management | Fee heads, fee structures, invoice/demand generation, concessions/scholarships, late-fee policy hooks, student fee ledger, defaulter export | Automated dynamic installment splitting, full double-entry ERP accounting integration (Tally/SAP export) |
| 13 | `MOD-PAY` | Payment Management | Payment recording (offline/manual modes), online payment gateway integration boundary + webhook verification, immutable receipts, reconciliation, refund workflow | Multi-gateway smart routing, automated settlement ingestion, standing auto-debit mandates |
| 14 | `MOD-EXAM` | Examination Management | Exam sessions, internal/external components, schedules, eligibility flags, marks entry, moderation/lock workflow, basic marks sheet export | Automated seating & invigilation allocator, barcode/on-screen evaluation, question-bank generation |
| 15 | `MOD-RES` | Result Management | Configurable grading schemes, SGPA/CGPA computation, review/approval/publication workflow, provisional marksheet download | Automated revaluation payment workflow, blockchain/QR-verifiable degree certificates, supplementary auto-scheduling |
| 16 | `MOD-COM` | Communication and Notifications | **Core Notices**: news & notices, circulars, holiday-chart notices, targeted in-app feed, basic email notifications | SMS/WhatsApp/push providers, rich templates, delivery analytics, scheduled drip campaigns, two-way parent-faculty chat, async event fan-out |

> **Baseline Operational Reports in MVP**: Individual MVP modules provide scoped operational exports (student roster, attendance shortage list, fee collection/defaulter ledger, payment receipts, exam tabulation/result sheets) so staff can run daily operations before the dedicated cross-module `MOD-RPT` analytics module ships in Release 2.

---

### 2.2 Release 2 Scope (5 Modules — Campus Services, Placement & Analytics)

Release 2 brings full functional parity with campus-service areas observed in the reference portal (`OBS-005` through `OBS-008`) plus institutional analytics:

| # | Module Code | Module Name | Release 2 Scope Summary |
| :--- | :--- | :--- | :--- |
| 17 | `MOD-LIB` | Library Management | Catalog, copy barcodes/accession tracking, issue/return/renewal, reservations, configurable overdue fine ledger integration with `MOD-FEE` |
| 18 | `MOD-HST` | Hostel Management | Blocks/floors/rooms/beds, capacity, allocation/transfer/checkout, hostel fee-feed integration, maintenance/complaint log, warden attendance |
| 19 | `MOD-TRN` | Transportation Management | Routes/stops/vehicles/drivers, pass allocations, seat capacity tracking, stop-wise transport fee-feed integration, vehicle compliance dates |
| 20 | `MOD-PLC` | Training and Placement | Company directory, placement drives, configurable academic/backlog eligibility engine, applications, shortlisting, interviews, offer tracking |
| 21 | `MOD-RPT` | Reports and Analytics | Cross-module executive dashboards (Principal/HOD/Admin), scheduled reports, comparative trend charts, statutory/accreditation export templates |

---

### 2.3 Future Scope (5 Modules — Extended Enterprise Suite)

| # | Module Code | Module Name | Future Scope Summary |
| :--- | :--- | :--- | :--- |
| 22 | `MOD-HR` | HR Management | Non-faculty/staff records, recruitment, onboarding, attendance/leave management, service book, performance appraisals |
| 23 | `MOD-PRL` | Payroll Management | Salary structures, earnings/deductions, attendance/leave linkage, statutory deductions (configurable by jurisdiction), payslips, bank-export files |
| 24 | `MOD-INV` | Inventory Management | Asset register, consumables, labs/stores, vendor/purchase requests, stock inward/outward, maintenance lifecycle |
| 25 | `MOD-NAA` | Non-Academic Activities | Clubs, events, sports, NSS/NCC, participation/achievement certificates, and Enrichment programs (`OBS-009`, `OBS-010`) |
| 26 | `MOD-LMS` | Learning Management System | Course content repository, recorded media links (CDN), assignments, submissions, quizzes, rubrics, grading sync to `MOD-EXAM` (`OBS-014`) |

---

## 3. Explicit Out-of-Scope Items (All Initial Releases)

The following items are **explicitly excluded** unless added via formal change control:

- Full statutory **general-ledger double-entry accounting** / GST/tax filing engine (ERP tracks student fees, receipts, refunds, and exports summaries for external accounting software).
- **Proprietary copying** of JNCT AccSoft 2.0 code, branding, assets, database layouts, or non-public functionality.
- **Native iOS / Android mobile apps** in MVP (responsive web portal is required; native apps may be evaluated post-Release 2).
- **Custom video conferencing / live streaming server** (future LMS/communication may integrate third-party providers via URL/API).
- **Biometric/RFID/GPS hardware manufacturing or firmware** (software integration APIs only in future scope).
- **University-wide affiliate multi-college exam board administration** (single institution initially; multi-institution support is architectural readiness, not MVP functionality).
- **Autonomous AI grading, admissions decisioning, or dropout expulsion decisions** (human-in-the-loop required for all academic/financial decisions).
- **Guaranteed 1-million-concurrent-user deployment** without finalized workload definition, infrastructure budget, and verified load testing.

---

## 4. Scope Boundaries & External Integrations

| Integration Category | MVP Approach | Release 2 / Future Approach |
| :--- | :--- | :--- |
| **Online Payment Gateway** | Provider-agnostic integration boundary + verified webhook contract; exact vendor TBD (`OQ-010`) | Multi-gateway fallback, settlement file reconciliation |
| **Email / SMS / WhatsApp / Push** | Email interface + in-app notices (`MOD-COM`); SMS/WhatsApp provider TBD (`OQ-018`) | Async queue-backed omnichannel gateway adapters |
| **Document / File Storage** | File storage abstraction (local encrypted Linux filesystem vs S3-compatible object storage TBD — `OQ-029`) | Object storage + CDN with signed URLs for non-sensitive assets |
| **Identity / SSO** | Built-in Spring Security auth (exact token/session strategy finalized in Phase 1 — `OQ-015`) | Optional institutional SSO (OIDC/SAML2) |
| **External LMS** | Optional configurable outbound link if college uses existing LMS (`OQ-026`) | Native `MOD-LMS` module or LTI integration |
| **Government / University Exports** | Scoped CSV/PDF operational exports | Configurable accreditation/statutory export packs (`MOD-RPT`) |

---

## 5. Multi-Institution Readiness Boundary

| Capability | MVP (Single Institution) | Future Multi-Institution Expansion |
| :--- | :--- | :--- |
| Institution concept | Single active institution record configured at bootstrap | Multiple isolated institutions / campuses under platform |
| Data scoping | Conceptual `institution_id` boundary enforced across domain queries | Strict tenant isolation (row scoping + optional dedicated schema/DB review) |
| Role scoping | Institution-scoped roles + restricted `SUPER_ADMIN` | Platform `SUPER_ADMIN` manages tenant onboarding; `COLLEGE_ADMIN` stays strictly within own institution |
| Configuration | Policy values externalized per institution (attendance, grading, fees) | Self-service per-institution configuration console & branding |
| Billing / Licensing | Out of scope | Out of scope until commercial model defined |

---

## 6. Strict Phase 0 Scope Restrictions

In Phase 0, the team **strictly produces Markdown planning and requirements documentation only**. Explicitly forbidden in Phase 0:

- Creating React/TypeScript frontend code or Node packages.
- Creating Spring Boot/Java backend code or Maven builds.
- Writing SQL DDL tables, views, indexes, or database migrations.
- Implementing authentication, authorization, or integrations.
- Installing dependencies or provisioning Linux servers, Docker, Redis, or Kafka.
- Beginning Phase 1 prior to explicit Product Owner approval.

---

## 7. Scope Assumptions & Risks Reference

- Key working assumptions: `ASM-001` to `ASM-006` in [assumptions-and-open-questions.md](../decisions/assumptions-and-open-questions.md).
- High-impact scope questions: `OQ-001` (institutional policies), `OQ-010` (payment gateway), `OQ-024`–`OQ-026` (reference portal labels and LMS expectation).
- Scope creep risk: Tracked as `RISK-001` in [assumptions-and-open-questions.md](../decisions/assumptions-and-open-questions.md).
