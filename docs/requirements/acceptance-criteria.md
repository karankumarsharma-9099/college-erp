# Acceptance Criteria — College ERP Management System

## 1. Purpose

This document provides **testable Given / When / Then acceptance criteria (`AC-*`)** covering all **26 ERP modules** (matching every `AC-*` cross-reference in [functional-requirements.md](functional-requirements.md)) plus **cross-cutting NFR and security release gates**.

> **Data Rule**: All identifiers and examples below (e.g., `STD-2026-0142`, `CSE-301`) are fictional test fixtures.

---

## 2. Module Acceptance Criteria

### `MOD-IAM` — Identity and Access Management (`AC-AUTH`)
- **`AC-AUTH-001`** *(Covers `FR-AUTH-001`, `NFR-AUTHN-001`)*: **Given** an `ACTIVE` user with valid credentials, **When** they submit login, **Then** authentication succeeds, server-side institution context is bound, credentials/hashes never appear in responses or logs, and a login audit record is written.
- **`AC-AUTH-002`** *(Covers `FR-AUTH-005`, `NFR-AUTHN-002`)*: **Given** repeated failed login attempts exceeding the configured threshold (`OQ-014`), **When** another attempt arrives, **Then** the account is temporarily locked / rate-limited, returns a generic non-enumerating error, and emits a security audit event.
- **`AC-AUTH-003`** *(Covers `FR-AUTH-002`, `WF-012`, `NFR-AUTHN-004`)*: **Given** an authenticated user with an active session, **When** an admin marks the account `DISABLED` or resets/changes the password or revokes a role, **Then** subsequent API requests using the prior session/token are immediately rejected (`401`/`403`).
- **`AC-AUTH-004`** *(Covers `FR-AUTH-004`, `NFR-AUTHN-003`)*: **Given** a password-reset request for a registered or unregistered identifier, **When** submitted, **Then** the HTTP response does not disclose account existence; valid reset tokens are single-use and expire after the configured window.
- **`AC-AUTH-005`** *(Covers `FR-AUTH-006`, `FR-AUTH-007`, `RLA-001`–`012`, `NFR-AUTHZ-001`–`002`)*: **Given** a protected endpoint invoked without explicit allow permission or with a tampered resource ID outside the caller's scope, **When** requested, **Then** backend returns `403`/`404` (fail closed) and records denied sensitive attempts.
- **`AC-AUTH-006`** *(Covers `FR-AUTH-008`, `FR-AUTH-009`, `NFR-AUD-001`–`003`)*: **Given** a privileged role grant, refund approval, marks edit, or parent-link change, **When** executed, **Then** an immutable audit record captures UTC time, actor, role, correlation ID, entity, action, and redacted summary; no routine admin role can delete or alter it.

### `MOD-ADM` — Admission Management (`AC-ADM`)
- **`AC-ADM-001`** *(Covers `FR-ADM-001`, `FR-ADM-002`)*: **Given** an open admission cycle, **When** staff capture an applicant matching an existing applicant's duplicate key, **Then** the system flags/blocks duplicate creation with an actionable conflict message.
- **`AC-ADM-002`** *(Covers `FR-ADM-003`, `FR-ADM-004`)*: **Given** an applicant with pending mandatory documents, **When** staff attempt to move the application directly to `OFFERED` (when policy requires verification), **Then** the transition is rejected until documents are `VERIFIED` or authorized exception recorded.
- **`AC-ADM-003`** *(Covers `FR-ADM-005`, `WF-002`)*: **Given** an `OFFERED` accepted applicant, **When** conversion to Student is triggered twice (retry/double-click), **Then** **exactly one** `MOD-STD` record and `MOD-IAM` account are created (`idempotent`), linked back to the application ID.

### `MOD-STD` — Student Management (`AC-STD`)
- **`AC-STD-001`** *(Covers `FR-STD-001`, `FR-STD-002`)*: **Given** a valid converted or `LEGACY_IMPORT` student record, **When** created, **Then** a unique enrollment/roll ID is enforced within the institution and duplicate IDs are rejected.
- **`AC-STD-002`** *(Covers `FR-STD-003`, `WF-001`)*: **Given** an `ACTIVE` student transitioned to `WITHDRAWN` or `GRADUATED`, **When** saved with reason and effective date, **Then** historical attendance/fee/result records remain preserved and read-accessible to authorized roles while invalid reverse transitions (e.g., `GRADUATED` → `ENROLLED`) are rejected.
- **`AC-STD-003`** *(Covers `FR-STD-005`, `FR-STD-006`, `RLA-002`)*: **Given** `STUDENT` `STD-2026-0142`, **When** they request profile or document URL belonging to `STD-2026-0143`, **Then** backend rejects (`403`/`404`) and does not disclose peer details.

### `MOD-PAR` — Parent Management (`AC-PAR`)
- **`AC-PAR-001`** *(Covers `FR-PAR-001`, `FR-PAR-002`)*: **Given** two enrolled siblings (`STD-2026-0142`, `STD-2026-0199`), **When** both are linked and verified to one guardian account, **Then** the guardian's Parent Desk lists both wards and allows switching between them cleanly.
- **`AC-PAR-002`** *(Covers `FR-PAR-003`, `WF-006`)*: **Given** a parent-student link in `PENDING_VERIFICATION` state, **When** the parent requests ward attendance or fee data, **Then** backend denies access (`403`) until authorized verification activates `VERIFIED_ACTIVE`.
- **`AC-PAR-003`** *(Covers `FR-PAR-004`, `RLA-003`, `NFR-AUTHZ-003`)*: **Given** an active verified link that is changed to `REVOKED`, **When** the parent immediately refreshes any ward API endpoint (even milliseconds later), **Then** access is **immediately denied** with zero stale cached ward data returned.
- **`AC-PAR-004`** *(Covers `FR-PAR-005`, `RLA-004`)*: **Given** a logged-in parent, **When** they tamper with `wardId`/`studentId` parameter to target an unlinked student, **Then** backend rejects (`403`/`404`) and logs a security audit event; switching between two valid siblings clears previous sibling state completely.

### `MOD-FAC` — Faculty Management (`AC-FAC`)
- **`AC-FAC-001`** *(Covers `FR-FAC-001`, `FR-FAC-002`)*: **Given** a faculty member marked `RESIGNED`/`INACTIVE`, **When** HOD attempts to assign them to a new course offering, **Then** assignment is rejected while prior attendance/marks authored by that faculty remain intact.
- **`AC-FAC-002`** *(Covers `FR-FAC-004`, `FR-FAC-005`)*: **Given** a `STUDENT` reading faculty directory, **When** response is returned, **Then** only campus-public fields (name, dept, designation, office contact) are included; private personal fields remain omitted.

### `MOD-DEPT` — Department Management (`AC-DEPT`)
- **`AC-DEPT-001`** *(Covers `FR-DEPT-001`, `FR-DEPT-003`)*: **Given** a department containing active students/offerings, **When** deactivation is attempted, **Then** the system blocks deactivation until records are reassigned.
- **`AC-DEPT-002`** *(Covers `FR-DEPT-002`, `FR-DEPT-004`, `RLA-007`)*: **Given** HOD appointment effective date ended yesterday, **When** that user invokes a department-scoped approval route today, **Then** `isHodOfDepartment` returns `false` and access is denied.

### `MOD-ACA` — Academic Management (`AC-ACA`)
- **`AC-ACA-001`** *(Covers `FR-ACA-002`, `OBS-013`)*: **Given** active and archived academic sessions, **When** a user switches the Academic Session Selector from current to a prior session, **Then** timetable, attendance, and results views strictly reflect the selected session only; routine edits to archived sessions are blocked.
- **`AC-ACA-002`** *(Covers `FR-ACA-005`, `OBS-016`)*: **Given** a declared holiday in the Holiday Chart, **When** Today's Timetable or Attendance Marking queries that date, **Then** the holiday label is displayed and attendance marking prompts the configured holiday rule.
- **`AC-ACA-003`** *(Covers `FR-ACA-006`)*: **Given** an updated institution attendance threshold or edit window, **When** saved by authorized admin, **Then** change is audited and new evaluations use the updated policy without mutating historical locked result snapshots.

### `MOD-CRS` — Course and Subject Management (`AC-CRS`)
- **`AC-CRS-001`** *(Covers `FR-CRS-001`, `FR-CRS-003`)*: **Given** a subject mapped to a scheme/semester, **When** instantiated as a course offering for a session/section, **Then** duplicate offering conflicts are prevented and credit weights match the catalog snapshot.
- **`AC-CRS-002`** *(Covers `FR-CRS-004`, `FR-CRS-005`, `RLA-005`)*: **Given** Faculty A assigned to `CSE-301` and not `CSE-302`, **When** `isFacultyAssignedToOffering` evaluates `CSE-302`, **Then** it returns `false` blocking attendance and marks entry.

### `MOD-SEM` — Semester and Section Management (`AC-SEM`)
- **`AC-SEM-001`** *(Covers `FR-SEM-002`, `FR-SEM-003`)*: **Given** a section at max capacity, **When** enrolling an additional student without authorized override, **Then** the system rejects with capacity conflict; enrolling same student twice in same term's primary section is blocked.
- **`AC-SEM-002`** *(Covers `FR-SEM-004`)*: **Given** a student promoted from Sem 3 to Sem 4, **When** viewing Sem 3 attendance/results later, **Then** historical Sem 3 enrollment and section roster remain intact.

### `MOD-TT` — Timetable Management (`AC-TT`)
- **`AC-TT-001`** *(Covers `FR-TT-002`, `FR-TT-003`)*: **Given** Faculty A, Room `B-204`, or Section `CSE-3A` already booked Mon 10:00–11:00, **When** a conflicting entry is saved without combined-class flag, **Then** save is rejected with clear clash details (`409`).
- **`AC-TT-002`** *(Covers `FR-TT-004`, `FR-TT-005`)*: **Given** a published timetable updated mid-semester via versioning or dated substitute override, **When** viewing prior-week attendance or today's schedule, **Then** historical week stays linked to old slot while today shows the substitute/holiday state.
- **`AC-TT-003`** *(Covers `FR-TT-006`, `OBS-012`)*: **Given** a Student, Parent (selected ward), or Faculty logging in on a working day, **When** dashboard loads, **Then** **Today's Timetable** accurately lists only that principal's/ward's classes for today in institutional timezone (`OQ-030`).

### `MOD-ATT` — Attendance Management (`AC-ATT`)
- **`AC-ATT-001`** *(Covers `FR-ATT-001`, `FR-ATT-002`, `RLA-005`)*: **Given** Faculty A assigned to `CSE-301 Sec A`, **When** submitting attendance with valid configured statuses, **Then** session saves atomically, summary % recalculates accurately, and unassigned Faculty B is denied (`403`).
- **`AC-ATT-002`** *(Covers `FR-ATT-003`)*: **Given** attendance already submitted for `(CSE-301, Sec A, date, slot)`, **When** submitted a second time without extra-class flag, **Then** duplicate submission is blocked (`409`).
- **`AC-ATT-003`** *(Covers `FR-ATT-004`, `RLA-006`)*: **Given** a submitted session inside the edit window, **When** Faculty edits one student with reason, **Then** update succeeds and prior value + reason are preserved in audit log; **When** edit window has expired, **Then** direct edit fails (`409`).
- **`AC-ATT-004`** *(Covers `FR-ATT-005`, `RLA-007`, `WF-003`)*: **Given** an expired/locked session, **When** Faculty submits override request and `HOD` of that department approves with remarks, **Then** value updates with immutable override audit; cross-department `HOD` is denied (`403`).
- **`AC-ATT-005`** *(Covers `FR-ATT-006`, `FR-ATT-007`)*: **Given** student attendance drops below configured threshold (`OQ-002`), **When** recalculation completes, **Then** shortage flag appears on Student, verified Parent, and HOD views and triggers async `MOD-COM` alert without blocking faculty save.

### `MOD-FEE` — Fees Management (`AC-FEE`)
- **`AC-FEE-001`** *(Covers `FR-FEE-002`, `FR-FEE-003`)*: **Given** a configured fee structure for `B.Tech Sem 3`, **When** batch invoice generation is executed twice for the same session/structure, **Then** students receive **exactly one** invoice each (zero double-billing).
- **`AC-FEE-002`** *(Covers `FR-FEE-005`, `NFR-AUTHZ-004`, `OQ-011`)*: **Given** a concession exceeding the Accountant's self-approval threshold, **When** Accountant creates it, **Then** status remains `PENDING_APPROVAL` until a distinct checker (`PRINCIPAL`/`COLLEGE_ADMIN`) approves; Accountant cannot self-approve.
- **`AC-FEE-003`** *(Covers `FR-FEE-006`, `NFR-REL-002`)*: **Given** invoices, late-fees, concessions, and payments with decimal paise/cents, **When** student/parent views ledger balance, **Then** exact decimal arithmetic matches sum of append-only ledger entries with current-session vs. prior arrears clearly separated.
- **`AC-FEE-004`** *(Covers `FR-FEE-007`, `FR-FEE-008`)*: **Given** R2 `MOD-LIB`/`MOD-HST`/`MOD-TRN` posts a charge with the same `(source_module, source_ref_id)` twice, **When** processed, **Then** exactly one charge line is recorded on the student's ledger.

### `MOD-PAY` — Payment Management (`AC-PAY`)
- **`AC-PAY-001`** *(Covers `FR-PAY-001`, `FR-PAY-004`, `WF-004`)*: **Given** an Accountant records a valid offline NEFT/DD payment (and completes checker verification if policy requires), **When** posted, **Then** `MOD-FEE` ledger credits atomically and an immutable numbered receipt PDF is generated.
- **`AC-PAY-002`** *(Covers `FR-PAY-002`, `FR-PAY-003`, `NFR-SEC-005`)*: **Given** an online checkout redirect returning `?status=success` **without** a verified webhook/gateway confirmation, **When** loaded, **Then** invoice remains **unpaid / pending verification**. **Given** a webhook with an invalid signature, **Then** it is rejected and security-audited.
- **`AC-PAY-003`** *(Covers `FR-PAY-003`, `NFR-REL-001`)*: **Given** the payment gateway delivers the **same** signed success webhook 3 times concurrently, **When** processed, **Then** **one** credit entry and **one** receipt are created; duplicate callbacks return idempotent `200`.
- **`AC-PAY-004`** *(Covers `FR-PAY-005`, `FR-PAY-006`)*: **Given** a payment whose gateway callback timed out, **When** Accountant runs reconciliation/status inquiry, **Then** item appears in `PENDING_RECONCILIATION` and resolves cleanly to settled or failed without orphan credits.
- **`AC-PAY-005`** *(Covers `FR-PAY-007`, `DEC-007`)*: **Given** an approved refund/reversal on a settled receipt, **When** processed, **Then** a new reversal credit/debit ledger entry is appended, the original receipt stays intact marked `REVERSED`/`REFUNDED`, and deleting receipts is impossible.

### `MOD-EXAM` — Examination Management (`AC-EXAM`)
- **`AC-EXAM-001`** *(Covers `FR-EXAM-001`–`003`)*: **Given** an exam schedule draft with overlapping section exams, **When** saved, **Then** conflict is flagged/blocked; once published, Student and Parent see the schedule.
- **`AC-EXAM-002`** *(Covers `FR-EXAM-004`, `OQ-006`, `OQ-007`)*: **Given** `HARD_BLOCK` mode and a student below attendance threshold or with unpaid fees, **When** hall ticket issuance runs, **Then** hall ticket is held with explicit reason unless an audited override approval exists.
- **`AC-EXAM-003`** *(Covers `FR-EXAM-005`, `RLA-005`)*: **Given** component max marks = `30`, **When** assigned Faculty enters `35` or an unassigned Faculty attempts entry, **Then** submission is rejected (`422` / `403`); `ABSENT` flag stays distinct from numeric `0`.
- **`AC-EXAM-004`** *(Covers `FR-EXAM-006`, `FR-EXAM-007`, `RLA-011`)*: **Given** marks are moderated (audit captures old/new/reason) and then **locked**, **When** any role invokes standard marks-edit endpoint, **Then** edit is rejected (`409`/`403`).

### `MOD-RES` — Result Management (`AC-RES`)
- **`AC-RES-001`** *(Covers `FR-RES-001`, `FR-RES-002`)*: **Given** a valid grading scheme (`OQ-003`) and locked `MOD-EXAM` snapshot, **When** calculation runs, **Then** grades, credits earned, SGPA/CGPA, and backlog counts match hand-verified test fixtures; attempting calculation from unlocked marks fails (`409`).
- **`AC-RES-002`** *(Covers `FR-RES-003`, `FR-RES-004`, `RLA-012`)*: **Given** results in `DRAFT`, `APPROVED` (not yet `PUBLISHED`), or `WITHHELD` state, **When** a `STUDENT` or `PARENT` requests result APIs directly by URL, **Then** backend denies/hides them completely.
- **`AC-RES-003`** *(Covers `FR-RES-005`, `FR-RES-006`)*: **Given** `PRINCIPAL` (or Exam Controller) approves publication, **When** published, **Then** immutable snapshot serves Student (self) and verified Parent (ward) provisional marksheet PDF without live joins on draft tables, and triggers async `MOD-COM` alert.
- **`AC-RES-004`** *(Covers `FR-RES-007`, `OQ-031`)*: **Given** a Release 2 revaluation revision changes a subject grade, **When** approved, **Then** `v2` becomes current published version while `v1` remains permanently auditable in revision history.

### Release 2 Modules (`AC-LIB`, `AC-HST`, `AC-TRN`, `AC-PLC`, `AC-RPT`)
- **`AC-LIB-001`** *(Covers `FR-LIB-001`–`004`)*: **Given** one `AVAILABLE` copy, **When** two librarians attempt concurrent issue, **Then** only one succeeds (`409` for second) and reservation queue triggers `MOD-COM` on return.
- **`AC-LIB-002`** *(Covers `FR-LIB-005`–`006`)*: **Given** an overdue book returned, **When** fine is computed, **Then** charge posts idempotently to `MOD-FEE` and appears in student/parent unified dues.
- **`AC-HST-001`** *(Covers `FR-HST-001`–`003`)*: **Given** one available bed, **When** two admins concurrently allocate different students, **Then** exactly one succeeds (`409` for second); checkout releases bed cleanly.
- **`AC-HST-002`** *(Covers `FR-HST-004`–`006`)*: **Given** student assigned to a room/mess tier, **When** term demand triggers, **Then** charge posts idempotently to `MOD-FEE`; `HOSTEL_ADMIN` cannot read academic marks.
- **`AC-TRN-001`** *(Covers `FR-TRN-001`–`003`)*: **Given** a vehicle at full seat capacity, **When** issuing another pass without override, **Then** request is rejected (`409`).
- **`AC-TRN-002`** *(Covers `FR-TRN-004`–`006`)*: **Given** a route delay alert sent for `Route 4`, **When** dispatched, **Then** only active `Route 4` pass holders receive it; stop-wise fee posts idempotently to `MOD-FEE`.
- **`AC-PLC-001`** *(Covers `FR-PLC-001`–`004`, `RLA-010`)*: **Given** a drive requiring min CGPA & max backlogs, **When** eligibility runs, **Then** `MOD-PLC` reads only summary eligibility DTOs from `MOD-RES`/`MOD-STD` (no fee disputes or private ID proofs exposed).
- **`AC-PLC-002`** *(Covers `FR-PLC-005`)*: **Given** an ineligible student or expired deadline, **When** applying, **Then** backend rejects application and shows unmet reason (without disclosing peer roster); valid student cannot apply twice.
- **`AC-PLC-003`** *(Covers `FR-PLC-006`–`007`)*: **Given** finalized offers, **When** stats view loads, **Then** unique placed student count and offer count are reported separately and accurately.
- **`AC-RPT-001`** *(Covers `FR-RPT-001`–`004`)*: **Given** an `HOD` executing a report/export, **When** attempting to filter another department, **Then** backend denies (`403`); large exports run asynchronously and audit-log PII download.
- **`AC-RPT-002`** *(Covers `FR-RPT-005`–`006`)*: **Given** a scheduled report or analytical dashboard, **When** rendered, **Then** snapshot displays `asOfTimestamp` and never mutates source domain records.

### Communication (`AC-COM`)
- **`AC-COM-001`** *(Covers `FR-COM-001`, `FR-COM-002`, `OBS-015`)*: **Given** a `FACULTY` user composing a notice, **When** they attempt to target the entire institution, **Then** request is denied (`403`); targeting their own assigned offering succeeds and displays in enrolled students' & verified parents' feeds.
- **`AC-COM-002`** *(Covers `FR-COM-003`, `FR-COM-004`)*: **Given** an SMTP outage during invoice generation or attendance shortage, **When** domain transaction saves, **Then** business save **succeeds**, and email job sits in retry/dead-letter queue without failing user HTTP call.
- **`AC-COM-003`** *(Covers `FR-COM-005`–`007`)*: **Given** an expired or retracted notice, **When** dashboard widget loads, **Then** notice no longer appears as active while remaining in audit history.

### Future Scope Modules (`AC-HR`, `AC-PRL`, `AC-INV`, `AC-NAA`, `AC-LMS`)
- **`AC-HR-001`** *(Covers `FR-HR-001`–`005`)*: Staff leave request validates remaining balance and dept hierarchy; unauthorized peer access to service book is denied.
- **`AC-PRL-001`** *(Covers `FR-PRL-001`–`005`)*: Payroll run uses exact decimal math, enforces maker-checker lock, forbids duplicate monthly run, and restricts payslip downloads strictly to self.
- **`AC-INV-001`** *(Covers `FR-INV-001`–`005`)*: Stock outward exceeding available balance is rejected (`409`), and every movement writes immutable ledger entry.
- **`AC-NAA-001`** *(Covers `FR-NAA-001`–`005`)*: Event registration respects seat cap; official certificates require mentor approval and appear on Student/Parent views.
- **`AC-LMS-001`** *(Covers `FR-LMS-001`–`006`)*: Unenrolled users cannot access course materials (`403`); late submissions are flagged; optional `MOD-EXAM` mark import requires faculty confirmation.

---

## 3. Cross-Cutting NFR & Release-Gate Acceptance Criteria (`AC-NFR`)

| ID | Gate | Criteria (Given / When / Then) | Verified NFRs |
| :--- | :---: | :--- | :--- |
| **`AC-NFR-001`** | `G1` | **Given** automated IDOR test suite across Student, Parent (unlinked/revoked/sibling), Faculty, HOD, Accountant, Ops, **When** run against staging build, **Then** 100% of unauthorized cross-scope reads/writes fail closed. | `NFR-AUTHZ-001`–`005` |
| **`AC-NFR-002`** | `G1` | **Given** TLS, security headers, dependency CVE scan, upload traversal/MIME tests, and secret-scanning CI checks, **When** executed on release candidate, **Then** zero open Critical/High findings remain. | `NFR-SEC-001`–`006` |
| **`AC-NFR-003`** | `G1` | **Given** automated architecture boundary tests in Phase 1+, **When** CI runs, **Then** zero forbidden cross-module repository imports or circular dependencies exist. | `NFR-MAINT-001`–`003` |
| **`AC-NFR-004`** | `G1` | **Given** fresh Linux VM and off-host encrypted PostgreSQL + document backup, **When** disaster recovery drill runs, **Then** full app + DB + docs restore succeeds within approved `RPO`/`RTO` (`OQ-019`) with verified ledger/receipt integrity. | `NFR-BKP-001`–`004`, `NFR-DR-001`–`004` |
| **`AC-NFR-005`** | `G1` | **Given** confirmed MVP workload profile (`OQ-021`–`023`), **When** repeatable load test runs (login, dashboard, attendance burst, fee payment, result read spike), **Then** measured p95/p99 latency and error rate meet approved targets with zero duplicate writes or leaked DB locks. | `NFR-PERF-001`–`006`, `NFR-SCAL-001`–`004` |
| **`AC-NFR-006`** | `G1` | **Given** simulated payment webhook timeout, SMTP outage, and concurrent double-click submissions, **When** exercised, **Then** core portal stays up, pending/retry queues capture exceptions, and zero duplicate ledger credits occur. | `NFR-AVAIL-004`, `NFR-REL-001`–`005` |
| **`AC-NFR-007`** | `G1` | **Given** core Student, Parent, and Faculty screens on mobile/tablet/desktop viewports using keyboard-only & screen-reader checks, **When** audited, **Then** WCAG 2.1 AA core checks pass with zero horizontal page overflow or color-only status cues. | `NFR-A11Y-001`–`004`, `NFR-RESP-001`–`004` |
| **`AC-NFR-008`** | `G1` | **Given** injected synthetic error/403 spike/backup failure, **When** triggered in staging, **Then** structured JSON logs redact secrets/PII, carry correlation ID matching HTTP error, metrics update, and configured alerts fire. | `NFR-OBS-001`–`005`, `NFR-PRIV-001`–`005` |
