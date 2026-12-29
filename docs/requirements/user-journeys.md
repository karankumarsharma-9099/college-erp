# User Journeys — College ERP Management System

## 1. Purpose

This document describes realistic, end-to-end **user journeys (`UJ-001` through `UJ-012`)** covering **all 12 target ERP roles**, highlighting dashboard touchpoints, reference-portal-aligned widgets (`OBS-012`–`OBS-016`), failure paths, and authorization checks. All names and identifiers below are **fictional**.

---

## 2. Journey Index

| Journey ID | Role | Release Scope | Primary Goal |
| :--- | :--- | :--- | :--- |
| `UJ-001` | `SUPER_ADMIN` | MVP | Bootstrap institution, configure security/audit policies, monitor platform health |
| `UJ-002` | `COLLEGE_ADMIN` | MVP | Configure academic session, process admissions, verify parent-child links, manage operations |
| `UJ-003` | `PRINCIPAL` | MVP / R2 | Review institutional KPIs, approve result publication & policy exceptions, oversee quality |
| `UJ-004` | `HOD` | MVP | Allocate department offerings, approve timetable, monitor shortages & internal marks |
| `UJ-005` | `FACULTY` | MVP | View teaching timetable, mark class attendance, enter authorized internal marks |
| `UJ-006` | `STUDENT` | MVP / R2 | Academic dashboard, session switcher, timetable, attendance, fees, results, placements |
| `UJ-007` | `PARENT` | MVP / R2 | Parent Desk: switch linked children, check attendance, fee status, notices, holiday chart |
| `UJ-008` | `ACCOUNTANT` | MVP | Manage fee structures, generate invoices, track/reconcile payments, issue receipts, refunds |
| `UJ-009` | `LIBRARIAN` | Release 2 | Catalog books, issue/return items, track overdue fines |
| `UJ-010` | `PLACEMENT_OFFICER` | Release 2 | Create placement drive, define eligibility rules, publish opportunity, review applications |
| `UJ-011` | `HOSTEL_ADMIN` | Release 2 | Manage room/bed inventory, allocate/transfer/checkout students, log hostel fee feed |
| `UJ-012` | `TRANSPORT_ADMIN` | Release 2 | Manage routes/stops/vehicles, allocate passes, monitor capacity & fee feed |

---

## 3. Detailed Journeys

### `UJ-001` — Super Admin: Platform Bootstrap & Security Governance
- **Persona**: Platform Technical Admin (fictional: *Rohan Verma*, `SUPER_ADMIN`).
- **Preconditions**: Fresh deployed Linux JAR instance with initial bootstrap credentials (rotated at first login).
- **Steps**:
  1. Authenticate using strong credentials (MFA-ready per `OQ-014`).
  2. Configure institution baseline record (single college: name, code, timezone, default currency — `OQ-013`, `OQ-030`).
  3. Create initial `COLLEGE_ADMIN` account with forced password reset on first sign-in.
  4. Review global security policies (lockout thresholds, session duration, allowed upload types, audit retention).
  5. Inspect audit event dashboard for failed logins, privilege escalations, or break-glass events.
- **Authorization & Edge Case**: Attempts by `SUPER_ADMIN` to view raw student marks or financial ledgers emit an audited event and are read-only; no silent edit path exists.
- **Related FRs**: `FR-AUTH-001`–`010`, `FR-ACA-001`.

---

### `UJ-002` — College Administrator: Session Setup, Admission Conversion & Ward Verification
- **Persona**: Registrar / Admin (fictional: *Anita Deshmukh*, `COLLEGE_ADMIN`).
- **Preconditions**: Active session setup rights granted.
- **Steps**:
  1. Create new academic session (`2026-27 Odd`), configure academic calendar and **holiday chart** (`OBS-016`).
  2. Verify departments (`MOD-DEPT`), degree programs, semesters, and sections (`MOD-ACA`, `MOD-SEM`).
  3. Review approved admission applicants (`MOD-ADM`), trigger **convert to Student** (`MOD-STD`), generating unique enrollment/roll ID and initial user credentials.
  4. Create/import Guardian profile (`MOD-PAR`), verify submitted relationship evidence, and activate `VERIFIED_ACTIVE` link to the student(s).
  5. Publish institution-wide welcome notice (`MOD-COM`, `OBS-015`).
- **Error Handling**: Duplicate applicant email/enrollment number blocked gracefully; incomplete verification keeps parent link in `PENDING_VERIFICATION` (zero student data exposed).
- **Related FRs**: `FR-ACA-001`–`006`, `FR-DEPT-001`–`004`, `FR-ADM-001`–`007`, `FR-STD-001`–`005`, `FR-PAR-001`–`004`, `FR-COM-001`–`004`.

---

### `UJ-003` — Principal: Executive Oversight & Publication Approvals
- **Persona**: Principal (fictional: *Dr. Meera Kulkarni*, `PRINCIPAL`).
- **Preconditions**: Active session underway; exam marks locked and pending publication.
- **Steps**:
  1. Log in to Executive Overview (MVP: scoped summaries; R2: full `MOD-RPT` analytics).
  2. Review department-wise attendance shortage alerts and fee-collection progress summaries.
  3. Review pending **concession/refund approvals** (above threshold per `OQ-011`) and approve or reject with mandatory remarks.
  4. Review draft **Result Publication Pack** submitted by Exam Cell (`MOD-RES`), verify summary pass/fail/withheld counts, and grant publication approval.
  5. Publish Principal's circular via `MOD-COM`.
- **Error Handling**: Attempting to publish results while any mandatory subject marks remain unlocked fails with a blocking checklist.
- **Related FRs**: `FR-ATT-007`, `FR-FEE-005`, `FR-PAY-007`, `FR-RES-004`–`005`, `FR-COM-001`, `FR-RPT-001`.

---

### `UJ-004` — HOD: Department Academic Planning & Monitoring
- **Persona**: HOD, Dept. of Computer Science (fictional: *Dr. Vikram Nair*, `HOD`).
- **Preconditions**: Assigned as active HOD for `CSE` department.
- **Steps**:
  1. Select academic session (`OBS-013`).
  2. Review semester course offerings (`MOD-CRS`) and assign active `CSE` faculty to offerings.
  3. Draft/approve weekly section timetable (`MOD-TT`), resolving any room/faculty clash warnings.
  4. Monitor department-wide attendance dashboard; review faculty **post-lock attendance override requests** (`MOD-ATT`) and approve/reject with remarks.
  5. Verify and approve internal assessment marks (`MOD-EXAM`) before forwarding to Exam Cell.
  6. Send targeted department notice (`MOD-COM`) to `CSE Semester 4` students.
- **Authorization Boundary**: Attempting to view `ECE` department offerings, marks, or overrides returns `403`.
- **Related FRs**: `FR-FAC-004`, `FR-CRS-004`–`006`, `FR-TT-003`–`005`, `FR-ATT-004`–`007`, `FR-EXAM-006`, `FR-COM-002`.

---

### `UJ-005` — Faculty: Daily Teaching, Attendance & Authorized Marks Entry
- **Persona**: Assistant Professor (fictional: *Prof. Neha Joshi*, `FACULTY`).
- **Preconditions**: Assigned to `CSE-301 Data Structures` for `CSE Sem 3 Sec A`.
- **Steps**:
  1. Log in and land on Faculty Dashboard showing **Today's Timetable** (`OBS-012`) and active session selector (`OBS-013`).
  2. Select assigned class slot (`CSE-301`, 10:00–11:00 AM, Room `B-204`).
  3. Open attendance marking screen (roster pre-loaded from `MOD-SEM` enrollment; defaults configurable per `OQ-002`).
  4. Mark exceptions (absent/late/on-duty), add optional topic delivered note, and click **Submit Attendance**.
  5. Review confirmation summary; notice a typo within configured edit window → edit entry with reason logged.
  6. Later in semester, open `MOD-EXAM` internal marks entry for `CSE-301`, enter scores / absent flags, save draft, then **Submit for Review**.
- **Error Handling**:
  - Submitting attendance on a declared **holiday** prompts warning/override per policy.
  - Editing after edit window expires blocks save and offers **Request Override from HOD**.
  - Entering marks > max component score or attempting marks entry for unassigned subject `CSE-302` is rejected.
- **Related FRs**: `FR-TT-006`, `FR-ATT-001`–`005`, `FR-EXAM-005`–`006`, `FR-COM-003`.

---

### `UJ-006` — Student: Self-Service Academic & Campus Portal
- **Persona**: Undergraduate Student (fictional: *Aarav Sharma*, `STD-2026-0142`, `STUDENT`).
- **Preconditions**: Active enrollment in `B.Tech CSE Sem 3 Sec A`.
- **Steps**:
  1. Log in with roll/institutional credentials (`MOD-IAM`).
  2. View **Academic Dashboard**: confirm selected **Academic Session** (`OBS-013`), check **Today's Timetable** (`OBS-012`), **News and Notices** (`OBS-015`), **Holiday Chart** (`OBS-016`), and quick link to `Academic LMS` *(future native / optional external link — `OBS-014`, `OQ-026`)*.
  3. Switch session selector to previous semester (`2025-26 Even`) to view historical timetable/attendance/results; switch back to current session.
  4. Open **Attendance** view: inspect overall and subject-wise %, view shortage warnings if below configured threshold (`OQ-002`).
  5. Open **Fees** (`OBS-003`): review itemized invoices, concessions, paid amounts, and outstanding balance; initiate online payment (`MOD-PAY`) → redirect to gateway → return to verified receipt download.
  6. Open **Examinations / Results**: check exam timetable & hall ticket (if eligible); view **published** results and download provisional marksheet PDF.
  7. *(Release 2)* View borrowed books (`MOD-LIB`), hostel room info (`MOD-HST`), bus pass (`MOD-TRN`), and browse/apply for eligible **Placement Drives** (`MOD-PLC`).
- **Error Handling**: Draft/withheld results are hidden; gateway pending callback shows `Payment Verification Pending` (never prematurely marks `PAID`!); URL manipulation to another student ID fails closed.
- **Related FRs**: `FR-ACA-002`, `FR-ACA-005`, `FR-TT-006`, `FR-ATT-006`, `FR-FEE-006`, `FR-PAY-003`–`004`, `FR-EXAM-004`, `FR-RES-006`–`007`, `FR-COM-005`, `FR-PLC-005`.

---

### `UJ-007` — Parent: Linked-Child Monitoring (Parent Desk Reference Flow)
- **Persona**: Parent of two enrolled siblings (fictional: *Sunita Sharma*, `PARENT`).
- **Preconditions**: Verified `VERIFIED_ACTIVE` links exist for both *Aarav Sharma* (`Sem 3`) and *Diya Sharma* (`Sem 1`).
- **Steps**:
  1. Log in to **Parent Desk** (`MOD-PAR`).
  2. View **Linked Children** switcher showing both verified wards; select *Aarav Sharma*.
  3. Check **Academic Session Selector** (`OBS-013`), **Today's Timetable** (`OBS-012`), **Attendance** % and shortage alerts (`MOD-ATT`).
  4. Check **Fees** (`OBS-003`): view pending invoices, due dates, payment history, and download receipts *(online payment action enabled only if `OQ-009` approves)*.
  5. View **News and Notices** (`OBS-015`), **Holiday Chart** (`OBS-016`), and general institute info (`OBS-004`).
  6. Switch ward selector to *Diya Sharma* → dashboard refreshes **all widgets atomically** to *Diya*'s session/data with zero stale *Aarav* records remaining on screen.
  7. Check **Published Results** when declared.
  8. *(Release 2)* View ward's Library status (`OBS-008`), Hostel room (`OBS-006`), Transport route (`OBS-007`), Placement overview (`OBS-005`).
- **Security Check**: Parent with zero verified links sees an instructional "Link Pending Verification" empty state (zero academic/fee data). Revoked link denies access immediately.
- **Related FRs**: `FR-PAR-003`–`006`, `FR-ATT-006`, `FR-FEE-006`, `FR-PAY-004`, `FR-RES-006`, `FR-COM-005`.

---

### `UJ-008` — Accountant: Fee Lifecycle, Payments, Receipts & Reconciliation
- **Persona**: Fee Accountant (fictional: *Suresh Patel*, `ACCOUNTANT`).
- **Preconditions**: Active financial year and institutional fee policy confirmed (`OQ-010`–`OQ-013`).
- **Steps**:
  1. Configure **Fee Heads** (Tuition, Exam, Lab, Caution Deposit) and **Fee Structures** by program/semester/category (`MOD-FEE`).
  2. Run **Batch Invoice Generation** preview for `B.Tech CSE Sem 3`, inspect counts/totals, and confirm issuance (idempotent so re-running never double-bills!).
  3. Record an **offline payment** (e.g., DD/NEFT reference with bank date) OR monitor settled **online gateway payments** (`MOD-PAY`).
  4. System posts credit atomically to `MOD-FEE` ledger and generates an **immutable numbered receipt** downloadable as PDF.
  5. Run **Daily Reconciliation** comparing gateway settlement statement vs. ERP settled ledger; flag mismatches for review.
  6. View **Outstanding Balance / Defaulter List** filtered by program/semester/ageing bucket and export CSV/PDF; trigger fee reminder notices (`MOD-COM`).
  7. Apply an authorized **scholarship/concession** or initiate a **refund request** (routed to checker approval if above threshold — `OQ-011`).
- **Error Handling**: Duplicate gateway webhook or double-clicked receipt submit does **not** double-credit; cancelled/refunded payments emit reversal entries without deleting history.
- **Related FRs**: `FR-FEE-001`–`008`, `FR-PAY-001`–`008`, `FR-COM-002`.

---

### `UJ-009` — Librarian *(Release 2)*: Circulation & Overdue Fines
- **Persona**: Chief Librarian (fictional: *Kavita Rao*, `LIBRARIAN`).
- **Steps**:
  1. Add book title metadata (ISBN, author, subject, edition) and register individual accession copies (`MOD-LIB`).
  2. Look up borrower (student or faculty minimal DTO) and verify borrowing limit and active status.
  3. **Issue** available book copy with policy-computed due date.
  4. Upon return, scan/enter accession ID; system calculates overdue days (respecting holiday chart if configured — `OQ-017`).
  5. If overdue or damaged/lost, post fine charge **idempotently** to `MOD-FEE` ledger (no separate disconnected cash register).
  6. View overdue report and dispatch reminder notices via `MOD-COM`.
- **Related FRs**: `FR-LIB-001`–`006`.

---

### `UJ-010` — Placement Officer *(Release 2)*: Placement Drive & Application Review
- **Persona**: Training & Placement Officer (fictional: *Rajesh Menon*, `PLACEMENT_OFFICER`).
- **Steps**:
  1. Register partner company profile and HR contact metadata (`MOD-PLC`).
  2. Create **Placement Drive** (role, CTC/package notes, drive date, deadline, job description).
  3. Define **Eligibility Criteria** (allowed departments/batches, minimum CGPA, max active backlogs, one-offer policy — `OQ-017`).
  4. Preview eligible student count computed from `MOD-STD`/`MOD-RES` summary contract.
  5. Publish opportunity → `MOD-COM` notifies **eligible students** only.
  6. Review incoming student applications, shortlist candidates, record interview round outcomes, and log final offers.
- **Error Handling**: Ineligible students see reason(s) why they cannot apply (without leaking peer lists); deadline expiry closes applications automatically.
- **Related FRs**: `FR-PLC-001`–`007`.

---

### `UJ-011` — Hostel Administrator *(Release 2)*: Room Allocation & Fee Trigger
- **Persona**: Hostel Admin / Chief Warden (fictional: *Mahesh Tiwari*, `HOSTEL_ADMIN`).
- **Steps**:
  1. Configure hostel blocks, floors, rooms, room types, and individual beds with capacity rules (`MOD-HST`).
  2. Review student hostel requests or assign eligible student to an available bed (concurrency-safe so two admins cannot double-book the same bed!).
  3. Trigger room/mess fee charge feed into `MOD-FEE` for the active term.
  4. Record room transfers, maintenance complaints, or student checkout with clearance check against pending damages/dues.
- **Related FRs**: `FR-HST-001`–`006`.

---

### `UJ-012` — Transport Administrator *(Release 2)*: Route, Vehicle & Pass Management
- **Persona**: Transport Officer (fictional: *Deepak Singh*, `TRANSPORT_ADMIN`).
- **Steps**:
  1. Maintain vehicles, compliance expiry dates (insurance/fitness), drivers, routes, ordered stops, and stop-wise fee slabs (`MOD-TRN`).
  2. Allocate student/faculty transport pass to a specific route + stop (enforcing vehicle seat capacity).
  3. Post transport fee demand into `MOD-FEE` (for students; policy TBD for staff — `OQ-017`).
  4. Publish delay/route-change alert via `MOD-COM` to pass holders of that affected route only.
- **Related FRs**: `FR-TRN-001`–`006`.
