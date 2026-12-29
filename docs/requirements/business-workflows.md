# Business Workflows — College ERP Management System

## 1. Purpose

This document defines end-to-end **operational business workflows (`WF-001` through `WF-012`)** including mandatory **Mermaid diagrams** for the Student Lifecycle, Attendance, Fee Payment, and Examination/Result workflows, plus operational flows for Admission, Parent Desk, Placement, Library, Hostel, Transport, Communication, and Role Offboarding.

---

## 2. Workflow Index

| Workflow ID | Name | Tier | Primary Modules |
| :--- | :--- | :--- | :--- |
| `WF-001` | Student Lifecycle End-to-End *(Diagram)* | MVP | `ADM`, `STD`, `PAR`, `SEM`, `ATT`, `FEE`, `PAY`, `EXAM`, `RES` |
| `WF-002` | Admission Application to Student Conversion | MVP | `ADM`, `STD`, `IAM`, `FEE` |
| `WF-003` | Lecture Attendance Marking & Override *(Diagram)* | MVP | `TT`, `ATT`, `SEM`, `COM` |
| `WF-004` | Fee Invoicing, Payment, Receipt & Refund *(Diagram)* | MVP | `FEE`, `PAY`, `COM` |
| `WF-005` | Examination, Marks Lock & Result Publication *(Diagram)* | MVP | `EXAM`, `RES`, `ATT`, `FEE`, `COM` |
| `WF-006` | Parent–Student Linking, Verification & Revocation | MVP | `PAR`, `STD`, `IAM` |
| `WF-007` | Placement Drive & Application Workflow | Release 2 | `PLC`, `STD`, `RES`, `COM` |
| `WF-008` | Library Issue, Return & Overdue Fine Feed | Release 2 | `LIB`, `STD`/`FAC`, `FEE`, `COM` |
| `WF-009` | Hostel Allocation, Transfer & Checkout | Release 2 | `HST`, `STD`, `FEE`, `COM` |
| `WF-010` | Transport Route Allocation & Pass Renewal | Release 2 | `TRN`, `STD`/`FAC`, `FEE`, `COM` |
| `WF-011` | Targeted Notice & Holiday Announcement | MVP / R2 | `COM`, `ACA`, `IAM` |
| `WF-012` | User Provisioning, Role Change & Offboarding | MVP | `IAM`, `FAC`, `STD`, `PAR` |

---

## 3. Core Workflows with Diagrams

### `WF-001` — Student Lifecycle Workflow

```mermaid
stateDiagram-v2
    [*] --> Applicant : Inquiry / Application Captured (MOD-ADM)
    Applicant --> Verified : Documents & Eligibility Checked
    Applicant --> Rejected : Does Not Meet Criteria
    Rejected --> [*]
    Verified --> Offered : Merit / Admission Approved
    Offered --> Enrolled : Offer Accepted & Converted (MOD-STD + MOD-IAM)
    Enrolled --> ActiveTerm : Assigned Batch, Semester, Section & Offerings (MOD-SEM)
    ActiveTerm --> ActiveTerm : Attend Classes, Pay Fees, Take Exams, Promoted
    ActiveTerm --> OnLeave : Approved Academic Leave
    OnLeave --> ActiveTerm : Return Approved
    ActiveTerm --> Detained : Below Promotion/Attendance Policy
    Detained --> ActiveTerm : Re-admitted / Cleared Backlog
    ActiveTerm --> Suspended : Disciplinary / Policy Action
    Suspended --> ActiveTerm : Reinstated
    ActiveTerm --> Withdrawn : Voluntary Exit + Clearance Check
    ActiveTerm --> Graduated : All Program Credits & Clearances Completed
    Withdrawn --> [*]
    Graduated --> [*]
```

**Key Business Rules**:
- Conversion from `Offered` → `Enrolled` is idempotent (one applicant cannot spawn duplicate active student records).
- Status transitions (`OnLeave`, `Detained`, `Suspended`, `Withdrawn`, `Graduated`) require authorized role, effective date, reason code, and immutable audit entry.
- Historical academic, attendance, fee, and result records are **never hard-deleted** upon exit/graduation (retention policy per `OQ-016`).

---

### `WF-002` — Admission Application to Student Conversion (`MOD-ADM` → `MOD-STD`)

1. **Cycle Open**: `COLLEGE_ADMIN` opens an admission cycle (program, session, intake quota, dates, required document checklist — `OQ-008`).
2. **Capture**: Applicant details and document metadata captured (staff-assisted in MVP; public portal optional in R2).
3. **Verification**: Admissions staff verify eligibility and uploaded documents (`SUBMITTED` → `UNDER_REVIEW` → `VERIFIED` or `NEEDS_CORRECTION`).
4. **Decision**: Authorized reviewer approves (`OFFERED`) or rejects (`REJECTED`) with remarks, checking intake quota.
5. **Conversion**: On offer acceptance (and admission fee confirmation if required by policy), system creates:
   - Unique `MOD-STD` student record + enrollment/roll ID.
   - `MOD-IAM` student account (forced password setup on first login).
   - Optional initial `MOD-PAR` guardian profile in `PENDING_VERIFICATION` state.
   - Optional first-term `MOD-FEE` invoice.
   - Audit record linking `admission_application_id` ↔ `student_id`.
6. **Exception**: If legacy students are migrated at go-live (`OQ-027`), use audited `LEGACY_IMPORT` onboarding path instead of fake applications.

---

### `WF-003` — Attendance Marking & Override Workflow

```mermaid
sequenceDiagram
    actor Faculty
    actor HOD
    participant TT as Timetable (MOD-TT)
    participant ATT as Attendance (MOD-ATT)
    participant COM as Notifications (MOD-COM)
    actor StudentParent as Student / Parent

    Faculty->>TT: View Today's Timetable / Assigned Classes
    TT-->>Faculty: Offering, Section, Slot, Holiday Status
    Faculty->>ATT: Open Attendance Session (offeringId, date, slot)
    ATT->>ATT: Verify Faculty Assignment (RLA-005) & Holiday Rule
    ATT-->>Faculty: Enrolled Section Roster (from MOD-SEM)
    Faculty->>ATT: Submit Marks (Present/Absent/Late/On-Duty) + Topic
    ATT->>ATT: Validate Unique Session, Save Atomically, Update Aggregates
    ATT-->>Faculty: Saved Confirmation + Summary Counts

    alt Within Configurable Edit Window
        Faculty->>ATT: Edit Attendance Record (with reason)
        ATT->>ATT: Validate RLA-006 + Write Audit Trail
        ATT-->>Faculty: Updated Confirmation
    else After Edit Window / Locked
        Faculty->>ATT: Request Override (target student, new status, reason)
        ATT->>HOD: Queue Override Request
        HOD->>ATT: Approve or Reject (RLA-007 Dept Scope + Reason)
        ATT->>ATT: Apply Revision & Record Immutable Audit Log
    end

    ATT--)COM: Threshold Check -> Shortage Alert Event (async/batched)
    COM--)StudentParent: In-App / Email Alert (per policy)
    StudentParent->>ATT: View Updated Subject & Overall Attendance % (RLA-002/003)
```

**Key Rules**:
- Duplicate submission for the same `(offering, section, date, time_slot)` is blocked (unless explicitly marked extra/combined lecture).
- All status codes (`PRESENT`, `ABSENT`, `LATE`, `EXCUSED`/`ON_DUTY`, `MEDICAL`), denominator inclusion rules, edit window duration, and shortage % are configurable (`OQ-002`).

---

### `WF-004` — Fee Invoicing, Payment, Receipt & Refund Workflow

```mermaid
sequenceDiagram
    actor Accountant
    actor Payer as Student (or Parent per OQ-009)
    participant FEE as Fees & Ledger (MOD-FEE)
    participant PAY as Payments (MOD-PAY)
    participant PGW as External Payment Gateway
    participant COM as Notifications (MOD-COM)

    Accountant->>FEE: Configure Fee Structure & Generate Batch Invoices
    FEE->>FEE: Check Idempotency (no double-billing per student/session/head)
    FEE--)COM: Invoice Published Event
    COM--)Payer: Due Notice / Fee Status Visible

    alt Online Gateway Payment
        Payer->>PAY: Initiate Payment (invoiceId, amount, idempotencyKey)
        PAY->>FEE: Validate Current Outstanding Balance (no DB lock during HTTP)
        PAY->>PGW: Create Signed Payment Order
        PGW-->>Payer: Checkout Session URL / UI
        Payer->>PGW: Complete Payment
        PGW->>PAY: Signed Webhook Callback (authoritative)
        PAY->>PAY: Verify Signature + Timestamp + Replay/Idempotency Check
        PAY->>FEE: Post Credit Command (single ACID tx, immutable ledger entry)
        PAY->>PAY: Generate Immutable Numbered Receipt (per OQ-012)
        PAY--)COM: Receipt Confirmation Event
        PAY-->>Payer: Verified Status + Receipt PDF
    else Offline / Manual Payment (Cash / DD / NEFT / UPI Ref)
        Accountant->>PAY: Record Offline Payment + External Ref + Attachment
        PAY->>PAY: Optional Maker-Checker Verification (OQ-011)
        PAY->>FEE: Post Credit Command (ACID ledger entry)
        PAY->>PAY: Generate Immutable Numbered Receipt
        PAY--)COM: Receipt Confirmation Event
    end

    Note over Accountant,PAY: Refund / Reversal Path: Accountant initiates -> Checker approves (OQ-011) -> Reversal Ledger Entry (never deletes original receipt!)
```

**Key Safeguards**:
- Browser redirect "success" pages **NEVER** mark an invoice `PAID`; only verified gateway webhooks or server-side status reconciliation calls do.
- Gateway timeouts leave the attempt in `PENDING_RECONCILIATION` for automated/manual status inquiry.
- Receipt numbers follow confirmed sequential/gapless legal policy (`OQ-012`).
- Partial/installment payments follow confirmed policy (`OQ-010`).

---

### `WF-005` — Examination, Marks Lock & Result Publication Workflow

```mermaid
flowchart TD
    S1["1. Admin / Exam Cell Creates Exam Session & Assessment Components (MOD-EXAM)"] --> S2["2. Publish Exam Schedule & Check Eligibility (Attendance + Fee Flags - OQ-006/007)"]
    S2 --> S3{"Eligible or Approved Override?"}
    S3 -->|"No (Hard Block Mode)"| BLK["Hold Hall Ticket + Show Reason + Override Request Path"]
    S3 -->|"Yes"| S4["3. Issue Hall Ticket / Admit Card"]
    S4 --> S5["4. Exam Conducted -> Faculty Enters Authorized Marks / Absent / Malpractice Flags"]
    S5 --> S6["5. Validation & Review by HOD / Exam Cell (Moderation w/ Audit Reason)"]
    S6 --> S7["6. Freeze / Lock Marks (Immutable Snapshot Sent to MOD-RES)"]
    S7 --> S8["7. MOD-RES Computes SGPA / CGPA / Pass-Fail / Backlogs (Configurable Scheme - OQ-003)"]
    S8 --> S9["8. Draft Result Verification & Withheld Flags"]
    S9 --> S10{"Principal / Exam Controller Approves?"}
    S10 -->|"No (Return with Remarks)"| S6
    S10 -->|"Yes"| S11["9. Publish Immutable Result Snapshot (Read-Optimized / Cache-Ready)"]
    S11 --> S12["10. Async Notification via MOD-COM -> Students & Parents View Published Results"]
    S11 --> S13["Optional Post-Publish Revaluation: Creates Versioned Revision (v2), Preserves v1 History (OQ-031)"]
```

**Key Safeguards**:
- Until `Status == PUBLISHED`, `STUDENT` and `PARENT` APIs strictly return denied/empty (`RLA-012`).
- Marks entry and result publication respect Separation of Duties (`OQ-004`).
- Result day read spikes hit pre-computed immutable snapshots (never heavy joins on live transactional tables).

---

## 4. Additional Operational Workflows

### `WF-006` — Parent–Student Linking, Verification & Revocation (`MOD-PAR`)
1. Guardian record created (during admission conversion or admin entry).
2. Relationship entry created in `PENDING_VERIFICATION` state with relationship type (`FATHER`/`MOTHER`/`GUARDIAN`), primary/emergency/billing flags.
3. `COLLEGE_ADMIN` verifies identity & proof (`OQ-009`) and activates `VERIFIED_ACTIVE` (or rejects with reason).
4. Guardian receives account onboarding invite (`MOD-IAM`) to set credentials.
5. **Revocation**: Admin (or compliance action, e.g., adult student consent withdrawal per `OQ-016`) changes status to `REVOKED` with audit reason → access terminates **immediately** (`RLA-003`).

### `WF-007` — Placement Drive & Application Workflow (`MOD-PLC` — Release 2)
1. `PLACEMENT_OFFICER` creates company profile and drive definition (roles, deadlines, rounds).
2. Configures eligibility criteria (departments, batch, min CGPA, max backlogs, active offer cap per `OQ-017`).
3. System evaluates eligibility against `MOD-STD` and `MOD-RES` summary DTOs (read-only snapshot).
4. Drive published → `MOD-COM` notifies eligible students.
5. Eligible student submits application (unique per student+drive, before deadline); ineligible student sees transparent unmet-criteria list.
6. Officer advances candidates through `APPLIED` → `SHORTLISTED` → `INTERVIEW` → `SELECTED`/`OFFERED`/`REJECTED`, recording final offer acceptance status and updating placement analytics.

### `WF-008` — Library Issue, Return & Overdue Fine Feed (`MOD-LIB` — Release 2)
1. Catalog title + accession copy verified as `AVAILABLE`.
2. Borrower (`STUDENT`/`FACULTY`) validated for active status, max-book limit, and unpaid-loss block (`OQ-017`).
3. Issue transaction recorded; copy moves `AVAILABLE` → `ISSUED`; due date computed.
4. Optional renewal allowed if no reservation queue exists and renewal limit not exceeded.
5. Return recorded; copy moves to `AVAILABLE` (or `DAMAGED`/`LOST`).
6. If overdue or lost, fine calculated per policy and posted idempotently to `MOD-FEE` ledger (`source_module=MOD-LIB`).

### `WF-009` — Hostel Allocation, Transfer & Checkout (`MOD-HST` — Release 2)
1. Student applies for hostel or `HOSTEL_ADMIN` initiates allocation.
2. System checks room/bed availability atomically (prevents double-booking under concurrent edits) and gender/block policy rules (`OQ-017`).
3. Bed moves `AVAILABLE` → `OCCUPIED`; term room/mess charge posted idempotently to `MOD-FEE`.
4. **Transfer**: Moves student from Bed A → Bed B atomically with audit reason and optional fee adjustment entry.
5. **Checkout**: Admin logs inspection status, settles damage/prorated fee adjustment via `MOD-FEE`, releases bed `OCCUPIED` → `AVAILABLE` (or `MAINTENANCE`).

### `WF-010` — Transport Route Allocation & Pass Renewal (`MOD-TRN` — Release 2)
1. Admin maintains active routes, stops, stop-wise fee slabs, assigned vehicles, capacity, and compliance dates.
2. Commuter assigned to route + stop after verifying seat capacity (`allocated < capacity`).
3. Term transport pass issued; for students, fee charge posted idempotently to `MOD-FEE`.
4. Cancellation/route change releases seat, updates pass validity, and emits prorated adjustment request to `MOD-FEE` if policy allows (`OQ-017`).

### `WF-011` — Targeted Notice & Holiday Announcement (`MOD-COM` — MVP / R2)
1. Authorized author (`COLLEGE_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY`, Ops) drafts notice with title, body, category (`NEWS`, `NOTICE`, `CIRCULAR`, `HOLIDAY`), attachments, target audience scope, publish/expiry timestamps.
2. Optional approval step for institution-wide notices (configured by policy).
3. On publish, notice appears immediately in targeted in-app feeds (and holiday chart syncs with `MOD-ACA` when category is `HOLIDAY`).
4. Outbound email (MVP) / SMS/WhatsApp/push (R2) executes asynchronously via background job queue—never blocking the author's HTTP save.
5. Expired or retracted notices remain in audit archive; retraction updates status cleanly.

### `WF-012` — User Provisioning, Role Change & Offboarding (`MOD-IAM`)
1. Account created by `COLLEGE_ADMIN` / `SUPER_ADMIN` with minimum required role(s) and institutional/department scope.
2. User receives secure one-time activation/password-setup link (never plain-text password via notice/chat).
3. Role elevation/change emits audit entry and invalidates cached authorization context immediately.
4. **Offboarding** (staff resignation, student withdrawal/graduation, revoked parent): Account status becomes `DISABLED` → active sessions/refresh tokens revoked immediately; historical authorship in attendance/audit/receipts remains intact and linked to immutable user ID.
