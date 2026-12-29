# Assumptions, Observations, Decisions, Open Questions & Risks

## 1. Purpose

This living decision log separates **confirmed observations** from **working assumptions**, **unresolved questions requiring validation**, **Phase 0 baseline decisions**, and **architectural/delivery risks**. No developer should invent college policy where an `OQ-*` item remains open.

---

## 2. Confirmed Reference Screenshot Observations (`OBS-*`)

Source: Supplied screenshots of **JNCT AccSoft 2.0 Parent Desk** (navigation labels and visible dashboard widgets **only**).  
**Boundary**: No internal code, database design, non-public workflows, or private college rules were accessed or assumed.

| ID | Observation (Exact Label / Widget) | Status | Handling in Our ERP |
| :--- | :--- | :--- | :--- |
| `OBS-001` | Navigation/section: `Academic` | Confirmed | Mapped to MVP Core Academic modules (`MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-ATT`, `MOD-EXAM`, `MOD-RES`) |
| `OBS-002` | Navigation/section: `Academics` | Confirmed | Overlaps `OBS-001`; proposed consolidation pending UX validation (`OQ-024`) |
| `OBS-003` | Navigation/section: `Fees` | Confirmed | Mapped to MVP `MOD-FEE` & `MOD-PAY` |
| `OBS-004` | Navigation/section: `General Info` | Confirmed | Mapped to MVP `MOD-STD` & `MOD-PAR` profile/ward/institute info |
| `OBS-005` | Navigation/section: `Placements` | Confirmed | Mapped to Release 2 `MOD-PLC` |
| `OBS-006` | Navigation/section: `Hostel` | Confirmed | Mapped to Release 2 `MOD-HST` |
| `OBS-007` | Navigation/section: `Transportation` | Confirmed | Mapped to Release 2 `MOD-TRN` |
| `OBS-008` | Navigation/section: `Library` | Confirmed | Mapped to Release 2 `MOD-LIB` |
| `OBS-009` | Navigation/section: `Non Academic` | Confirmed | Mapped to Future Scope `MOD-NAA` |
| `OBS-010` | Navigation/section: `Enrichment` | Confirmed | Proposed grouping under Future Scope `MOD-NAA`; exact intent needs validation (`OQ-025`) |
| `OBS-011` | Navigation/section: `Communication` | Confirmed | Mapped to MVP Core Notices / Release 2 Omnichannel `MOD-COM` |
| `OBS-012` | Dashboard widget: `Today's timetable` | Confirmed | Mapped to MVP `MOD-TT` dashboard widget |
| `OBS-013` | Dashboard widget: `Academic session selection` | Confirmed | Mapped to MVP `MOD-ACA` global session selector |
| `OBS-014` | Dashboard widget: `Academic LMS` | Confirmed | Mapped to Future Scope `MOD-LMS` (optional outbound link in MVP if college already has an LMS — `OQ-026`) |
| `OBS-015` | Dashboard widget: `News and notices` | Confirmed | Mapped to MVP `MOD-COM` dashboard widget |
| `OBS-016` | Dashboard widget: `Holiday chart` | Confirmed | Mapped to MVP `MOD-ACA` / `MOD-COM` dashboard widget |

---

## 3. Working Assumptions (`ASM-*`)

| ID | Assumption | Impact if Invalid | Validation Ref |
| :--- | :--- | :--- | :--- |
| `ASM-001` | Initial MVP launches for **one college institution** (multiple departments, programs, batches, sections). | Multi-college tenant console and billing would need earlier prioritization. | `DEC-003` |
| `ASM-002` | Academic model follows **Session → Program → Batch → Semester/Term → Section → Course Offering**. | Trimester/annual/open-university flexible credit models require adjusting `MOD-ACA`/`MOD-SEM`. | `OQ-001` |
| `ASM-003` | Primary portal language for MVP is **English** (UTF-8 data storage supports Unicode names/addresses). | Multi-lingual UI (e.g., Hindi/regional language) adds i18n scope and testing. | `OQ-028` |
| `ASM-004` | Users access the platform via **modern desktop, tablet, and mobile web browsers**; native mobile apps are deferred. | Strong push notification/offline attendance demand could prioritize PWA or mobile app later. | `OQ-028` |
| `ASM-005` | Attendance is recorded **per lecture/session per course offering** (not merely once per day). | Daily-only attendance (school-style) would alter `MOD-ATT` significantly. | `OQ-002` |
| `ASM-006` | Parents receive **read-only academic access** to verified linked children only; payment rights require explicit confirmation. | Allowing parents to edit contact/profile or lodge requests adds workflows. | `OQ-009` |
| `ASM-007` | One parent account may link to **multiple children** (siblings), and one student may have **multiple verified guardians** (e.g., mother + father). | Restricting to 1:1 would break sibling families. | `OQ-009` |
| `ASM-008` | Fee structures vary by **program, semester, session, and optional student category/quota**; concessions are audited adjustments, not edits to base structures. | Highly dynamic per-student contract pricing would require extended fee templates. | `OQ-010`, `OQ-011` |
| `ASM-009` | Currency for initial single-college deployment is **single institutional currency** (configurable code; assumed INR if Indian institution — not hard-coded). | Multi-currency international students require FX tracking. | `OQ-013` |
| `ASM-010` | Financial receipts and published results are **immutable** once issued/published; corrections use reversal/credit-note or versioned re-evaluation records. | Editing historical receipts breaks financial & academic audit compliance. | `DEC-007` |
| `ASM-011` | Faculty/staff login credentials are provisioned administratively (no anonymous public self-registration for staff/admin/parent roles). | Public self-signup would increase identity-spoofing & verification burden. | `OQ-014` |
| `ASM-012` | Core MVP uses standard HTTP request/response (no WebSockets/SSE required). | Real-time chat/live bus GPS would require persistent connection tier. | `DEC-006` |
| `ASM-013` | Production runs on **Linux server(s)** with executable Java JARs and managed or self-hosted PostgreSQL (Docker optional). | Windows-only or serverless hosting changes deployment runbook. | `DEC-002` |
| `ASM-014` | Email is available for password resets & critical notices in MVP; SMS/WhatsApp providers are plugged in Release 2. | Phone-only OTP login in MVP would pull SMS provider selection into Phase 1. | `OQ-018` |
| `ASM-015` | External accounting software (e.g., Tally/ERP finance) handles statutory GL/GST/tax filings via exports. | Full statutory double-entry ledger would be a major scope expansion. | `project-scope.md` |
| `ASM-016` | Sensitive historical documents (ID proofs, marksheets, receipts) are **never** placed on public CDN URLs; access requires authenticated authorization or short-lived signed URLs. | Public URL leaks create severe privacy breach liability. | `NFR-PRIV-002` |
| `ASM-017` | Examples throughout Phase 0 use **100% fictional data**; zero real student, parent, or college operational records are stored in Git. | Committing real PII violates privacy & security standards. | `NFR-PRIV-001` |
| `ASM-018` | College operates in a **single primary timezone** (configurable per institution; timestamps stored in UTC with institutional display zone). | Multi-timezone campuses require per-campus display handling. | `OQ-030` |

---

## 4. Phase 0 Baseline Decisions (`DEC-*`)

| ID | Decision | Rationale | Status |
| :--- | :--- | :--- | :--- |
| `DEC-001` | Use **React + TypeScript**, **Java + Spring Boot + Spring Security + Spring Data JPA + Maven**, **PostgreSQL** without locking specific dependency versions in Phase 0. | Aligns with project direction while keeping version selection anchored to current LTS/security status at Phase 1 scaffolding. | Baseline |
| `DEC-002` | Deploy directly on **Linux via executable Java JARs**; Docker is optional. | Satisfies operational simplicity constraint without precluding containerization later. | Baseline |
| `DEC-003` | Build **Layered Modular Monolith** first, with conceptual `institution_id` scoping for future multi-institution expansion. | Avoids premature microservice overhead while preserving clean extraction and tenant readiness. | Baseline |
| `DEC-004` | Stage 26 modules into **16 MVP** (15 core + core `MOD-COM`), **5 Release 2** (`LIB`, `HST`, `TRN`, `PLC`, `RPT`), and **5 Future Scope** (`HR`, `PRL`, `INV`, `NAA`, `LMS`). | Delivers a complete academic-to-fee-to-result core first; stages reference campus services cleanly without bloated MVP. | Baseline (needs PO approval) |
| `DEC-005` | Enforce **RBAC + resource-level authorization** (fail-closed, deny-by-default) on every backend endpoint. | Mandatory to isolate students, verified parent-child wards, department HODs, and assigned faculty classes. | Baseline |
| `DEC-006` | Do **not** require WebSockets/long-lived sockets in MVP; use standard REST HTTP. | Reduces operational complexity and avoids idle socket exhaustion at scale. | Baseline |
| `DEC-007` | Enforce **append-only / immutable** semantics on financial ledger entries, receipts, audit logs, and locked/published academic results. | Protects institutional integrity and regulatory auditability. | Baseline |
| `DEC-008` | Maintain **strict Phase 0 docs-only gate** before Phase 1 code or DB schemas. | Prevents wasted rework on unvalidated requirements and college policies. | Baseline |
| `DEC-009` | Do **not** invent numeric server specs, SLAs, or guaranteed 1M-user claims; use configurable workload model. | Keeps engineering commitments honest and benchmark-driven. | Baseline |
| `DEC-010` | Preserve existing root `README.md` and `.gitignore` untouched during Phase 0. | Honors repository preservation rule. | Baseline |

---

## 5. Open Questions Requiring Validation (`OQ-*`)

*Priority: **Blocker (Phase 1)** = must resolve before building affected module; **Important (R1/R2)** = resolve before milestone; **Defer** = future scope.*

| ID | Category | Open Question | Impacted Module(s) | Priority | Owner to Answer |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `OQ-001` | Academic | Does the institution run strictly semester-based programs, or also annual/trimester/CBCS open-elective programs? | `MOD-ACA`, `MOD-CRS`, `MOD-SEM` | **Blocker** | Principal / Academic Dean |
| `OQ-002` | Attendance | What attendance statuses exist (`PRESENT`, `ABSENT`, `LATE`, `ON_DUTY`, `MEDICAL`), how is minimum attendance threshold configured (overall vs. per-subject), and how long is the faculty edit window? | `MOD-ATT`, `MOD-EXAM` | **Blocker** | Principal / HODs |
| `OQ-003` | Grading / Results | Which grading scheme applies (percentage, 10-point CBCS SGPA/CGPA, relative vs. absolute, grace marks, backlog/KT carry-forward, rounding rules)? | `MOD-EXAM`, `MOD-RES` | **Blocker** | Exam Controller / Principal |
| `OQ-004` | Roles | Should **Examination Controller / Exam Cell** be a dedicated 13th ERP role (stronger separation of duties from `COLLEGE_ADMIN`)? | `MOD-IAM`, `MOD-EXAM`, `MOD-RES` | **Blocker** | Product Owner / Principal |
| `OQ-005` | Roles | Do hostel **Wardens**, transport **Drivers/Conductors**, **Lab Assistants**, or **Alumni** need login accounts or just contact records? | `MOD-IAM`, `MOD-HST`, `MOD-TRN`, `MOD-STD` | Important (R2) | College Admin |
| `OQ-006` | Exam Policy | Does low attendance **hard-block** hall ticket issuance, warn only, or allow principal/HOD condonation override? | `MOD-EXAM`, `MOD-ATT` | **Blocker** | Principal / Exam Cell |
| `OQ-007` | Exam Policy | Do unpaid fees **hard-block** hall ticket or result viewing (subject to legal/university rules), or merely show a warning? | `MOD-EXAM`, `MOD-RES`, `MOD-FEE` | **Blocker** | Management / Legal / Principal |
| `OQ-008` | Admission | Are admission applications staff-entered in MVP, or is a public applicant self-registration portal mandatory for Day 1? What document types & quota categories are required? | `MOD-ADM` | **Blocker** | Admissions Office / PO |
| `OQ-009` | Parent Policy | Can `PARENT` users initiate online **fee payments** and update their own phone/email, or strictly read-only? How are parent-student links initially verified (OTP, ID proof, office check)? | `MOD-PAR`, `MOD-PAY` | **Blocker** | College Admin / PO |
| `OQ-010` | Payments | Which **online payment gateway(s)** will be used, what settlement/webhook SLAs apply, and are partial/installment payments allowed per invoice? | `MOD-FEE`, `MOD-PAY` | **Blocker** | Accountant / Management |
| `OQ-011` | Finance Controls | What approval matrix governs **fee concessions, scholarships, waivers, manual payment entries, and refunds** (e.g., Accountant maker → Principal/Admin checker above threshold X)? | `MOD-FEE`, `MOD-PAY` | **Blocker** | Accountant / Principal |
| `OQ-012` | Receipt Format | Are receipt numbers strictly gapless sequential per financial year (legal/audit requirement), per institution, or per payment mode? | `MOD-PAY` | **Blocker** | Accountant / Auditor |
| `OQ-013` | Currency & Tax | Confirm institutional currency, financial year dates (e.g., Apr–Mar vs. Jan–Dec), and whether any fee heads attract tax/receipt breakdowns (GST or exempt education services). | `MOD-FEE`, `MOD-PAY` | **Blocker** | Accountant / CA |
| `OQ-014` | Auth Policy | Exact login identifiers (institutional email, enrollment/roll no, employee ID, phone?), password complexity, lockout policy, session timeout, and whether MFA is mandatory for admin/accountant/exam roles? | `MOD-IAM` | **Blocker** | Security / IT Admin |
| `OQ-015` | Auth Mechanism | Should backend use opaque server-side sessions (HttpOnly cookie + CSRF) or short-lived JWT + rotating refresh tokens? *(Finalized in Phase 1 ADR.)* | `MOD-IAM` | **Blocker (Phase 1)** | Architect / Security |
| `OQ-016` | Privacy & Compliance | Which data-protection laws apply (e.g., India DPDP Act, GDPR, FERPA, state mandates), required retention periods for student/financial/audit records, and adult-student consent rules for parent visibility? | `MOD-IAM`, `MOD-PAR`, `MOD-STD`, All | **Blocker** | Management / Legal |
| `OQ-017` | Campus Rules | Confirm library borrowing limits/fine formulas, hostel room types/mess billing/curfew rules, transport stop-fee slabs, and placement "one-offer/dream-company" rules. | `MOD-LIB`, `MOD-HST`, `MOD-TRN`, `MOD-PLC` | Important (R2) | Campus Ops Heads |
| `OQ-018` | Messaging | Which Email/SMS/WhatsApp providers are approved, are regulatory sender registrations (e.g., DLT templates in India) required, and which alerts are mandatory vs. opt-out? | `MOD-COM` | Important (MVP email / R2 SMS) | IT Admin / College Admin |
| `OQ-019` | RPO / RTO / SLA | What are the target **availability SLA**, **maintenance windows**, **RPO** (max acceptable data loss), and **RTO** (max acceptable downtime) for single-college MVP vs. future scale? | All (`NFR-AVAIL`, `NFR-BKP`, `NFR-DR`) | **Blocker (Pre-Go-Live)** | Management / Ops |
| `OQ-020` | Backup & Hosting | On-premise college Linux servers vs. cloud VMs? Where will encrypted off-site backups live, and who handles 24×7 incident escalation? | Ops / Infra | **Blocker (Phase 1)** | IT Sponsor / Ops |
| `OQ-021` | Workload Sizing | Expected MVP total users (students, parents, faculty, staff), typical concurrent users, and timeline/target institutional count for the 1M-user horizon? | `scalability-requirements.md` | Important (Phase 1) | Product Owner |
| `OQ-022` | Peak Traffic | Expected peak bursts (result declaration, fee deadline, attendance hour), active-user fraction, API calls/session, and target read/write ratio? | `scalability-requirements.md`, `NFR-PERF` | Important (Phase 1) | Product Owner / IT |
| `OQ-023` | Perf Targets | Confirm acceptable p95/p99 response-time targets for login, dashboard, attendance save, fee payment, and result view under target workload. | `NFR-PERF` | Important (Phase 1) | Product Owner / Architect |
| `OQ-024` | Ref Portal UX | In JNCT AccSoft 2.0 screenshots, both `Academic` (`OBS-001`) and `Academics` (`OBS-002`) appear. Should our UX consolidate them into one clear menu, and what exact sub-items belong inside? | `MOD-ACA`, UI IA | Important (Phase 1) | Product Owner / UX |
| `OQ-025` | Ref Portal Scope | What exact activities/programs does the institution expect under `Enrichment` (`OBS-010`) and `Non Academic` (`OBS-009`)? | `MOD-NAA` | Defer (Future) | Product Owner / Dean Student Welfare |
| `OQ-026` | Ref Portal LMS | Does the college already use an external LMS (e.g., Moodle, Google Classroom) requiring an outbound link/SSO in MVP, or want native `MOD-LMS` later? | `MOD-LMS` | Important (MVP link decision) | Principal / IT |
| `OQ-027` | Migration | Must legacy student records, historical attendance, past semester results, and opening unpaid fee balances be migrated at MVP go-live? What source formats exist? | `MOD-STD`, `MOD-FEE`, `MOD-RES` | **Blocker (Before Wave 6)** | College Admin / Accountant |
| `OQ-028` | Localization & Mobile | Is English-only UI acceptable for MVP, or are regional languages required? Are offline capabilities needed for faculty in low-connectivity classrooms? | Frontend / `NFR-A11Y` / `NFR-RESP` | Important (Phase 1) | Product Owner / Faculty |
| `OQ-029` | Document Storage | Max upload file size, permitted MIME types, malware scanning expectations, and local encrypted filesystem vs. S3-compatible object storage for MVP? | `MOD-ADM`, `MOD-STD`, `MOD-COM` | Important (Phase 1) | Architect / IT |
| `OQ-030` | Timezone & Calendar | Confirm institutional timezone, weekly off-days (e.g., Sunday / alternate Saturdays), and whether holiday charts differ per program/department. | `MOD-ACA`, `MOD-TT`, `MOD-ATT` | Important (Wave 1) | College Admin |
| `OQ-031` | Result Revisions | Post-publication revaluation/grace/moderation policy: keep prior published version visible as superseded history, and notify affected students/parents automatically? | `MOD-RES`, `MOD-COM` | Important (Wave 5) | Exam Controller |
| `OQ-032` | Future Multi-Tenant | When multi-institution launches later, will colleges share one PostgreSQL database (row-scoped) or require dedicated databases per institution for compliance/contracts? | Architecture / `MOD-IAM` | Defer (Future) | Architect / Product Owner |

---

## 6. Key Design & Delivery Risks (`RISK-*`)

| ID | Risk | Severity | Likelihood | Mitigation |
| :--- | :--- | :---: | :---: | :--- |
| `RISK-001` | **Scope Creep ("Build All 26 Modules Now")** | High | High | Enforce strict `G0` approval of 16 MVP modules; keep `R2`/Future strictly behind roadmap gates. |
| `RISK-002` | **Cross-Student / Parent-Child Data Leak (IDOR)** | Critical | Medium | Fail-closed server-side ownership checks (`NFR-AUTHZ-001`–`003`); automated negative authorization tests mandatory before `G1`. |
| `RISK-003` | **Financial Discrepancies / Duplicate Payments** | Critical | Medium | Idempotency keys, ACID ledger entries, immutable receipts, gateway webhook signature verification, daily reconciliation report (`MOD-PAY`/`MOD-FEE`). |
| `RISK-004` | **Hard-Coded College Rules Requiring Rewrites** | High | Medium | Externalize grading, attendance thresholds, edit windows, late fees, and eligibility enforcement modes as institution configuration. |
| `RISK-005` | **Premature Microservices / Over-Engineering** | High | Medium | Stick to Layered Modular Monolith (`DEC-003`) with enforced package boundaries; extract only after measured bottlenecks. |
| `RISK-006` | **Unverified 1M-User Expectations** | High | Medium | Educate stakeholders using `scalability-requirements.md`; separate ambition from guaranteed Stage 1 capacity; run realistic load tests. |
| `RISK-007` | **Circular Module Dependencies ("Big Ball of Mud")** | Medium | High | Enforce acyclic dependency rules in `module-dependency-matrix.md` via automated architecture tests in Phase 1. |
| `RISK-008` | **Unresolved Policy Blockers Stalling Dev** | High | Medium | Track `OQ-001`–`OQ-016` to closure before Wave 1–5 starts; never guess rules silently. |
| `RISK-009` | **Dirty Legacy Data Migration** | High | High | Profile legacy spreadsheets early (`OQ-027`), run dry-run imports, validate opening fee balances with Accountant sign-off. |
| `RISK-010` | **Single-Point Failure in Direct Linux Hosting** | Medium | Medium | Document automated off-host backups, restore drills, process supervision (`systemd`), and HA upgrade path (`Stage 2`). |
| `RISK-011` | **Result-Day / Deadline Burst Outage** | High | Medium | Pre-compute published results, cache read-only hot views, paginate lists, avoid synchronous notification fan-out. |
| `RISK-012` | **Receipt Sequence Lock Contention / Gap Compliance** | Medium | Medium | Confirm legal gapless rule (`OQ-012`) before Phase 1 schema design so sequence mechanism balances compliance & concurrency. |
