# Module Dependency Matrix — College ERP Management System

## 1. Purpose

This document maps **upstream and downstream dependencies** across all 26 ERP modules, visualizes the core dependency graph, identifies **potential circular dependencies**, and defines architectural resolution patterns to keep the modular monolith acyclic and maintainable.

---

## 2. Module Dependency Diagram (MVP Core + Key Release 2/Future Bridges)

Solid arrows represent **synchronous/direct contractual dependency** (`A --> B` means *A depends on B*). Dashed arrows represent **decoupled event / optional feed integration**.

```mermaid
flowchart TD
    IAM["MOD-IAM (Identity & AuthZ)"]
    DEPT["MOD-DEPT (Departments)"]
    ACA["MOD-ACA (Academics & Sessions)"]
    CRS["MOD-CRS (Courses & Offerings)"]
    SEM["MOD-SEM (Semesters & Sections)"]
    FAC["MOD-FAC (Faculty)"]
    ADM["MOD-ADM (Admissions)"]
    STD["MOD-STD (Students)"]
    PAR["MOD-PAR (Parents)"]
    TT["MOD-TT (Timetable)"]
    ATT["MOD-ATT (Attendance)"]
    FEE["MOD-FEE (Fees & Ledger)"]
    PAY["MOD-PAY (Payments & Receipts)"]
    EXAM["MOD-EXAM (Examinations)"]
    RES["MOD-RES (Results)"]
    COM["MOD-COM (Communication)"]

    LIB["MOD-LIB (R2: Library)"]
    HST["MOD-HST (R2: Hostel)"]
    TRN["MOD-TRN (R2: Transport)"]
    PLC["MOD-PLC (R2: Placement)"]
    RPT["MOD-RPT (R2: Analytics)"]

    HR["MOD-HR (Future: HR)"]
    PRL["MOD-PRL (Future: Payroll)"]
    LMS["MOD-LMS (Future: LMS)"]
    NAA["MOD-NAA (Future: Non-Acad)"]
    INV["MOD-INV (Future: Inventory)"]

    DEPT --> IAM
    ACA --> IAM
    ACA --> DEPT
    FAC --> IAM
    FAC --> DEPT
    CRS --> DEPT
    CRS --> ACA
    CRS --> FAC
    ADM --> ACA
    ADM --> IAM
    STD --> IAM
    STD --> ADM
    STD --> ACA
    PAR --> IAM
    PAR --> STD
    SEM --> ACA
    SEM --> CRS
    SEM --> STD
    TT --> ACA
    TT --> CRS
    TT --> SEM
    TT --> FAC
    ATT --> ACA
    ATT --> CRS
    ATT --> SEM
    ATT --> FAC
    ATT --> TT
    FEE --> ACA
    FEE --> STD
    FEE --> SEM
    PAY --> FEE
    PAY --> STD
    EXAM --> ACA
    EXAM --> CRS
    EXAM --> SEM
    EXAM --> ATT
    EXAM --> FEE
    RES --> EXAM
    RES --> ACA
    RES --> SEM
    COM --> IAM

    ATT -.->|"Shortage alert event"| COM
    FEE -.->|"Invoice/due event"| COM
    PAY -.->|"Receipt event"| COM
    RES -.->|"Result published event"| COM
    RES -.->|"Promotion summary"| SEM

    LIB --> STD
    LIB --> FAC
    LIB -.->|"Fine feed"| FEE
    HST --> STD
    HST -.->|"Hostel fee feed"| FEE
    TRN --> STD
    TRN --> FAC
    TRN -.->|"Transport fee feed"| FEE
    PLC --> STD
    PLC --> RES
    PLC -.->|"Drive notice"| COM
    RPT --> STD
    RPT --> ATT
    RPT --> FEE
    RPT --> RES
    RPT --> PLC

    HR --> IAM
    HR --> DEPT
    PRL --> HR
    LMS --> CRS
    LMS --> SEM
    LMS -.->|"Approved assignment marks"| EXAM
    NAA --> STD
    INV --> DEPT
```

> **Note on `MOD-IAM` dependency**: Virtually every module relies on `MOD-IAM` for authenticated principal, RBAC, and audit logging; only primary foundational edges are drawn to keep the diagram readable.

---

## 3. Complete Dependency Matrix (All 26 Modules)

| Module | Tier | Direct Upstream Dependencies (*Requires*) | Decoupled / Event Integrations (*Publishes / Feeds*) | Primary Downstream Consumers (*Used By*) |
| :--- | :--- | :--- | :--- | :--- |
| `MOD-IAM` | MVP | *(None — root platform module)* | Security/audit events | All modules (25) |
| `MOD-DEPT` | MVP | `MOD-IAM` | — | `MOD-ACA`, `MOD-FAC`, `MOD-CRS`, `MOD-HR`, `MOD-INV` |
| `MOD-ACA` | MVP | `MOD-IAM`, `MOD-DEPT` | Holiday calendar updates → `MOD-COM` | `MOD-ADM`, `MOD-STD`, `MOD-CRS`, `MOD-SEM`, `MOD-TT`, `MOD-ATT`, `MOD-FEE`, `MOD-EXAM`, `MOD-RES` |
| `MOD-FAC` | MVP | `MOD-IAM`, `MOD-DEPT` | — | `MOD-CRS`, `MOD-TT`, `MOD-ATT`, `MOD-LIB`, `MOD-TRN`, `MOD-HR` |
| `MOD-CRS` | MVP | `MOD-DEPT`, `MOD-ACA`, `MOD-FAC` | — | `MOD-SEM`, `MOD-TT`, `MOD-ATT`, `MOD-EXAM`, `MOD-LMS` |
| `MOD-ADM` | MVP | `MOD-IAM`, `MOD-ACA` | Applicant-approved hand-off → `MOD-STD` | `MOD-STD` |
| `MOD-STD` | MVP | `MOD-IAM`, `MOD-ADM` *(optional for legacy import)*, `MOD-ACA` | Student status changes → `MOD-PAR`, `MOD-FEE`, `MOD-COM` | `MOD-PAR`, `MOD-SEM`, `MOD-FEE`, `MOD-PAY`, `MOD-LIB`, `MOD-HST`, `MOD-TRN`, `MOD-PLC`, `MOD-NAA`, `MOD-RPT` |
| `MOD-PAR` | MVP | `MOD-IAM`, `MOD-STD` | Ward-link changes → `MOD-COM` | Parent Desk aggregation (`TT`/`ATT`/`FEE`/`PAY`/`RES`/`COM`/`LIB`/`HST`/`TRN`/`PLC`) |
| `MOD-SEM` | MVP | `MOD-ACA`, `MOD-CRS`, `MOD-STD` | Enrollment updates → `MOD-FEE` (re-check) | `MOD-TT`, `MOD-ATT`, `MOD-FEE`, `MOD-EXAM`, `MOD-RES`, `MOD-LMS` |
| `MOD-TT` | MVP | `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-FAC` | Schedule change alerts → `MOD-COM` | `MOD-ATT`, Dashboards |
| `MOD-ATT` | MVP | `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-FAC`, `MOD-TT` *(optional for ad-hoc/extra class)* | Shortage alerts → `MOD-COM` | `MOD-EXAM` (eligibility), `MOD-RPT`, Dashboards |
| `MOD-FEE` | MVP | `MOD-ACA`, `MOD-STD`, `MOD-SEM` | Invoice/overdue alerts → `MOD-COM` | `MOD-PAY`, `MOD-EXAM` (clearance flag), `MOD-RPT` |
| `MOD-PAY` | MVP | `MOD-FEE`, `MOD-STD` | Payment receipt/failure events → `MOD-COM` | `MOD-FEE` (ledger settlement via command), `MOD-RPT` |
| `MOD-EXAM` | MVP | `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-ATT` *(read eligibility)*, `MOD-FEE` *(read clearance)* | Exam schedule/hall-ticket notices → `MOD-COM` | `MOD-RES`, `MOD-RPT` |
| `MOD-RES` | MVP | `MOD-EXAM`, `MOD-ACA`, `MOD-SEM` | Result published → `MOD-COM`; promotion summary → `MOD-SEM` | `MOD-PLC`, `MOD-RPT`, Dashboards |
| `MOD-COM` | MVP | `MOD-IAM` *(audience resolution via narrow directory contract)* | *(Sink for domain notification events)* | End-user portals |
| `MOD-LIB` | R2 | `MOD-STD`, `MOD-FAC` *(minimal borrower DTO)* | Overdue/lost fine feed → `MOD-FEE`; reminders → `MOD-COM` | `MOD-RPT`, Dashboards |
| `MOD-HST` | R2 | `MOD-STD` *(resident summary DTO)* | Room/mess fee feed → `MOD-FEE`; notices → `MOD-COM` | `MOD-RPT`, Dashboards |
| `MOD-TRN` | R2 | `MOD-STD`, `MOD-FAC` *(commuter summary DTO)* | Transport fee feed → `MOD-FEE`; route alerts → `MOD-COM` | `MOD-RPT`, Dashboards |
| `MOD-PLC` | R2 | `MOD-STD`, `MOD-RES` *(CGPA/backlog DTO)*, `MOD-ACA` | Drive notices → `MOD-COM` | `MOD-RPT`, Dashboards |
| `MOD-RPT` | R2 | Read-only views across `STD`, `ATT`, `FEE`, `PAY`, `EXAM`, `RES`, `LIB`, `HST`, `TRN`, `PLC` | — | Executive dashboards & exports |
| `MOD-HR` | Future | `MOD-IAM`, `MOD-DEPT`, `MOD-FAC` *(optional link)* | — | `MOD-PRL` |
| `MOD-PRL` | Future | `MOD-HR` | Payslip ready → `MOD-COM` | Finance exports |
| `MOD-INV` | Future | `MOD-IAM`, `MOD-DEPT` | Low-stock alert → `MOD-COM` | Institutional ops |
| `MOD-NAA` | Future | `MOD-STD`, `MOD-ACA` | Event notices → `MOD-COM` | Student portfolio / `MOD-RPT` |
| `MOD-LMS` | Future | `MOD-CRS`, `MOD-SEM`, `MOD-FAC`, `MOD-STD` | Approved internal score feed → `MOD-EXAM`; assignment alerts → `MOD-COM` | Student/Faculty portals |

---

## 4. Circular Dependency Analysis & Resolution Patterns

Every potential cycle MUST be broken explicitly before Phase 1 coding:

| Potential Cycle | Why It Happens | Architectural Resolution (Cycle Breaker) |
| :--- | :--- | :--- |
| **`MOD-FEE` ↔ `MOD-PAY`** | `MOD-PAY` needs invoice balance from `MOD-FEE`, while `MOD-FEE` needs settled payment entries from `MOD-PAY` to update paid/due status. | **`MOD-PAY` depends on `MOD-FEE` (one-way).** `MOD-FEE` exposes an idempotent `recordPaymentCredit(invoiceId, paymentRef, amount, idempotencyKey)` command that `MOD-PAY` invokes inside a single ACID transaction (in modular monolith). `MOD-FEE` does **not** import or call `MOD-PAY`. |
| **`MOD-SEM` ↔ `MOD-RES`** | `MOD-RES` reads enrollment/section/subject data from `MOD-SEM`, while semester promotion in `MOD-SEM` needs pass/fail/backlog outcomes from `MOD-RES`. | **`MOD-RES` depends on `MOD-SEM` for structure/enrollment.** Promotion workflow lives either in an orchestration application service (`PromotionCoordinator`) or via a published domain event (`ResultPublished`) / read-only `StudentAcademicStandingProvider` port defined by `MOD-SEM` and implemented/fed by `MOD-RES` without reverse package dependency. |
| **`MOD-FAC` ↔ `MOD-DEPT`** | `MOD-FAC` records a faculty member's primary department, while `MOD-DEPT` designates an HOD who is typically a faculty member. | **`MOD-FAC` depends on `MOD-DEPT`.** `MOD-DEPT` stores HOD appointment strictly by **user/principal ID** (from `MOD-IAM`) rather than importing `MOD-FAC` domain entities. |
| **`MOD-STD` ↔ `MOD-PAR`** | Parent Desk needs linked students; student profile views display linked guardians. | **`MOD-PAR` depends on `MOD-STD`.** `MOD-STD` never imports `MOD-PAR`. Combined profile responses are assembled at a BFF/API composition layer (or facade) calling both modules. |
| **`MOD-IAM` ↔ Domain Modules (AuthZ Scopes)** | `MOD-IAM` checks permissions, yet resource-level authorization asks *"is faculty assigned to offering?"* (`MOD-CRS`), *"is parent linked to student?"* (`MOD-PAR`), *"is HOD of department?"* (`MOD-DEPT`). | **Inversion of Control (Policy Port).** Domain modules implement narrow authorization scope checks (e.g., `OwnershipChecker`) or supply scope context at the security/API boundary. `MOD-IAM` does **not** directly depend on domain modules. |
| **`MOD-COM` ↔ Domain Modules (Audience Targeting)** | Other modules trigger notices via `MOD-COM`, yet targeting *"all CSE Semester 4 students"* needs `MOD-SEM`/`MOD-STD` rosters. | **`MOD-COM` owns notices and delivery only.** Callers either pass resolved recipient principal IDs **or** query a thin `AudienceResolver` facade in the application composition layer. `MOD-COM` never imports academic or finance domain models. |
| **`MOD-FEE` ↔ `MOD-LIB` / `MOD-HST` / `MOD-TRN`** | Campus modules generate fines/fees, while clearance screens want library/hostel/transport dues status. | **One-way charge feed into `MOD-FEE`.** Once posted as a fee invoice/line item with source reference (`source_module`, `source_ref_id`), `MOD-FEE` is authoritative for all student dues—no reverse dependency needed for clearance checks. |
| **`MOD-EXAM` ↔ `MOD-LMS` (Future)** | LMS courses depend on `MOD-CRS`/`MOD-SEM`, and optional internal quizzes feed `MOD-EXAM`. | **One-way optional export:** `MOD-LMS` submits approved scores through `MOD-EXAM`'s marks-entry port; `MOD-EXAM` never imports `MOD-LMS`. |

---

## 5. Potential Design Conflicts & Resolution Rules

| Conflict Area | Description | Phase 0 Resolution Rule |
| :--- | :--- | :--- |
| **Dual Admission Paths (New vs. Legacy Data Import)** | `MOD-STD` depends on `MOD-ADM`, yet go-live migration of existing 2nd/3rd/4th-year students has no online admission record. | Support an audited **administrative bulk-onboarding path** in `MOD-STD` (marked `origin=LEGACY_IMPORT`) without forcing fake admission applications (`OQ-027`). |
| **Exam Eligibility Hard-Block vs. Conditional Override** | Blocking hall tickets for low attendance (`MOD-ATT`) or unpaid fees (`MOD-FEE`) can deadlock legitimate institutional exceptions (medical leave, approved installment). | `MOD-EXAM` stores an **eligibility snapshot** with configurable enforcement mode (`HARD_BLOCK`, `WARN_ONLY`, `ALLOW_WITH_OVERRIDE`) and mandatory audited approval reason (`OQ-006`, `OQ-007`). |
| **Parent Desk Cross-Module Reads vs. Module Isolation** | Parent Dashboard displays data from `STD`, `PAR`, `ACA`, `TT`, `ATT`, `FEE`, `PAY`, `RES`, `COM` (and R2 `LIB`/`HST`/`TRN`/`PLC`). | Use a **Dashboard Composition / Read Facade** at the API layer that validates `isVerifiedGuardianOf(parent, student)` **first**, then queries each module via narrow read-only contracts. |
| **Academic Session Switching (`OBS-013`)** | Changing the selected academic session must consistently filter timetable, attendance, fees, exam schedules, and results without showing stale mixed-session data. | All session-scoped queries take an explicit `academicSessionId` context parameter; `MOD-FEE` balances clearly separate **session-specific invoices** from **cumulative carried-forward arrears**. |
| **Single-Role vs. Multi-Role Users** | A `FACULTY` member may also be an `HOD`, or a `FACULTY` member may also be a `PARENT` of a student at the same college. | Authorization model supports **multiple role assignments per user principal**, with explicit resource scopes per role—and **active scope isolation** so a parent-who-is-faculty cannot bypass `MOD-IAM` audit boundaries. |
| **Overlapping Reference Labels (`OBS-001` vs. `OBS-002`)** | Reference portal screenshots display both `Academic` and `Academics`. | Do not duplicate modules or data ownership; clarify consolidated UX navigation before Phase 1 wireframes (`OQ-024`). |
