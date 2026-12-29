# Stakeholder Analysis — College ERP Management System

## 1. Purpose

This document identifies all internal and external stakeholders, maps all **12 target ERP user roles**, defines responsibilities and operational boundaries, assesses stakeholder influence/interest, and documents key pain points the platform addresses.

---

## 2. Internal ERP Role Stakeholders (12 Target Roles)

| # | Role Code | Role Name | Primary Responsibilities | Key Pain Points Today | Primary Modules Used | Access Boundary (Summary) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `SUPER_ADMIN` | Super Admin | Platform governance, institution bootstrap, global security policy, emergency break-glass oversight, system health monitoring | No centralized audit of privileged actions; risk of over-shared admin passwords | `MOD-IAM`, `MOD-DEPT`, `MOD-ACA`, `MOD-COM`, `MOD-RPT` | Platform-level config & IAM governance; **no silent bypass** of financial/grade edit audit or unrestricted casual PII browsing without audited justification |
| 2 | `COLLEGE_ADMIN` | College Administrator | Institution-wide master setup, user account provisioning, admissions oversight, calendar/notices, parent-child link verification, operational coordination | Manual onboarding across spreadsheets; stale student/faculty lists | `MOD-IAM` (inst-scoped), `MOD-ADM`, `MOD-STD`, `MOD-PAR`, `MOD-FAC`, `MOD-DEPT`, `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-TT`, `MOD-COM`, `MOD-RPT` | Full operational control within **one institution**; cannot alter global platform keys or publish final audited marks without policy-granted exam authority |
| 3 | `PRINCIPAL` | Principal | Executive institutional oversight, academic quality monitoring, approval of key publications/policies (results, major notices, attendance exceptions), accreditation review | Delayed consolidated reports across departments; reactive handling of issues | `MOD-ACA`, `MOD-ATT`, `MOD-FEE`, `MOD-RES`, `MOD-PLC`, `MOD-COM`, `MOD-RPT` | Institution-wide **read/analytics + designated approval actions**; does not normally perform routine clerk/accountant data entry |
| 4 | `HOD` | Head of Department | Department curriculum & offerings, faculty workload assignment, department timetable approval, attendance shortage monitoring, internal marks review, dept notices | Hard to track syllabus delivery, faculty attendance gaps, and section shortages in real time | `MOD-FAC`, `MOD-CRS`, `MOD-SEM`, `MOD-TT`, `MOD-ATT`, `MOD-EXAM`, `MOD-RES`, `MOD-COM`, `MOD-RPT` | Strictly **assigned department(s)** only; cannot view/modify sibling departments' records or institution fee ledgers |
| 5 | `FACULTY` | Faculty | View teaching timetable, mark/submit lecture attendance, enter internal/authorized marks, view assigned student rosters, post class notices/LMS material (future) | Tedious paper attendance registers; manual calculation of internal weightages; missed clash notifications | `MOD-TT`, `MOD-ATT`, `MOD-EXAM`, `MOD-CRS`, `MOD-STD` (roster), `MOD-COM`, `MOD-LMS` (future) | Strictly **assigned course offerings & sections** (and own profile/timetable); no access to fee ledgers, unallocated classes, or locked results |
| 6 | `STUDENT` | Student | View academic dashboard, switch academic session, view timetable/attendance/results/notices/holiday chart, track fees & pay online, apply to placements, view campus services | Fragmented portals, unclear attendance shortage status, missing fee receipts, missed placement deadlines | `MOD-STD` (self), `MOD-ACA`, `MOD-TT`, `MOD-ATT`, `MOD-FEE`, `MOD-PAY`, `MOD-EXAM`, `MOD-RES`, `MOD-COM`, `MOD-LIB`/`HST`/`TRN`/`PLC` (R2), `MOD-NAA`/`LMS` (future) | Strictly **own records only**; read-only for authoritative academic/financial data; self-service limited to approved submissions (payments, applications, requests) |
| 7 | `PARENT` | Parent / Guardian | Monitor linked child(ren)'s attendance, timetable, notices, holiday chart, fee dues/receipts, published results, hostel/transport/library status (R2) | Lack of real-time visibility into ward attendance/fees; dependence on phone calls to college office | `MOD-PAR` (self), `MOD-STD`/`TT`/`ATT`/`FEE`/`PAY`/`RES`/`COM` (ward-scoped), `MOD-LIB`/`HST`/`TRN`/`PLC` (R2, ward-scoped) | Strictly **verified linked child(ren) only**; read-only academic portal (plus fee payment/acknowledgement if enabled — see `OQ-009`); zero access to other students or internal staff notes |
| 8 | `ACCOUNTANT` | Accountant | Manage fee heads/structures, generate fee invoices, apply authorized concessions, record offline payments, reconcile gateway settlements, issue receipts, process refunds | Manual receipt books, bank mismatch reconciliation effort, untracked defaulter follow-ups | `MOD-FEE`, `MOD-PAY`, `MOD-STD` (finance view), `MOD-PAR` (billing contact), `MOD-COM` (fee reminders), `MOD-RPT` (finance) | Institution financial records only; **no edit rights** to academic marks, attendance, or user role grants; sensitive overrides/refunds require dual-approval option (`OQ-011`) |
| 9 | `LIBRARIAN` | Librarian | Manage book catalog & physical copies, issue/return/renew items, handle reservations, track overdue items and trigger fine charges | Lost books, manual register searches, unlinked overdue fines at clearance time | `MOD-LIB` (R2), `MOD-STD`/`FAC` (minimal borrower profile), `MOD-FEE` (fine feed only), `MOD-COM` (overdue notices) | Library catalog/circulation only + minimal borrower ID/status lookup; no access to marks, payroll, or full student fee ledgers |
| 10 | `PLACEMENT_OFFICER` | Placement Officer | Manage partner companies, create placement drives, set eligibility criteria, publish drives, screen applicants, manage shortlists/interviews/offers | Manual Excel filtering for GPA/backlog eligibility; slow communication to eligible students | `MOD-PLC` (R2), `MOD-STD`/`RES` (eligibility read view), `MOD-COM` (drive notices), `MOD-RPT` (placement stats) | Placement records + **eligibility-summary fields** only (not confidential personal docs, fee disputes, or raw faculty remarks) |
| 11 | `HOSTEL_ADMIN` | Hostel Administrator | Manage blocks/rooms/beds, execute allocations/transfers/checkouts, track occupancy, log maintenance requests & hostel attendance, post hostel fee triggers | Over-allocation of beds, uncoordinated vacating vs fee clearance, manual room registers | `MOD-HST` (R2), `MOD-STD` (resident summary), `MOD-FEE` (hostel fee feed), `MOD-COM` (hostel notices) | Assigned hostel block(s) or campus hostels + resident emergency/contact summary; no academic marks or general tuition controls |
| 12 | `TRANSPORT_ADMIN` | Transport Administrator | Manage routes, stops, vehicles, drivers, capacity, pass allocation/cancellation, vehicle compliance reminders, transport fee triggers | Overcrowded buses, untracked pass expiries, inconsistent stop-wise fee billing | `MOD-TRN` (R2), `MOD-STD`/`FAC` (commuter summary), `MOD-FEE` (transport fee feed), `MOD-COM` (route alerts) | Transport entities + commuter assignment summary; no academic, hostel, or general financial admin access |

---

## 3. Non-ERP / External Stakeholders

| Stakeholder | Interest in Platform | Engagement Approach |
| :--- | :--- | :--- |
| **College Management / Trustees** | ROI, compliance, institutional reputation, fee collection health, placement metrics | Executive briefings, Release 2 analytics dashboards (`MOD-RPT`) |
| **Examination Controller / Cell** *(may map to `COLLEGE_ADMIN` or designated role — see `OQ-004`)* | Accurate schedules, hall tickets, confidential marks entry, tamper-free result publication | Dedicated validation sessions during Phase 0/1 to decide whether a 13th role or fine-grained permission bundle is needed |
| **Prospective Applicants** | Transparent admission intake, status visibility | Future public admission portal (`MOD-ADM` Release 2); staff-assisted capture in MVP |
| **Recruiting Companies** | Verified eligible student rosters, smooth drive scheduling | External recruiter portal is out of scope for MVP/R2; `PLACEMENT_OFFICER` mediates |
| **Payment Gateway Provider** | Secure signed transactions, webhooks, dispute/refund compliance | Contract & webhook integration testing (`OQ-010`) |
| **Messaging Vendors (Email/SMS/WhatsApp)** | Reliable delivery, template compliance (e.g., DLT in India if applicable — `OQ-018`) | Vendor selection & rate-limit contract |
| **Regulators / Accrediting Bodies / Auditors** | Data privacy compliance, accurate transcripts, immutable financial/academic audit logs | Standardized exports (`MOD-RPT`) and read-only audit reports |
| **Engineering, QA & Ops Team** | Clear requirements, maintainable modular monolith, predictable Linux JAR deployment, low on-call toil | Repository governance, PR reviews, clear Phase gates |

---

## 4. Power–Interest Matrix

| Quadrant | Stakeholders | Management Strategy |
| :--- | :--- | :--- |
| **High Power / High Interest** *(Manage Closely)* | Product Owner / College Management, Principal, College Administrator, HODs, Accountant, Super Admin | Weekly milestone reviews; formal sign-off on Phase 0 `OQ-*` policies, workflows, and release gates |
| **High Power / Lower Interest** *(Keep Satisfied)* | Regulatory/Accreditation Auditors, External Payment/Messaging Vendors, IT Infrastructure Sponsors | Compliance checklists, SLA/security documentation, milestone readiness summaries |
| **Lower Power / High Interest** *(Keep Informed & Validate UX)* | Faculty, Students, Parents, Librarian, Placement Officer, Hostel Admin, Transport Admin | Usability walkthroughs on core journeys (attendance marking, Parent Desk, fee payment, result view) before Phase 1 UI build |
| **Lower Power / Lower Interest** *(Monitor)* | Prospective Applicants (MVP), Recruiting Companies (via Placement Officer) | Collect indirect feedback through Admissions and Placement offices for Release 2 prioritization |

---

## 5. High-Level RACI Matrix (Phase 0 & Product Lifecycle)

*R = Responsible, A = Accountable, C = Consulted, I = Informed*

| Activity | Product Owner / Mgmt | Principal / College Admin | Architect / Eng Lead | Track Leads / Devs | QA Lead | Domain SMEs (HOD/Acct/Etc.) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Phase 0 Scope & Roadmap Approval | **A** | C | R | I | C | C |
| Resolving Institutional Rules (`OQ-*`) | **A** | R | C | I | I | R |
| Functional & NFR Baselines | A | C | **R** | C | C | C |
| RBAC & Resource-Level AuthZ Policy | A | C | **R** | C | C | C |
| Module Boundaries & Scalability Model | I | I | **A / R** | C | C | I |
| Acceptance Criteria & Traceability | A | I | C | C | **R** | C |
| Release Go/No-Go Approval | **A** | C | R | I | R | C |

---

## 6. Stakeholder Validation Needs Before Phase 1

1. Confirm whether **Examination Controller** requires a separate role beyond `COLLEGE_ADMIN` / `PRINCIPAL` (`OQ-004`).
2. Confirm whether **Parent** role should have online fee payment rights or strictly read-only visibility (`OQ-009`).
3. Confirm whether **Warden** / **Driver** / **Lab Assistant** are separate sub-roles or operational contacts without login accounts in MVP (`OQ-005`).
4. Confirm institutional **data retention** and **guardian access policies** (especially when a student reaches legal adulthood — `OQ-016`).
