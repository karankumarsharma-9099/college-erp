# User Roles and Permissions — College ERP Management System

## 1. Purpose

This document defines the **authorization model**, **User-Role Interaction Diagram**, **12-role RBAC permission matrix across all 26 modules**, and **mandatory resource-level authorization rules** (including strict **Parent–Child isolation**, **Faculty–Offering scoping**, **HOD–Department scoping**, and **Separation of Duties**).

---

## 2. Authorization Architecture Principles

1. **Deny by Default (Fail Closed)**: Any endpoint, module action, or resource without an explicit allow rule is rejected with HTTP `403 Forbidden` (or `404 Not Found` to avoid disclosing existence of unauthorized records such as another student's profile).
2. **Backend Enforcement Only**: Frontend navigation hiding is purely UX convenience; the Spring Security backend validates every request independently.
3. **Two-Layer Evaluation**:
   - **Layer 1 — RBAC (Coarse Permission)**: Does the authenticated principal hold the required permission key (e.g., `ATTENDANCE:MARK`, `FEE_INVOICE:READ`) for the active role?
   - **Layer 2 — Resource-Level Authorization (Fine Scope / ABAC)**: Does the specific target resource belong to the principal's allowed **institution**, **department**, **assigned course offering/section**, **self student ID**, or **verified linked ward ID**?
4. **Multi-Role Support**: A user may hold multiple roles (e.g., `FACULTY` + `HOD`, or `FACULTY` + `PARENT`). Permissions are evaluated strictly against the role/scope authorizing that request; **role privileges never silently cross-pollinate** (e.g., a parent who is also faculty can still only view their child's fees via verified parent scope, not access accountant ledgers).
5. **Audit-Tracked Sensitive Access**: Privileged overrides, role assignments, parent-child link changes, marks edits, refunds, and break-glass views emit immutable audit logs.

### Authorization Evaluation Flow

```mermaid
flowchart TD
    REQ["Incoming Authenticated Request"] --> INST{"Valid Active Institution Context?"}
    INST -->|"No"| DENY1["Reject 401/403 + Security Audit"]
    INST -->|"Yes"| RBAC{"Layer 1: Role Holds Permission?"}
    RBAC -->|"No"| DENY2["Reject 403 + Audit Sensitive Attempt"]
    RBAC -->|"Yes"| SCOPE{"Layer 2: Resource Scope Match? (Self / Ward / Dept / Offering / Inst)"}
    SCOPE -->|"No"| DENY3["Reject 403 or 404 (Anti-Enumeration) + Audit"]
    SCOPE -->|"Yes"| STATE{"State/Policy Rule OK? (Edit Window / Unlocked / Active Link)"}
    STATE -->|"No"| DENY4["Reject 409/422 Policy Violation"]
    STATE -->|"Yes"| ALLOW["Allow Action + Record Audit if Sensitive"]
```

---

## 3. User-Role Interaction Diagram

```mermaid
flowchart LR
    subgraph GovLayer["Governance & Institution"]
        SA["Super Admin"]
        CA["College Administrator"]
        PR["Principal"]
    end

    subgraph AcadLayer["Academic Delivery"]
        HOD["HOD (Dept-Scoped)"]
        FAC["Faculty (Offering-Scoped)"]
    end

    subgraph LearnerLayer["Students & Families"]
        STU["Student (Self-Scoped)"]
        PAR["Parent (Linked-Child Scoped)"]
    end

    subgraph OpsLayer["Finance & Campus Operations"]
        ACC["Accountant"]
        LIB["Librarian (R2)"]
        PLC["Placement Officer (R2)"]
        HST["Hostel Admin (R2)"]
        TRN["Transport Admin (R2)"]
    end

    SA -->|"Provisions institution & admin policies"| CA
    CA -->|"Onboards users, verified ward links, academic setup"| HOD
    CA -->|"Verifies & links guardian"| PAR
    CA -->|"Provisions & activates"| STU
    CA -->|"Assigns operational roles"| OpsLayer
    PR -->|"Executive oversight & approvals"| HOD
    PR -->|"Approves published results & major waivers"| ACC
    HOD -->|"Assigns offerings, monitors attendance & marks"| FAC
    FAC -->|"Marks attendance, internal marks, class notices"| STU
    STU -->|"Linked (verified relationship)"| PAR
    ACC -->|"Invoices, receipts, concessions, refunds"| STU
    ACC -->|"Authorized ward fee view / pay (OQ-009)"| PAR
    LIB -->|"Circulation & fine feed"| STU
    PLC -->|"Drives, eligibility, offers"| STU
    HST -->|"Bed allocation & hostel fee feed"| STU
    TRN -->|"Route pass & transport fee feed"| STU
```

---

## 4. Legend for Permission Matrix

| Symbol | Meaning |
| :--- | :--- |
| **`F`** | Full operational management within scope (Create/Read/Update/Configure/Approve as allowed; **no hard-delete of audited records**) |
| **`W`** | Create / Update within assigned scope (no global policy config or final lock/delete) |
| **`A`** | Approve / Review / Lock / Publish action within scope |
| **`R`** | Read-only within scope (minimum necessary fields) |
| **`S`** | **Self-scoped** (own profile, own assignments, own records; limited self-service submission such as apply/pay) |
| **`C`** | **Linked-Child (Ward) scoped** — strictly verified active parent-student link (`MOD-PAR`), read-only by default *(payment marked `C*` pending `OQ-009`)* |
| **`D`** | **Department-scoped** (only assigned department(s)) |
| **`O`** | **Assigned Offering/Section-scoped** (only course offerings/sections allocated to that faculty) |
| **`X`** | Limited cross-module feed or summary lookup only (e.g., minimal borrower ID, fee-charge post, eligibility flag) |
| **`—`** | **No access** (strictly denied) |

---

## 5. Comprehensive RBAC Matrix (12 Roles × 26 Modules)

| Module (Tier) | `SUPER_ADMIN` | `COLLEGE_ADMIN` | `PRINCIPAL` | `HOD` | `FACULTY` | `STUDENT` | `PARENT` | `ACCOUNTANT` | `LIBRARIAN` | `PLACEMENT_OFFICER` | `HOSTEL_ADMIN` | `TRANSPORT_ADMIN` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`MOD-IAM`** Identity & Access (MVP) | **F** | W *(inst)* | R *(audit)* | — | S *(pw)* | S *(pw)* | S *(pw)* | S *(pw)* | S *(pw)* | S *(pw)* | S *(pw)* | S *(pw)* |
| **`MOD-ADM`** Admissions (MVP) | R | **F** | R / A | R *(D)* | — | — | — | R *(fee chk)* | — | — | — | — |
| **`MOD-STD`** Students (MVP) | R *(audit)* | **F** | R | R *(D)* | R *(O)* | **S** | **C** | X *(billing)* | X *(id/stat)* | X *(elig.)* | X *(res.)* | X *(comm.)* |
| **`MOD-PAR`** Parents (MVP) | R *(audit)* | **F** | R | R *(D)* | — | S *(view own)* | **S / C** | X *(contact)* | — | — | X *(emerg.)* | — |
| **`MOD-FAC`** Faculty (MVP) | R | **F** | R | R *(D)* | S *(own)* | R *(basic)* | R *(basic)* | — | X *(id/stat)* | — | — | X *(comm.)* |
| **`MOD-DEPT`** Departments (MVP) | **F** | **F** | R | R *(D)* | R | R | R | R | R | R | R | R |
| **`MOD-ACA`** Academic / Holidays (MVP) | **F** | **F** | R / A | R | R | R | R | R | R | R | R | R |
| **`MOD-CRS`** Courses & Offerings (MVP) | R | **F** | R | W *(D)* | R *(O)* | R *(S)* | R *(C)* | — | — | R *(catalog)* | — | — |
| **`MOD-SEM`** Semesters & Sections (MVP) | R | **F** | R | W *(D)* / A | R *(O)* | R *(S)* | R *(C)* | R *(enrol.)* | — | R *(batch)* | — | — |
| **`MOD-TT`** Timetable (MVP) | R | **F** | R | W *(D)* / A | R *(O)* | R *(S)* | R *(C)* | — | — | — | — | — |
| **`MOD-ATT`** Attendance (MVP) | R *(audit)* | W / A *(ovr)* | R / A | R / A *(D)* | W *(O)* | **S** *(R)* | **C** *(R)* | — | — | X *(pct?)* | — | — |
| **`MOD-FEE`** Fees & Ledger (MVP) | R *(audit)* | R / A *(pol)* | R / A *(waiv)* | — | — | **S** *(R)* | **C** *(R)* | **F** | X *(fine feed)* | — | X *(fee feed)* | X *(fee feed)* |
| **`MOD-PAY`** Payments & Receipts (MVP) | R *(audit)* | R | R | — | — | **S** *(pay/R)* | **C\*** *(OQ-009)* | **F** *(rec/ref)* | — | — | — | — |
| **`MOD-EXAM`** Examinations (MVP) | R *(audit)* | **F\*** *(OQ-004)* | R / A | R / A *(D)* | W *(O marks)* | **S** *(sched/HT)* | **C** *(sched)* | — | — | — | — | — |
| **`MOD-RES`** Results (MVP) | R *(audit)* | W *(OQ-004)* | R / **A** *(pub)* | R *(D)* | R *(O)* | **S** *(pub)* | **C** *(pub)* | — | — | X *(CGPA/BL)* | — | — |
| **`MOD-COM`** Notices & Alerts (MVP/R2) | **F** | **F** | W / A | W *(D)* | W *(O)* | R *(S)* | R *(C)* | W *(fee)* | W *(lib)* | W *(plc)* | W *(hst)* | W *(trn)* |
| **`MOD-LIB`** Library (R2) | R | R | R | R | S *(borrow)* | **S** *(borrow)* | **C** *(R)* | — | **F** | — | — | — |
| **`MOD-HST`** Hostel (R2) | R | R / A | R | — | — | **S** *(R/req)* | **C** *(R)* | R *(fee)* | — | — | **F** | — |
| **`MOD-TRN`** Transportation (R2) | R | R / A | R | — | S *(pass)* | **S** *(R/req)* | **C** *(R)* | R *(fee)* | — | — | — | **F** |
| **`MOD-PLC`** Placement (R2) | R | R | R | R *(D stats)* | — | **S** *(apply)* | **C** *(R)* | — | — | **F** | — | — |
| **`MOD-RPT`** Reports & Analytics (R2) | **F** *(sys)* | **F** *(inst)* | **R** *(exec)* | R *(D)* | R *(O)* | — | — | R *(fin)* | R *(lib)* | R *(plc)* | R *(hst)* | R *(trn)* |
| **`MOD-HR`** HR (Future) | R | **F** | R / A | R *(D leave)* | S *(own)* | — | — | R *(summary)* | — | — | — | — |
| **`MOD-PRL`** Payroll (Future) | R *(audit)* | R *(policy)* | R / A | — | S *(payslip)* | — | — | **F** *(or HR/Fin)* | — | — | — | — |
| **`MOD-INV`** Inventory (Future) | R | **F** | R / A | W *(D req)* | R / req | — | — | R *(PO)* | — | — | R *(assets)* | R *(fleet)* |
| **`MOD-NAA`** Non-Acad / Enrichment (Future) | R | **F** | R | R *(D)* | W *(mentor)* | **S** | **C** *(R)* | — | — | — | — | — |
| **`MOD-LMS`** LMS (Future) | R | **F** *(admin)* | R | R *(D)* | W *(O)* | **S** | **C** *(R sum)* | — | — | — | — | — |

*\*`MOD-EXAM` / `MOD-RES` authority for `COLLEGE_ADMIN` vs. a dedicated 13th **Examination Controller** role is pending `OQ-004`.*  
*\*`PARENT` fee payment initiation (`C*`) is pending `OQ-009`.*  
*\*`PLACEMENT_OFFICER` access to attendance percentage (`X pct?`) is configurable pending institutional policy.*  
*\*`SUPER_ADMIN` has `R (audit)` on sensitive domains solely for platform troubleshooting/compliance via **explicitly audited** administrative views—never routine operational editing of grades or receipts.*

---

## 6. Resource-Level Authorization Rules (Mandatory)

These rules prevent IDOR (Insecure Direct Object Reference) and horizontal/vertical privilege escalation:

| Rule ID | Role(s) | Mandatory Resource Predicate | Example Denied Case |
| :--- | :--- | :--- | :--- |
| `RLA-001` | **All Roles (except `SUPER_ADMIN` platform routes)** | `resource.institution_id == activePrincipal.institution_id` | Admin of College A requests Student record of College B (future multi-tenant). |
| `RLA-002` | **`STUDENT`** | `resource.student_id == activePrincipal.linkedStudentId` | Student `STU-101` changes URL to `/students/STU-102/attendance` → denied (`403`/`404`) + audited. |
| `RLA-003` | **`PARENT`** | `EXISTS active, verified link (activePrincipal.userId, resource.student_id) WHERE link.status == VERIFIED AND (adultConsentSatisfied)` | Parent of `STU-101` requests fee invoice or attendance of `STU-204`, or of a **revoked/pending** ward link → denied immediately. |
| `RLA-004` | **`PARENT`** *(Multi-Child Switcher)* | Selected `wardId` header/parameter MUST be re-verified server-side on **every** API call; never trusted from client state alone. | Parent switches browser state to unauthorized ID → rejected. |
| `RLA-005` | **`FACULTY`** | `resource.offering_id IN activePrincipal.assignedOfferingIds` (for active/permitted session) | Faculty teaching CS-301 attempts to mark attendance or enter marks for CS-302 taught by another faculty → denied. |
| `RLA-006` | **`FACULTY`** *(Edit Window)* | For attendance/marks mutation: record is **not locked** AND current timestamp is within institution-configured edit window. | Faculty attempts to alter yesterday's locked attendance without HOD override → `409 Conflict`. |
| `RLA-007` | **`HOD`** | `resource.department_id IN activePrincipal.hodDepartmentIds` (with active effective date) | HOD of CSE views ECE faculty attendance or internal marks → denied. |
| `RLA-008` | **`ACCOUNTANT`** | Financial scope only; concession/refund approval requires separate checker role when above threshold (`OQ-011`). | Accountant edits student's SGPA or tries to approve own high-value refund → denied. |
| `RLA-009` | **`LIBRARIAN` / `HOSTEL_ADMIN` / `TRANSPORT_ADMIN`** | Module-owned records + minimum borrower/resident/commuter DTO fields only; fee feed accepts **append charge** only (cannot alter tuition or receipts). | Hostel Admin tries to inspect student's exam marks or waive library fine → denied. |
| `RLA-010` | **`PLACEMENT_OFFICER`** | Reads only eligibility-summary fields (`department`, `semester`, `CGPA`, `activeBacklogCount`, `placementConsent`)—never raw fee disputes, medical docs, or full parent PII. | Placement Officer attempts to download student fee receipts or ID proofs → denied. |
| `RLA-011` | **`EXAM` / `RES` State Lock** | Locked marks and published results cannot be mutated by any role via standard update endpoints; changes require audited **revision/revaluation workflow**. | Admin attempts direct edit of published marksheet → denied. |
| `RLA-012` | **Result Publication Visibility** | `STUDENT` and `PARENT` may view results **only** when `status == PUBLISHED` and `withheld == false`. Draft/moderated results are invisible to them. | Student guesses result URL before official release hour → denied (`403`/`404`). |

---

## 7. Parent–Child Authorization Deep Dive

Because parent access is a high-sensitivity privacy surface (`RISK-002`, `OQ-009`, `OQ-016`):

1. **Relationship States**: `PENDING_VERIFICATION` → `VERIFIED_ACTIVE` → `SUSPENDED` / `REVOKED`. **Only `VERIFIED_ACTIVE` grants ward access.**
2. **Verification Prerequisite**: Link activation requires authorized verification by `COLLEGE_ADMIN` (or configured institutional OTP/document check — `OQ-009`). Parents cannot self-link to arbitrary roll numbers!
3. **Revocation Immediacy**: Once a link is revoked (e.g., custody update, error correction, withdrawal, or legal-adult consent opt-out per `OQ-016`), server-side checks MUST deny subsequent calls immediately—never waiting for long cache TTLs.
4. **Data Minimization**: Parent Desk exposes ward academic progress, timetable, attendance, notices, holiday chart, fee dues/receipts, published results, and R2 campus allocations—**not** internal disciplinary drafts, staff-only remarks, or counseling notes unless institutional policy explicitly allows.
5. **Payment Option**: If `OQ-009` enables Parent online payment, payment receipts explicitly record *paid by* (Parent principal) *on behalf of* (Student ID), without exposing saved payment credentials.
6. **Multi-Child Support**: A parent with 2+ enrolled children sees an explicit **ward selector**; API calls accept `studentId` and verify `RLA-003` every time.

---

## 8. Separation of Duties (SoD) Matrix

| Sensitive Workflow | Maker (Initiates / Enters) | Checker / Approver (Cannot Be Same User When Policy Requires) |
| :--- | :--- | :--- |
| Fee Concession / Waiver (above threshold — `OQ-011`) | `ACCOUNTANT` | `PRINCIPAL` or `COLLEGE_ADMIN` |
| Fee Refund / Receipt Reversal | `ACCOUNTANT` | `PRINCIPAL` or `COLLEGE_ADMIN` |
| Offline Cash/DD Payment Entry (optional maker-checker) | `ACCOUNTANT` (clerk) | Senior `ACCOUNTANT` / `COLLEGE_ADMIN` |
| Post-Lock Attendance Override | `FACULTY` (requests) | `HOD` or `COLLEGE_ADMIN` |
| Marks Moderation & Lock | `FACULTY` (enters) | `HOD` / Exam Cell (`OQ-004`) |
| Final Result Publication | Exam Cell / `COLLEGE_ADMIN` | `PRINCIPAL` (or designated Exam Controller) |
| Privileged Role Grant (`SUPER_ADMIN` / `ACCOUNTANT` / `COLLEGE_ADMIN`) | `SUPER_ADMIN` / authorized Admin | Audited notification to oversight stakeholder; never self-grant |
| Parent–Student Link Activation | Request / Intake (`COLLEGE_ADMIN` staff) | Verification evidence recorded; self-linking prohibited |
