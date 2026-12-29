# Module Catalogue — College ERP Management System

## 1. Purpose

This catalogue serves as the **single canonical registry** of all **26 ERP modules**, documenting module codes, requirement prefixes, release tiers, logical team ownership, conceptual data ownership, exposed contracts, and multi-institution scoping expectations.

> **Tier Totals**: **16 MVP** + **5 Release 2** + **5 Future Scope** = **26 Modules**.

---

## 2. Summary Registry

| # | Module Code | Req Prefix | Module Name | Release Tier | Core / Additional | Logical Owner Track | Reference Portal Observation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `MOD-IAM` | `AUTH` | Identity and Access Management | **MVP** | Core | Platform & Security | Foundation for all portals |
| 2 | `MOD-ADM` | `ADM` | Admission Management | **MVP** | Core | People & Enrollment | Upstream of Student |
| 3 | `MOD-STD` | `STD` | Student Management | **MVP** | Core | People & Enrollment | `OBS-004` (`General Info`) |
| 4 | `MOD-PAR` | `PAR` | Parent Management | **MVP** | Core | People & Enrollment | Parent Desk (`OBS-004`) |
| 5 | `MOD-FAC` | `FAC` | Faculty Management | **MVP** | Core | People & Enrollment | Internal academic ops |
| 6 | `MOD-DEPT` | `DEPT` | Department Management | **MVP** | Core | Core Academic | Institutional structure |
| 7 | `MOD-ACA` | `ACA` | Academic Management | **MVP** | Core | Core Academic | `OBS-001`, `OBS-002`, `OBS-013`, `OBS-016` |
| 8 | `MOD-CRS` | `CRS` | Course and Subject Management | **MVP** | Core | Core Academic | `OBS-001`, `OBS-002` |
| 9 | `MOD-SEM` | `SEM` | Semester and Section Management | **MVP** | Core | Core Academic | `OBS-001`, `OBS-002` |
| 10 | `MOD-TT` | `TT` | Timetable Management | **MVP** | Core | Core Academic | `OBS-002`, `OBS-012` (`Today's timetable`) |
| 11 | `MOD-ATT` | `ATT` | Attendance Management | **MVP** | Core | Core Academic | `OBS-001`, `OBS-002` |
| 12 | `MOD-FEE` | `FEE` | Fees Management | **MVP** | Core | Finance & Operations | `OBS-003` (`Fees`) |
| 13 | `MOD-PAY` | `PAY` | Payment Management | **MVP** | Core | Finance & Operations | `OBS-003` (`Fees`) |
| 14 | `MOD-EXAM` | `EXAM` | Examination Management | **MVP** | Core | Core Academic | `OBS-001`, `OBS-002` |
| 15 | `MOD-RES` | `RES` | Result Management | **MVP** | Core | Core Academic | `OBS-001`, `OBS-002` |
| 16 | `MOD-COM` | `COM` | Communication and Notifications | **MVP (Core)** / R2 (Omni) | Additional *(Core Notices elevated to MVP)* | Platform & Security | `OBS-011`, `OBS-015`, `OBS-016` |
| 17 | `MOD-LIB` | `LIB` | Library Management | **Release 2** | Additional | Campus Life & Career | `OBS-008` (`Library`) |
| 18 | `MOD-HST` | `HST` | Hostel Management | **Release 2** | Additional | Campus Life & Career | `OBS-006` (`Hostel`) |
| 19 | `MOD-TRN` | `TRN` | Transportation Management | **Release 2** | Additional | Campus Life & Career | `OBS-007` (`Transportation`) |
| 20 | `MOD-PLC` | `PLC` | Training and Placement | **Release 2** | Additional | Campus Life & Career | `OBS-005` (`Placements`) |
| 21 | `MOD-RPT` | `RPT` | Reports and Analytics | **Release 2** | Additional | Platform & Security | Executive & statutory BI |
| 22 | `MOD-HR` | `HR` | HR Management | **Future Scope** | Additional | People & Enrollment | Back-office staff ERP |
| 23 | `MOD-PRL` | `PRL` | Payroll Management | **Future Scope** | Additional | Finance & Operations | Back-office staff ERP |
| 24 | `MOD-INV` | `INV` | Inventory Management | **Future Scope** | Additional | Finance & Operations | Back-office campus ops |
| 25 | `MOD-NAA` | `NAA` | Non-Academic Activities | **Future Scope** | Additional | Campus Life & Career | `OBS-009`, `OBS-010` (`Non Academic`, `Enrichment`) |
| 26 | `MOD-LMS` | `LMS` | Learning Management System | **Future Scope** | Additional | Core Academic | `OBS-014` (`Academic LMS`) |

> **Why `MOD-COM` is MVP (Core)**: The reference portal prominently displays `News and notices` (`OBS-015`), `Holiday chart` (`OBS-016`), and `Communication` (`OBS-011`), and core Parent/Student journeys require viewing announcements in MVP. Omnichannel SMS/WhatsApp/push, templates, and message-broker fan-out remain Release 2.

> **Why `MOD-RPT` is Release 2**: Each MVP module owns its mandatory day-one operational exports (e.g., attendance register, fee defaulter list, receipts, tabulation sheets). Dedicated cross-module BI dashboards, historical trend analytics, and accreditation packs belong to `MOD-RPT` in Release 2.

---

## 3. Detailed Module Cards

### 3.1 MVP Modules (16)

#### `MOD-IAM` — Identity and Access Management (`AUTH`)
- **Primary Responsibility**: User accounts, credentials, authentication, session/token lifecycle, role & permission definitions, resource-level authorization policy service, password resets, account lockouts, MFA readiness for privileged accounts, security & audit log sink.
- **Conceptual Data Owned**: User principals, roles, permissions, role assignments (scoped to institution/department), session metadata, audit trail records. *(Note: No physical SQL schema in Phase 0.)*
- **Public Contract Provided**: Identity verification, current principal & scope resolver, permission evaluation API, audit event recording interface, account provisioning API.
- **Excludes**: Domain profile attributes (student roll number, faculty designation, guardian relationship semantics).

#### `MOD-ADM` — Admission Management (`ADM`)
- **Primary Responsibility**: Admission cycles, program intake quotas, applicant records, verification status, merit/approval workflow, admission offer issuance, hand-off trigger converting accepted applicant into `MOD-STD` student.
- **Conceptual Data Owned**: Admission cycles, applications, applicant document metadata, review decisions, admission sequence tracking.
- **Public Contract Provided**: Approved-applicant hand-off event/command consumed by `MOD-STD`; intake summary statistics.
- **Excludes**: Ongoing enrolled student academic lifecycle (owned by `MOD-STD`).

#### `MOD-STD` — Student Management (`STD`)
- **Primary Responsibility**: Master student profile, unique roll/enrollment identifiers, academic program binding, enrollment status lifecycle (`PROSPECTIVE` → `ACTIVE` → `ON_LEAVE`/`SUSPENDED`/`DETAINED` → `GRADUATED`/`WITHDRAWN`), category/metadata, document references, student self-service profile view.
- **Conceptual Data Owned**: Student master record, identifiers, status history, document references.
- **Public Contract Provided**: Student lookup & status validation, minimal summary DTOs for finance/library/hostel/transport/placement (principle of minimum data exposure).
- **Excludes**: Guardian login links (`MOD-PAR`), section placement history (`MOD-SEM`), fees (`MOD-FEE`).

#### `MOD-PAR` — Parent Management (`PAR`)
- **Primary Responsibility**: Guardian/parent profile records, verified parent-to-student relationship mapping (supporting multiple children per parent and multiple guardians per student), primary/billing/emergency contact flags, relationship verification & revocation, ward switcher context for Parent Desk.
- **Conceptual Data Owned**: Guardian profiles, parent-student linkage records, verification audit state.
- **Public Contract Provided**: Authoritative `isVerifiedGuardianOf(parentUserId, studentId)` authorization predicate, list of active linked ward IDs for a parent user, guardian contact directory for authorized notifications.
- **Excludes**: Student master academic fields or direct edits to academic/financial records.

#### `MOD-FAC` — Faculty Management (`FAC`)
- **Primary Responsibility**: Faculty master profile, employee code, primary department affiliation, designation, qualification/specialization tags, active/inactive status.
- **Conceptual Data Owned**: Faculty profile record, specialization tags, status history.
- **Public Contract Provided**: Faculty summary lookup, department-scoped faculty roster, active eligibility check for course/timetable assignment.
- **Excludes**: Payroll, leave accrual, recruitment, and appraisal workflows (owned by future `MOD-HR` / `MOD-PRL`).

#### `MOD-DEPT` — Department Management (`DEPT`)
- **Primary Responsibility**: Institutional department registry (e.g., Computer Science, Mechanical — fictional examples), department status, active HOD designation binding, mapping departments to offered academic programs.
- **Conceptual Data Owned**: Department records, HOD appointment records (effective date range).
- **Public Contract Provided**: Department lookup, authoritative `isHodOfDepartment(userId, departmentId)` authorization predicate.
- **Excludes**: Subject syllabi (`MOD-CRS`) or faculty payroll records (`MOD-PRL`).

#### `MOD-ACA` — Academic Management (`ACA`)
- **Primary Responsibility**: Academic sessions/years, degree programs, academic regulations/schemes, academic calendar dates, institutional **holiday chart** (`OBS-016`), active/archived session switching (`OBS-013`), institution-wide academic policy parameters (configurable attendance thresholds, edit windows).
- **Conceptual Data Owned**: Institutions (single active in MVP), academic sessions, programs, regulations/schemes, calendar events, holiday chart entries, academic policy configs.
- **Public Contract Provided**: Active academic session context, holiday/working-day lookup, academic policy configuration reader.
- **Excludes**: Specific semester/section student rosters (`MOD-SEM`), subject credit definitions (`MOD-CRS`).

#### `MOD-CRS` — Course and Subject Management (`CRS`)
- **Primary Responsibility**: Subject/course master catalog (code, title, type: theory/lab/elective/project, credits, max internal/external weightage metadata), program-semester curriculum mapping, **course offerings** per session/semester, assigning faculty to course offerings.
- **Conceptual Data Owned**: Subject catalog, curriculum mapping, course offerings, faculty-offering assignments.
- **Public Contract Provided**: Course offering lookup, authoritative `isFacultyAssignedToOffering(userId, offeringId)` predicate, credit weight metadata for `MOD-EXAM`/`MOD-RES`.
- **Excludes**: Weekly clock-time scheduling (`MOD-TT`) or lecture attendance marks (`MOD-ATT`).

#### `MOD-SEM` — Semester and Section Management (`SEM`)
- **Primary Responsibility**: Batches/cohorts, semesters/terms within academic sessions, sections/divisions with capacity limits, student enrollment into semester/section & enrolled course offerings, semester promotion/detention/back-year transitions.
- **Conceptual Data Owned**: Batches, terms/semesters, sections, student term enrollments, student course registrations.
- **Public Contract Provided**: Active section rosters, student's enrolled offerings per session (read by `MOD-ATT`, `MOD-TT`, `MOD-EXAM`, `MOD-FEE`).
- **Excludes**: Exam grading logic (`MOD-RES`).

#### `MOD-TT` — Timetable Management (`TT`)
- **Primary Responsibility**: Institutional bell/period time slots, room/lab registry, weekly timetable authoring per section and session, hard clash detection (faculty double-booking, room double-booking, section double-booking), holiday/substitute-faculty overrides, **Today's Timetable** widget (`OBS-012`) for Students, Parents, and Faculty.
- **Conceptual Data Owned**: Time slots, classrooms/labs, timetable entries, schedule overrides/substitutions.
- **Public Contract Provided**: Scheduled class sessions for a given date/offering (used by `MOD-ATT` and dashboards).
- **Excludes**: Actual attendance status marking (`MOD-ATT`).

#### `MOD-ATT` — Attendance Management (`ATT`)
- **Primary Responsibility**: Creating/opening attendance sessions linked to course offerings & timetable slots, bulk/individual student marking (`PRESENT`, `ABSENT`, `LATE`, `EXCUSED`/`ON_DUTY` — configurable per `OQ-002`), configurable faculty edit window, late/post-lock override approval by HOD/Admin with audit reason, attendance percentage calculation, shortage flagging, baseline attendance register export.
- **Conceptual Data Owned**: Attendance sessions, per-student attendance marks, override request/approval logs.
- **Public Contract Provided**: Attendance summary & shortage status per student/offering/session (read by dashboards, `MOD-EXAM` eligibility check, and `MOD-RPT`).
- **Excludes**: Staff/faculty HR attendance (`MOD-HR`) or biometric firmware.

#### `MOD-FEE` — Fees Management (`FEE`)
- **Primary Responsibility**: Fee heads (tuition, exam, lab, library fine, hostel, transport, etc.), fee structures by session/program/semester/category, invoice/demand generation (individual & batch), approved concessions/scholarships/waivers, configurable late-fee policy calculation, student financial ledger (immutable debit/credit entries), fee charge-feed API for campus modules (`MOD-LIB`, `MOD-HST`, `MOD-TRN`), defaulter list export.
- **Conceptual Data Owned**: Fee heads, fee structures, fee invoices/demands, line items, concessions, ledger entries, charge-feed idempotency records.
- **Public Contract Provided**: Outstanding balance & invoice breakdown (read by `MOD-PAY`, Student/Parent portals, eligibility checks); idempotent `postExternalCharge(...)` contract for R2 campus modules.
- **Excludes**: Money movement, gateway callbacks, receipt serial issuance (`MOD-PAY`).

#### `MOD-PAY` — Payment Management (`PAY`)
- **Primary Responsibility**: Recording offline/manual payments (cash/DD/cheque/NEFT/UPI ref with maker-checker option), online payment gateway checkout initiation & signed webhook verification, idempotent transaction posting to `MOD-FEE` ledger, immutable numbered receipt generation (PDF/printable), failed/pending transaction handling, reconciliation status tracking, controlled refund/reversal workflow with audit trail.
- **Conceptual Data Owned**: Payment attempts/intents, gateway webhook logs, settled payment records, receipt records & sequence counters, refund requests/records, reconciliation batches.
- **Public Contract Provided**: Payment confirmation & receipt lookup; payment posting command to `MOD-FEE` (with idempotency key).
- **Excludes**: Defining fee structures or scholarship rules (`MOD-FEE`).

#### `MOD-EXAM` — Examination Management (`EXAM`)
- **Primary Responsibility**: Exam sessions (mid-term, internal, practical, end-term, supplementary — configurable), assessment component weightages, exam timetable/schedule, exam eligibility verification (fee-clearance & attendance flags per configurable policy — `OQ-006`, `OQ-007`), hall ticket/admit card generation, authorized marks entry by faculty/exam cell, absent/malpractice flags, moderation workflow, marks freeze/lock preventing unapproved edits, basic tabulation sheet export.
- **Conceptual Data Owned**: Exam sessions, exam schedules, assessment components, eligibility snapshots, hall ticket records, student marks entries, moderation/lock logs.
- **Public Contract Provided**: Locked/verified marks snapshot consumed by `MOD-RES`.
- **Excludes**: Final GPA calculation, grade letters, and public result publication (`MOD-RES`).

#### `MOD-RES` — Result Management (`RES`)
- **Primary Responsibility**: Configurable grading scales & pass/fail/grace rules (`OQ-003`), SGPA/CGPA/credit-earned/backlog computation from locked marks, draft result review & institutional approval (Principal/Exam Controller), controlled result publication (with burst-ready read caching plan), withheld-result flag, provisional marksheet/grade-card export, controlled re-evaluation/update versioning (never silent overwrite).
- **Conceptual Data Owned**: Grading schemes, computed result snapshots, backlog summaries, publication state, result revision history, marksheet issuance logs.
- **Public Contract Provided**: Published result view for Student/Parent; verified CGPA/backlog summary contract consumed by `MOD-SEM` (promotion) and `MOD-PLC` (eligibility).
- **Excludes**: Raw marks capture before lock (`MOD-EXAM`).

#### `MOD-COM` — Communication and Notifications (`COM`)
- **Primary Responsibility**: **MVP**: Institutional news, notices, circulars (`OBS-015`), holiday chart announcements (`OBS-016`), targeted audience scoping (all, role, department, program, section, individual), publish/expiry dates, attachment metadata, in-app notification feed, basic email adapter. **Release 2**: SMS/WhatsApp/push adapters, reusable templates, delivery logs, read receipts, async broker fan-out, moderated parent-faculty messaging.
- **Conceptual Data Owned**: Announcements/notices, audience targets, in-app notifications, read states, dispatch logs (and templates in R2).
- **Public Contract Provided**: `publishNotification(...)` interface called by other modules (e.g., attendance shortage, fee invoice/receipt, exam schedule, result published, placement drive).
- **Excludes**: Direct ownership of domain events that triggered the message.

---

### 3.2 Release 2 Modules (5)

| Module Code | Data Owned | Key Public Contracts / Integration Notes |
| :--- | :--- | :--- |
| **`MOD-LIB`** (`LIB`) | Catalog titles, authors/ISBN, physical accession copies, borrow/return transactions, reservations, fine calculations | Reads minimal borrower summary (`MOD-STD`/`MOD-FAC`); posts overdue/lost-book fines to `MOD-FEE`; triggers reminders via `MOD-COM` |
| **`MOD-HST`** (`HST`) | Hostel blocks, rooms, beds, capacity rules, student allocations/transfers/checkouts, complaint logs, hostel attendance | Reads resident summary (`MOD-STD`); posts room/mess fee demands to `MOD-FEE`; triggers alerts via `MOD-COM` |
| **`MOD-TRN`** (`TRN`) | Routes, stops, vehicles, drivers, pass allocations, seat capacities, compliance expiry dates | Reads commuter summary (`MOD-STD`/`MOD-FAC`); posts route/stop fee demands to `MOD-FEE`; triggers route alerts via `MOD-COM` |
| **`MOD-PLC`** (`PLC`) | Partner companies, placement drives, eligibility criteria definitions, student applications, round outcomes, offer letters/metadata | Reads verified academic/backlog eligibility summary (`MOD-STD`, `MOD-RES`); publishes drive notifications via `MOD-COM` |
| **`MOD-RPT`** (`RPT`) | Report definitions, scheduled job metadata, export audit logs, pre-aggregated analytical snapshots (non-authoritative) | Read-only analytical consumer across modules (reads replicas/summary views, never mutates domain tables) |

---

### 3.3 Future Scope Modules (5)

| Module Code | Data Owned | Key Public Contracts / Integration Notes |
| :--- | :--- | :--- |
| **`MOD-HR`** (`HR`) | Employee master (non-faculty + faculty HR extension), recruitment, onboarding, leave policies/balances/requests, staff attendance, service book | Extends employee identity from `MOD-IAM` / links to `MOD-FAC`; feeds leave/unpaid-days to `MOD-PRL` |
| **`MOD-PRL`** (`PRL`) | Salary structures, pay components, monthly payroll runs, deduction rules, payslips, disbursement export batches | Consumes `MOD-HR` active staff & leave summaries; never exposed to academic/student/parent roles |
| **`MOD-INV`** (`INV`) | Item categories, vendors, purchase requests/orders, stock ledgers, lab/asset assignments, maintenance records | Scoped to institution/department; future budget export hook |
| **`MOD-NAA`** (`NAA`) | Clubs, student memberships, events, sports/NSS/NCC records, enrichment programs (`OBS-009`, `OBS-010`), participation certificates | Reads `MOD-STD`; optional transcript/co-curricular summary link |
| **`MOD-LMS`** (`LMS`) | Course spaces, modules/lessons, study materials metadata, assignments, student submissions, quizzes, rubrics, discussion threads | Binds to `MOD-CRS` offerings & `MOD-SEM` enrollments; optional approved score export to `MOD-EXAM` |

---

## 4. Module Boundary Rules (Enforced in Phase 1)

1. Each module owns its business rules and persistence tables exclusively.
2. Inter-module reads use **narrow DTO service contracts** (minimum necessary fields — e.g., `MOD-PLC` receives CGPA/backlog count, not full medical/address/fee details).
3. Cross-module financial charges from `MOD-LIB`, `MOD-HST`, and `MOD-TRN` flow **one-way** into `MOD-FEE` via an idempotent charge-feed contract.
4. No module may directly mutate `MOD-RES` published grades or `MOD-PAY` settled receipts outside their owning module's audited workflow APIs.
