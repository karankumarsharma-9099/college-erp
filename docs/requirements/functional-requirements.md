# Functional Requirements — College ERP Management System

## 1. Purpose & Conventions

This document specifies **167 unique, testable functional requirements** across all **26 ERP modules** (`16 MVP`, `5 Release 2`, `5 Future Scope`). Every module documents all 12 required aspects: objective, business purpose, primary users, functional requirements, user actions, inputs/outputs, business rules, dependencies, permissions, error scenarios, acceptance criteria cross-references, and MVP vs. future functionality.

> **Policy Notice**: Where institutional rules are unconfirmed (attendance cutoff, grading formula, payment gateway, approval thresholds), requirements explicitly reference `OQ-*` items in [assumptions-and-open-questions.md](../decisions/assumptions-and-open-questions.md) rather than inventing college rules. All examples are fictional.

---

## 2. Module Functional Specifications

### Module 1: Identity and Access Management (`MOD-IAM` — Prefix: `AUTH` — **MVP**)

- **Module Objective**: Provide centralized authentication, session/token lifecycle, RBAC + resource-level authorization, and immutable security auditing across the entire platform.
- **Business Purpose**: Protect student, parent, faculty, and financial data against unauthorized access while supporting secure multi-role operation and future multi-institution isolation.
- **Primary Users**: All 12 roles (authentication/self-password); `SUPER_ADMIN` (platform governance); `COLLEGE_ADMIN` (institution user provisioning).
- **Functional Requirements**:
  - `FR-AUTH-001` **[MVP]**: Authenticate registered users using configured unique login identifier(s) (exact identifier policy TBD — `OQ-014`) and salted cryptographic password verification, establishing active institution context server-side.
  - `FR-AUTH-002` **[MVP]**: Enforce session/token lifecycle with secure logout, configurable idle/absolute timeout, and immediate revocation upon account disable, password reset, or role change (exact session vs. JWT strategy finalized in Phase 1 ADR — `OQ-015`).
  - `FR-AUTH-003` **[MVP]**: Support administrative user provisioning (`ACTIVE`, `PENDING_ACTIVATION`, `LOCKED`, `DISABLED`) with secure one-time activation/password-setup links and forced password change on initial login.
  - `FR-AUTH-004` **[MVP]**: Support self-service password reset via verified contact channel (email in MVP; SMS option R2 per `OQ-018`) using single-use, time-bounded tokens without disclosing whether an account exists.
  - `FR-AUTH-005` **[MVP]**: Enforce brute-force protection via configurable rate limiting and temporary account lockout after repeated failed logins, emitting security audit events.
  - `FR-AUTH-006` **[MVP]**: Manage role definitions, permission bundles, and **scoped multi-role assignments** (e.g., institution, department, or offering scope) per user principal.
  - `FR-AUTH-007` **[MVP]**: Provide a centralized fail-closed **authorization evaluation** service combining Layer 1 RBAC permissions with Layer 2 resource-level predicates (`RLA-001`–`RLA-012`).
  - `FR-AUTH-008` **[MVP]**: Record **append-only audit logs** for authentication events, privilege changes, role grants/revocations, password resets, locked-record overrides, financial actions, and denied sensitive access attempts (correlation ID, actor, timestamp, entity, before/after summary without secrets).
  - `FR-AUTH-009` **[MVP]**: Provide an MFA-ready authentication architecture supporting optional/mandatory second-factor enrollment for privileged roles (`SUPER_ADMIN`, `COLLEGE_ADMIN`, `ACCOUNTANT`, `PRINCIPAL`, Exam Cell — enforcement policy per `OQ-014`).
  - `FR-AUTH-010` **[Future]**: Support external institutional SSO integration (OIDC/SAML2) and multi-institution tenant bootstrap isolation (`OQ-032`).
- **User Actions**: Sign in/out, activate account, change/reset password, enroll MFA (if enabled), provision/disable user, assign/revoke scoped role, inspect audit logs.
- **Input / Output**: *Inputs*: credentials, reset token, user attributes, role/scope assignment, audit query filters. *Outputs*: authenticated principal context, error status, user status DTO, paginated audit log entries.
- **Business Rules**: Deny-by-default; no public self-registration for staff/admin/parent; never store or return plaintext passwords/tokens; disabling a user preserves historical authorship links.
- **Dependencies**: None (root module); uses Policy Ports implemented by domain modules for resource checks without circular imports.
- **Permissions**: `SUPER_ADMIN` (`F`), `COLLEGE_ADMIN` (`W` inst-scoped), `PRINCIPAL` (`R` audit), all others (`S` password/profile auth only).
- **Error Scenarios**: Invalid credentials (generic error), locked/disabled account, expired activation/reset token, missing/expired session (`401`), unauthorized role/scope (`403`/`404`), rate limit hit (`429`).
- **Acceptance Criteria**: `AC-AUTH-001` to `AC-AUTH-006` (see [acceptance-criteria.md](acceptance-criteria.md)).
- **MVP vs. Future**: MVP delivers `FR-AUTH-001`–`009`; SSO federation and multi-institution self-service tenanting are Future (`FR-AUTH-010`).

---

### Module 2: Admission Management (`MOD-ADM` — Prefix: `ADM` — **MVP**)

- **Module Objective**: Manage admission cycles, applicant intake, document/eligibility verification, merit/approval decisions, and conversion into active students.
- **Business Purpose**: Eliminate duplicate manual entry between admissions and academic records while tracking intake quotas accurately.
- **Primary Users**: `COLLEGE_ADMIN`, `PRINCIPAL` (oversight/approval), `HOD` (dept read), `ACCOUNTANT` (admission-fee clearance check).
- **Functional Requirements**:
  - `FR-ADM-001` **[MVP]**: Configure admission cycles per academic session and program with start/end dates, intake quota, required document checklist, and optional admission fee flag (`OQ-008`).
  - `FR-ADM-002` **[MVP]**: Capture applicant records (personal info, contact, guardian basics, program preference, prior academic summary) with duplicate detection (email/phone/national ID if collected).
  - `FR-ADM-003` **[MVP]**: Track applicant document submission metadata and verification state (`PENDING`, `VERIFIED`, `NEEDS_CORRECTION`, `REJECTED`) with secure storage references (`OQ-029`).
  - `FR-ADM-004` **[MVP]**: Support eligibility review and merit/approval workflow (`SUBMITTED` → `UNDER_REVIEW` → `VERIFIED` → `OFFERED` / `WAITLISTED` / `REJECTED`) enforcing quota warnings.
  - `FR-ADM-005` **[MVP]**: Record admission offer acceptance and **idempotently convert** accepted applicant into a `MOD-STD` student record, `MOD-IAM` account, optional pending `MOD-PAR` guardian, and optional opening invoice.
  - `FR-ADM-006` **[MVP]**: Provide intake funnel reports (applicants by status, program quota vs. filled seats, pending verifications) with CSV export.
  - `FR-ADM-007` **[Release 2]**: Provide an optional public self-service applicant portal with online application fee payment and status tracker (`OQ-008`).
- **User Actions**: Open/close cycle, add/edit applicant, verify documents, approve/reject/waitlist, trigger student conversion, export funnel summary.
- **Input / Output**: *Inputs*: cycle config, applicant biodata, docs metadata, decision remarks. *Outputs*: application ID, status history, quota metrics, converted `studentId`.
- **Business Rules**: One accepted application can convert to at most one student record; rejecting or revoking an offer logs mandatory reason; quota overrides require `PRINCIPAL` / `COLLEGE_ADMIN` approval.
- **Dependencies**: `MOD-IAM`, `MOD-ACA`. Feeds `MOD-STD` (conversion hand-off).
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PRINCIPAL` (`R/A`), `HOD` (`R` dept), `ACCOUNTANT` (`R` fee check), `SUPER_ADMIN` (`R`).
- **Error Scenarios**: Closed admission cycle, duplicate applicant, missing mandatory verified docs, quota exceeded, repeat conversion attempt (`409 Conflict`).
- **Acceptance Criteria**: `AC-ADM-001` to `AC-ADM-003`.
- **MVP vs. Future**: Staff-assisted capture & conversion in MVP; public self-service portal (`FR-ADM-007`), counseling API sync, and OCR verification in Release 2/Future.

---

### Module 3: Student Management (`MOD-STD` — Prefix: `STD` — **MVP**)

- **Module Objective**: Serve as the authoritative single source of truth for student master profiles, institutional identifiers, documents, and lifecycle status.
- **Business Purpose**: Prevent fragmented student spreadsheets across departments, finance, exams, and campus services (`OBS-004`).
- **Primary Users**: `COLLEGE_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY` (assigned rosters), `STUDENT` (self), `PARENT` (linked ward), Ops modules (minimum DTOs).
- **Functional Requirements**:
  - `FR-STD-001` **[MVP]**: Create authoritative student master records from `MOD-ADM` conversion or audited `LEGACY_IMPORT` onboarding (`OQ-027`) with unique immutable internal ID and configurable enrollment/roll number.
  - `FR-STD-002` **[MVP]**: Maintain student profile attributes (demographics, institutional/personal contacts, emergency contact, category/quota metadata, program/batch binding, photograph reference).
  - `FR-STD-003` **[MVP]**: Track student **lifecycle status transitions** (`ENROLLED`, `ACTIVE`, `ON_LEAVE`, `DETAINED`, `SUSPENDED`, `WITHDRAWN`, `GRADUATED`) with effective date, reason code, approval actor, and full history.
  - `FR-STD-004` **[MVP]**: Manage student document repository metadata (type, verification status, upload date, encrypted storage reference, access-restricted download).
  - `FR-STD-005` **[MVP]**: Provide paginated search, multi-facet filtering (program, department, batch, semester, section, status), and scoped CSV roster export.
  - `FR-STD-006` **[MVP]**: Expose **self-service profile view** for `STUDENT` (`General Info` — `OBS-004`) and ward view for verified `PARENT`, plus controlled profile-correction request submission (no silent self-edit of roll number/name/category).
  - `FR-STD-007` **[MVP]**: Publish narrow read-only student summary DTOs tailored per consuming module (`MOD-FEE`, `MOD-LIB`, `MOD-HST`, `MOD-TRN`, `MOD-PLC`) enforcing data minimization.
  - `FR-STD-008` **[Release 2]**: Support configurable ID-card generation templates and alumni status archive hand-off.
- **User Actions**: Onboard/import student, update profile, change lifecycle status, upload/verify doc, search/export roster, submit correction request.
- **Input / Output**: *Inputs*: student fields, status transition request, doc upload, filter criteria. *Outputs*: master student record, status history, minimal summary DTO, CSV export.
- **Business Rules**: Unique roll/enrollment ID within institution; zero hard-deletion of student records; correction requests require admin approval; `STUDENT`/`PARENT` cannot view peer records (`RLA-002`/`003`).
- **Dependencies**: `MOD-IAM`, `MOD-ADM` (optional for legacy), `MOD-ACA`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PRINCIPAL` (`R`), `HOD` (`R` dept), `FACULTY` (`R` offering roster), `STUDENT` (`S`), `PARENT` (`C`), Ops (`X` minimal summary).
- **Error Scenarios**: Duplicate enrollment ID, invalid lifecycle transition (e.g., `GRADUATED` → `ENROLLED`), unauthorized file download, disallowed MIME/oversized upload (`OQ-029`).
- **Acceptance Criteria**: `AC-STD-001` to `AC-STD-003`.
- **MVP vs. Future**: Master lifecycle, documents, roster export, and minimal DTO contracts in MVP; ID-card designer & alumni portal in Release 2/Future.

---

### Module 4: Parent Management (`MOD-PAR` — Prefix: `PAR` — **MVP**)

- **Module Objective**: Maintain guardian profiles, verified many-to-many parent-student relationships, and the ward-selection foundation for the Parent Desk.
- **Business Purpose**: Enable safe, transparent family visibility into linked children while preventing unauthorized cross-student disclosure (`RISK-002`).
- **Primary Users**: `COLLEGE_ADMIN`, `PARENT`, `STUDENT` (view linked guardians), `HOD`/`PRINCIPAL` (read), `ACCOUNTANT`/`HOSTEL_ADMIN` (emergency/billing contact summary).
- **Functional Requirements**:
  - `FR-PAR-001` **[MVP]**: Create and manage guardian profiles (name, relationship type, verified phone/email, occupation/address optional, emergency/billing contact flags).
  - `FR-PAR-002` **[MVP]**: Manage many-to-many **Parent–Student link records** supporting multiple children per parent and multiple guardians per student (`ASM-007`).
  - `FR-PAR-003` **[MVP]**: Enforce link **verification lifecycle** (`PENDING_VERIFICATION` → `VERIFIED_ACTIVE` → `SUSPENDED` / `REVOKED`) requiring admin/policy verification evidence before granting any ward access (`OQ-009`).
  - `FR-PAR-004` **[MVP]**: Expose authoritative `isVerifiedGuardianOf(parentUserId, studentId)` predicate and active linked-ward list evaluated on every Parent Desk request, with **immediate denial** upon revocation or adult-student consent restriction (`OQ-016`).
  - `FR-PAR-005` **[MVP]**: Provide Parent Desk **ward-switcher** context and aggregated read-only summary shell (`General Info` — `OBS-004`, displaying ward details, institute contact info, and linked sibling switch).
  - `FR-PAR-006` **[Release 2]**: Support granular guardian communication preferences and digital consent/permission slips.
- **User Actions**: Create guardian, propose/verify/suspend/revoke link, switch active ward, view linked guardians (student).
- **Input / Output**: *Inputs*: guardian data, `studentId`, relationship type, verification proof reference, revocation reason. *Outputs*: link status, active ward list, verification audit trail.
- **Business Rules**: Self-linking by parents to arbitrary roll numbers is strictly prohibited; revoked links never retain cached dashboard visibility; emergency contact flag drives critical notices.
- **Dependencies**: `MOD-IAM`, `MOD-STD`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PARENT` (`S`/`C`), `STUDENT` (`S` read own linked guardians), `PRINCIPAL` (`R`), `HOD` (`R` dept), `ACCOUNTANT`/`HOSTEL_ADMIN` (`X` contact).
- **Error Scenarios**: Duplicate active link, unverified link attempting ward API (`403`), revoked link (`403` immediate), invalid `wardId` header tampering (`403`/`404` + audit).
- **Acceptance Criteria**: `AC-PAR-001` to `AC-PAR-004`.
- **MVP vs. Future**: Full verification, revocation, multi-child Parent Desk isolation in MVP; granular consent/digital slips in Release 2.

---

### Module 5: Faculty Management (`MOD-FAC` — Prefix: `FAC` — **MVP**)

- **Module Objective**: Maintain authoritative faculty records, department affiliations, qualifications, and teaching eligibility.
- **Business Purpose**: Support course assignment, timetable scheduling, attendance accountability, and department reporting without premature full HR/Payroll complexity.
- **Primary Users**: `COLLEGE_ADMIN`, `PRINCIPAL`, `HOD` (dept read), `FACULTY` (self view).
- **Functional Requirements**:
  - `FR-FAC-001` **[MVP]**: Create and manage faculty profiles (employee code, institutional email, primary department, designation, qualification/specialization tags, joining date, linked `MOD-IAM` user ID).
  - `FR-FAC-002` **[MVP]**: Track faculty status lifecycle (`ACTIVE`, `ON_LEAVE`, `VISITING`, `RESIGNED`, `INACTIVE`) ensuring inactive faculty cannot receive new class/exam assignments while preserving historical logs.
  - `FR-FAC-003` **[MVP]**: Support secondary/guest department teaching eligibility for cross-department subjects (e.g., Math taught to CSE).
  - `FR-FAC-004` **[MVP]**: Provide paginated faculty directory and department-scoped roster with assigned offerings summary.
  - `FR-FAC-005` **[MVP]**: Expose basic public-to-campus faculty info DTO (name, dept, designation, office contact) for Student/Parent views while protecting private personal fields.
  - `FR-FAC-006` **[Future]**: Integrate faculty profile seamlessly with `MOD-HR` appraisals, research publications, and teaching-load analytics.
- **User Actions**: Add/update faculty, transfer department, mark inactive/resigned, view own teaching profile, search directory.
- **Input / Output**: *Inputs*: faculty biodata, employee code, `departmentId`, specialization tags. *Outputs*: faculty record, status history, minimal campus DTO.
- **Business Rules**: Unique employee code per institution; resigning faculty prompts `MOD-IAM` offboarding (`WF-012`) and flags open course offerings needing reassignment.
- **Dependencies**: `MOD-IAM`, `MOD-DEPT`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PRINCIPAL` (`R`), `HOD` (`R` dept), `FACULTY` (`S` own), `STUDENT`/`PARENT` (`R` basic campus card), `LIBRARIAN`/`TRANSPORT_ADMIN` (`X`).
- **Error Scenarios**: Duplicate employee code, assigning inactive faculty to active offering, non-existent department.
- **Acceptance Criteria**: `AC-FAC-001` to `AC-FAC-002`.
- **MVP vs. Future**: Core teaching master in MVP; appraisals/research/leave in Future (`MOD-HR`).

---

### Module 6: Department Management (`MOD-DEPT` — Prefix: `DEPT` — **MVP**)

- **Module Objective**: Define institutional departments, map programs, and maintain effective-dated HOD appointments.
- **Business Purpose**: Anchor department-level authorization (`RLA-007`), faculty affiliation, curriculum ownership, and analytics grouping.
- **Primary Users**: `SUPER_ADMIN`, `COLLEGE_ADMIN`, `PRINCIPAL`, `HOD`.
- **Functional Requirements**:
  - `FR-DEPT-001` **[MVP]**: Create, update, and deactivate departments (code, name, short name, description, status).
  - `FR-DEPT-002` **[MVP]**: Manage effective-dated **HOD appointments** stored strictly by `MOD-IAM` user/principal ID (avoiding `MOD-DEPT` ↔ `MOD-FAC` cycle), ensuring audit history of past HODs.
  - `FR-DEPT-003` **[MVP]**: Associate departments with offered academic programs (read/referenced by `MOD-ACA` and `MOD-CRS`).
  - `FR-DEPT-004` **[MVP]**: Expose authoritative `isHodOfDepartment(userId, departmentId)` authorization predicate evaluated against active effective dates.
- **User Actions**: Create/edit department, assign/change HOD, deactivate empty department, list departments.
- **Input / Output**: *Inputs*: department metadata, HOD `userId`, effective start/end dates. *Outputs*: department DTO, HOD history, active-scope predicate.
- **Business Rules**: Department code unique per institution; cannot deactivate department containing active students/offerings without reassignment.
- **Dependencies**: `MOD-IAM`.
- **Permissions**: `SUPER_ADMIN`/`COLLEGE_ADMIN` (`F`), `HOD` (`R` scoped), other roles (`R` basic directory).
- **Error Scenarios**: Duplicate dept code, overlapping conflicting primary HOD dates, invalid deactivation of active dept.
- **Acceptance Criteria**: `AC-DEPT-001` to `AC-DEPT-002`.
- **MVP vs. Future**: Core structure in MVP; multi-campus/cost-center mapping in Future.

---

### Module 7: Academic Management (`MOD-ACA` — Prefix: `ACA` — **MVP**)

- **Module Objective**: Govern institution profile, academic sessions, degree programs, regulations/schemes, academic calendar, **holiday chart**, and configurable academic policies.
- **Business Purpose**: Provide consistent institutional context—powering the **Academic Session Selector** (`OBS-013`) and **Holiday Chart** (`OBS-016`) visible in the reference portal.
- **Primary Users**: `SUPER_ADMIN`, `COLLEGE_ADMIN`, `PRINCIPAL` (approval), all roles (read calendar/session/holidays).
- **Functional Requirements**:
  - `FR-ACA-001` **[MVP]**: Maintain institution metadata (single institution in MVP: name, code, address, contact info, timezone per `OQ-030`, currency code per `OQ-013`, logo reference).
  - `FR-ACA-002` **[MVP]**: Create and manage **academic sessions** (e.g., `2026-27 Odd`, start/end dates, status `PLANNED`/`ACTIVE`/`CLOSED`/`ARCHIVED`) powering the global **Academic Session Selector** (`OBS-013`).
  - `FR-ACA-003` **[MVP]**: Configure degree programs (e.g., `B.Tech`, `MBA` — fictional examples), owning department, duration/term count, and academic regulation/scheme version (`OQ-001`).
  - `FR-ACA-004` **[MVP]**: Maintain academic calendar milestones (term start/end, exam window, registration window, fee due guidance).
  - `FR-ACA-005` **[MVP]**: Manage the institutional **Holiday Chart** (`OBS-016`) with holiday date/range, name, type (public/academic/festival), and optional department/program applicability (`OQ-030`); exposed as dashboard widget and working-day lookup.
  - `FR-ACA-006` **[MVP]**: Store configurable **institution academic policy parameters** (default attendance shortage threshold, attendance edit window, weekly off-days, eligibility enforcement mode — `OQ-001`–`OQ-007`) so zero college rules are hard-coded.
- **User Actions**: Configure institution, create/activate/archive session, manage programs & schemes, publish holiday chart, update policy settings.
- **Input / Output**: *Inputs*: session dates, program metadata, holiday entries, policy parameters. *Outputs*: active session DTO, holiday list, policy reader API.
- **Business Rules**: Session start < end; archived sessions are read-only for routine edits; policy changes require versioned audit entries (cannot retroactively break already-locked results).
- **Dependencies**: `MOD-IAM`, `MOD-DEPT`.
- **Permissions**: `SUPER_ADMIN`/`COLLEGE_ADMIN` (`F`), `PRINCIPAL` (`R/A`), all other roles (`R`).
- **Error Scenarios**: Overlapping conflicting active default session, invalid date ranges, duplicate holiday entry, editing closed/archived session.
- **Acceptance Criteria**: `AC-ACA-001` to `AC-ACA-003`.
- **MVP vs. Future**: Full single-college academic foundation in MVP; multi-campus calendar overrides and accreditation outcome mapping (NBA/NAAC) in Future.

---

### Module 8: Course and Subject Management (`MOD-CRS` — Prefix: `CRS` — **MVP**)

- **Module Objective**: Maintain the subject catalog, curriculum mappings, per-session **course offerings**, and faculty teaching assignments.
- **Business Purpose**: Link academic curriculum cleanly to timetables, attendance sessions, and examinations (`OBS-001`, `OBS-002`).
- **Primary Users**: `COLLEGE_ADMIN`, `HOD` (dept authoring), `FACULTY` (assigned read), `STUDENT`/`PARENT` (enrolled read).
- **Functional Requirements**:
  - `FR-CRS-001` **[MVP]**: Maintain subject master catalog (unique code, title, category `CORE`/`ELECTIVE`/`LAB`/`PROJECT`, delivery type `THEORY`/`PRACTICAL`/`HYBRID`, credits, internal/external max marks metadata).
  - `FR-CRS-002` **[MVP]**: Map subjects to program + regulation/scheme + semester sequence with mandatory/elective flag.
  - `FR-CRS-003` **[MVP]**: Instantiate **Course Offerings** for a specific academic session, semester/term, and section/group (supporting shared electives across sections).
  - `FR-CRS-004` **[MVP]**: Assign one or more active **Faculty** members to a course offering (primary instructor, lab assistant/co-faculty) with effective date ranges.
  - `FR-CRS-005` **[MVP]**: Expose authoritative `isFacultyAssignedToOffering(userId, offeringId)` authorization predicate consumed by `MOD-ATT` and `MOD-EXAM`.
  - `FR-CRS-006` **[Release 2]**: Enforce course prerequisite/co-requisite rules and elective seat-capacity selection workflows.
- **User Actions**: Create/edit subject, map curriculum, create session offerings, assign/reassign faculty, view syllabus summary.
- **Input / Output**: *Inputs*: subject metadata, credit weights, offering binding, `facultyId`. *Outputs*: catalog entries, offering DTO, faculty assignment scope predicate.
- **Business Rules**: Subject code unique within institution/scheme; changing credits cannot mutate locked exam/result snapshots; inactive faculty cannot be newly assigned.
- **Dependencies**: `MOD-DEPT`, `MOD-ACA`, `MOD-FAC`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `HOD` (`W` dept), `FACULTY` (`R` assigned), `STUDENT`/`PARENT` (`R` enrolled), `PLACEMENT_OFFICER` (`R` catalog).
- **Error Scenarios**: Duplicate subject code, faculty reassignment mid-term without audit reason, invalid marks weight sum.
- **Acceptance Criteria**: `AC-CRS-001` to `AC-CRS-002`.
- **MVP vs. Future**: Catalog, offerings, faculty assignments in MVP; prerequisites/CBCS bidding in Release 2.

---

### Module 9: Semester and Section Management (`MOD-SEM` — Prefix: `SEM` — **MVP**)

- **Module Objective**: Manage cohorts/batches, semesters/terms, sections, student section placement, course registrations, and promotion/detention transitions.
- **Business Purpose**: Define the exact student roster for every class, timetable, fee invoice batch, and exam sitting.
- **Primary Users**: `COLLEGE_ADMIN`, `HOD` (dept workflow), `FACULTY` (roster read), `STUDENT`/`PARENT` (own/ward enrollment read), `ACCOUNTANT` (enrollment read).
- **Functional Requirements**:
  - `FR-SEM-001` **[MVP]**: Create batches/cohorts (e.g., `2026-2030`) and semester/term instances linked to academic sessions and programs.
  - `FR-SEM-002` **[MVP]**: Define sections/divisions (e.g., `Sec A`, `Sec B`) with configurable student capacity limits and optional class-coordinator faculty ID.
  - `FR-SEM-003` **[MVP]**: Enroll students individually or in bulk into a semester/section and register them to corresponding mandatory/elective **course offerings** (preventing duplicate active enrollment in same term).
  - `FR-SEM-004` **[MVP]**: Execute **section transfers** and **semester promotion/detention** workflows consuming verified standing summary from `MOD-RES` (via acyclic port/event — see [module-dependency-matrix.md](../architecture/module-dependency-matrix.md)) with full history preservation.
  - `FR-SEM-005` **[Release 2]**: Provide automated balanced section splitting and self-service elective registration windows with seat caps.
- **User Actions**: Create batch/term/section, assign students, transfer section, run promotion preview & confirm, view enrolled courses.
- **Input / Output**: *Inputs*: batch/section definitions, `studentIds`, `offeringIds`, promotion action. *Outputs*: active roster lists, enrollment history, promotion audit log.
- **Business Rules**: Cannot exceed section capacity without authorized override; student cannot hold two active primary sections in the same program+term; past term enrollments remain immutable history.
- **Dependencies**: `MOD-ACA`, `MOD-CRS`, `MOD-STD` (plus decoupled standing port from `MOD-RES`).
- **Permissions**: `COLLEGE_ADMIN` (`F`), `HOD` (`W/A` dept), `FACULTY` (`R` assigned), `STUDENT` (`S`), `PARENT` (`C`), `ACCOUNTANT` (`R` enrollment).
- **Error Scenarios**: Capacity exceeded, duplicate student enrollment, promoting student with unresolved academic hold without override reason.
- **Acceptance Criteria**: `AC-SEM-001` to `AC-SEM-002`.
- **MVP vs. Future**: Manual/bulk enrollment & promotion in MVP; automated balancing & CBCS self-bidding in Release 2.

---

### Module 10: Timetable Management (`MOD-TT` — Prefix: `TT` — **MVP**)

- **Module Objective**: Author conflict-free weekly teaching timetables, manage rooms and period slots, support temporary substitutions, and power **Today's Timetable** (`OBS-012`).
- **Business Purpose**: Give students, parents, and faculty accurate daily schedules while eliminating room and faculty double-booking.
- **Primary Users**: `COLLEGE_ADMIN`, `HOD` (dept scheduling/approval), `FACULTY`, `STUDENT`, `PARENT`.
- **Functional Requirements**:
  - `FR-TT-001` **[MVP]**: Configure institutional bell/period time slots (label, start/end time, working day pattern per `OQ-030`) and classroom/lab registry (code, capacity, type).
  - `FR-TT-002` **[MVP]**: Create and update weekly timetable entries mapping `(session, section, day, timeSlot, courseOffering, faculty, room)`.
  - `FR-TT-003` **[MVP]**: Detect and block hard scheduling **clashes** in real time: same faculty double-booked, same room double-booked, or same section double-booked at overlapping time (unless explicitly flagged combined lecture/lab group).
  - `FR-TT-004` **[MVP]**: Support dated **schedule overrides** (cancelled class, rescheduled extra class, substitute faculty) and automatic reflection of `MOD-ACA` **holiday chart** closures.
  - `FR-TT-005` **[MVP]**: Support timetable versioning (`DRAFT` → `PUBLISHED` → `SUPERSEDED`) with effective dates so mid-semester revisions do not corrupt past attendance references.
  - `FR-TT-006` **[MVP]**: Expose **Today's Timetable** (`OBS-012`) and weekly grid views tailored for `STUDENT` (enrolled section/electives), `PARENT` (selected ward), and `FACULTY` (assigned classes, highlighting substitutions/holidays).
- **User Actions**: Configure slots/rooms, build/publish timetable, resolve clashes, post substitute/cancellation, view daily/weekly timetable.
- **Input / Output**: *Inputs*: slot defs, room defs, weekly entries, override date/reason. *Outputs*: clash report, published grid, Today's Timetable DTO.
- **Business Rules**: End time > start time; published timetables versioned on change; overrides trigger targeted `MOD-COM` alert when enabled.
- **Dependencies**: `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-FAC`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `HOD` (`W/A` dept), `FACULTY`/`STUDENT`/`PARENT` (`R` scoped).
- **Error Scenarios**: Faculty/room/section clash (`409 Conflict`), room capacity < section strength warning, scheduling on weekly off-day without override flag.
- **Acceptance Criteria**: `AC-TT-001` to `AC-TT-003`.
- **MVP vs. Future**: Manual grid + clash detection + Today's Timetable in MVP; automated constraint-based timetable generator in Future.

---

### Module 11: Attendance Management (`MOD-ATT` — Prefix: `ATT` — **MVP**)

- **Module Objective**: Capture accurate lecture/session attendance, enforce configurable edit windows and override approvals, calculate percentages, and alert stakeholders of shortages.
- **Business Purpose**: Ensure timely academic compliance monitoring for faculty, HODs, students, and parents (`WF-003`).
- **Primary Users**: `FACULTY`, `HOD`, `COLLEGE_ADMIN`, `PRINCIPAL` (oversight/approval), `STUDENT`, `PARENT`.
- **Functional Requirements**:
  - `FR-ATT-001` **[MVP]**: Open an attendance session linked to an assigned course offering, section, date, and timetable slot (or authorized ad-hoc/extra class), pre-loading active enrolled students from `MOD-SEM`.
  - `FR-ATT-002` **[MVP]**: Record attendance status per student using institution-configured status codes (e.g., `PRESENT`, `ABSENT`, `LATE`, `EXCUSED`/`ON_DUTY`, `MEDICAL` — `OQ-002`) with optional delivered-topic note, saving atomically.
  - `FR-ATT-003` **[MVP]**: Prevent duplicate session submission for the same `(offering, section, date, timeSlot)` unless explicitly marked extra/combined session; warn on `MOD-ACA` declared holidays.
  - `FR-ATT-004` **[MVP]**: Enforce a configurable **faculty edit window** (`RLA-006`, `OQ-002`); edits within window require audit reason and preserve prior value history.
  - `FR-ATT-005` **[MVP]**: Provide post-lock **override request & approval workflow** (`FACULTY` submits reason → `HOD`/`COLLEGE_ADMIN` approves/rejects within scope) with immutable audit trail.
  - `FR-ATT-006` **[MVP]**: Compute overall and subject-wise attendance summaries/percentages (respecting configured `LATE`/`ON_DUTY`/`MEDICAL` denominator policy — `OQ-002`) for `STUDENT` (self) and verified `PARENT` (ward), highlighting shortage alerts.
  - `FR-ATT-007` **[MVP]**: Provide HOD/Admin/Principal attendance shortage lists, faculty pending-marking compliance view, baseline CSV/PDF register export, and shortage alert event feed to `MOD-COM`.
  - `FR-ATT-008` **[Future]**: Support optional ingestion adapters for biometric/RFID/QR classroom check-in devices (retaining manual faculty verification control).
- **User Actions**: Mark/submit attendance, edit within window, request/approve override, view summaries/shortages, export register.
- **Input / Output**: *Inputs*: session metadata, per-student statuses, edit/override reason. *Outputs*: saved session confirmation, summary %, shortage flags, CSV/PDF register.
- **Business Rules**: Strictly enforces `RLA-005` (assigned offering only), `RLA-006` (edit window), `RLA-007` (HOD dept scope); historical summaries match immutable ledger of attendance sessions.
- **Dependencies**: `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-FAC`, `MOD-TT` (optional for extra class); emits events to `MOD-COM`.
- **Permissions**: `FACULTY` (`W` assigned), `HOD` (`R/A` dept), `COLLEGE_ADMIN` (`W/A` override), `PRINCIPAL` (`R/A`), `STUDENT` (`S` read), `PARENT` (`C` read).
- **Error Scenarios**: Unassigned offering (`403`), duplicate slot (`409`), edit window expired (`409`), marking future date beyond policy, inactive student included.
- **Acceptance Criteria**: `AC-ATT-001` to `AC-ATT-005`.
- **MVP vs. Future**: Complete manual/web attendance + overrides + alerts + exports in MVP; hardware biometric/QR adapters in Future (`FR-ATT-008`).

---

### Module 12: Fees Management (`MOD-FEE` — Prefix: `FEE` — **MVP**)

- **Module Objective**: Define fee structures, generate student invoices/demands, manage concessions/scholarships, track immutable student fee ledgers, and accept campus charge feeds.
- **Business Purpose**: Eliminate manual fee spreadsheets and provide authoritative, transparent dues tracking for accountants, students, and parents (`OBS-003`).
- **Primary Users**: `ACCOUNTANT`, `PRINCIPAL`/`COLLEGE_ADMIN` (waiver approval), `STUDENT`, `PARENT`, R2 modules (`LIB`/`HST`/`TRN` charge feed).
- **Functional Requirements**:
  - `FR-FEE-001` **[MVP]**: Configure **fee heads** (tuition, exam, lab, caution deposit, library fine, hostel, transport, misc.) with refundable/optional/tax-metadata flags (`OQ-013`).
  - `FR-FEE-002` **[MVP]**: Configure **fee structures** scoped by academic session, program, semester/year, and optional student category/quota (`ASM-008`), supporting versioned effective dates.
  - `FR-FEE-003` **[MVP]**: Support individual and **batch invoice/demand generation** with dry-run preview, due dates, and strict **idempotency** so re-running never double-bills the same student/session/structure.
  - `FR-FEE-004` **[MVP]**: Apply configurable **late-fee rules** (flat/percentage/slab/capped — policy TBD per `OQ-010`) as separate transparent ledger lines rather than silently altering base invoice amount.
  - `FR-FEE-005` **[MVP]**: Manage **concessions, scholarships, and waivers** with supporting reason/document metadata and configurable **maker-checker approval** (`ACCOUNTANT` requests → `PRINCIPAL`/`COLLEGE_ADMIN` approves above threshold — `OQ-011`).
  - `FR-FEE-006` **[MVP]**: Maintain an **immutable append-only student fee ledger** (debits: invoices/fines/late-fees; credits: payments/concessions/reversals) providing itemized dues breakdown for `STUDENT` (self) and verified `PARENT` (ward), separating current-session vs. carried-forward arrears.
  - `FR-FEE-007` **[MVP]**: Expose an idempotent one-way **external charge-feed command** (`source_module`, `source_ref_id`, `studentId`, `feeHead`, `amount`) for Release 2 `MOD-LIB`, `MOD-HST`, and `MOD-TRN`, plus `MOD-PAY` payment-credit posting command.
  - `FR-FEE-008` **[MVP]**: Provide aged outstanding/defaulter reports, fee collection summary exports (CSV/PDF), and due-reminder event triggers to `MOD-COM`. *(External Tally/GL accounting export packs planned for Release 2.)*
- **User Actions**: Manage heads/structures, preview & generate invoices, grant/approve concessions, view ledger/arrears, export defaulters, send reminders.
- **Input / Output**: *Inputs*: head/structure definitions, batch target scope, concession request, idempotency keys. *Outputs*: invoice numbers, line items, live authoritative balance, defaulter CSV/PDF.
- **Business Rules**: Never hard-delete invoices or ledger entries (adjust via credit note/reversal); precision decimal arithmetic (no floating point rounding bugs!); currency configurable (`OQ-013`).
- **Dependencies**: `MOD-ACA`, `MOD-STD`, `MOD-SEM`; emits events to `MOD-COM`.
- **Permissions**: `ACCOUNTANT` (`F`), `PRINCIPAL`/`COLLEGE_ADMIN` (`R/A` policy/waiver), `STUDENT` (`S` read), `PARENT` (`C` read), `LIB`/`HST`/`TRN` (`X` append charge only).
- **Error Scenarios**: Duplicate batch billing (blocked idempotently), concession exceeding invoice balance, negative line amount, unauthorized self-approval of high-value waiver.
- **Acceptance Criteria**: `AC-FEE-001` to `AC-FEE-004`.
- **MVP vs. Future**: Full ledger, batch billing, concessions, charge-feed contract, defaulter exports in MVP; dynamic installment planner & external accounting GL export in Release 2.

---

### Module 13: Payment Management (`MOD-PAY` — Prefix: `PAY` — **MVP**)

- **Module Objective**: Safely process offline and online fee payments, verify gateway webhooks, generate immutable numbered receipts, reconcile settlements, and govern refunds.
- **Business Purpose**: Protect institutional revenue with zero duplicate credits, tamper-evident receipts, and clear auditability (`WF-004`, `RISK-003`).
- **Primary Users**: `ACCOUNTANT`, `STUDENT`, `PARENT` *(if enabled per `OQ-009`)*, `PRINCIPAL`/`COLLEGE_ADMIN` (refund approval).
- **Functional Requirements**:
  - `FR-PAY-001` **[MVP]**: Record **offline/manual payments** (cash, DD, cheque, NEFT/RTGS, UPI reference) capturing bank/instrument details, date, attachment proof, and optional maker-checker verification (`OQ-011`).
  - `FR-PAY-002` **[MVP]**: Provide a **provider-agnostic online payment gateway boundary** creating signed checkout intents (amount validated against authoritative `MOD-FEE` balance; partial/installment rule per `OQ-010`) without holding DB transactions open during external HTTP calls.
  - `FR-PAY-003` **[MVP]**: Process **gateway webhooks/callbacks** with cryptographic signature verification, timestamp/replay checks, and strict **idempotency**; browser redirects alone **never** mark invoices paid.
  - `FR-PAY-004` **[MVP]**: Generate **immutable, uniquely numbered payment receipts** (sequence rules per `OQ-012`) recording payer identity (e.g., Parent on behalf of Student), line-item allocations, payment mode/ref, timestamp, and downloadable PDF receipt.
  - `FR-PAY-005` **[MVP]**: Track non-happy payment states (`INITIATED`, `PENDING_RECONCILIATION`, `FAILED`, `EXPIRED`, `CANCELLED`) with safe retry and server-side gateway status inquiry.
  - `FR-PAY-006` **[MVP]**: Support **settlement reconciliation** matching ERP settled payments against bank/gateway statement imports, flagging amount/reference mismatches for Accountant resolution.
  - `FR-PAY-007` **[MVP]**: Support controlled **refund & reversal workflow** (`ACCOUNTANT` initiates with reason → `PRINCIPAL`/`COLLEGE_ADMIN` approves per `OQ-011`) posting reversal entries to `MOD-FEE` while retaining original receipt permanently marked `REVERSED`/`REFUNDED`.
  - `FR-PAY-008` **[Release 2]**: Support multi-gateway routing/failover, automated scheduled settlement-file ingestion, and refund-gateway API automation.
- **User Actions**: Pay online, record offline payment, verify/reconcile settlement, download receipt, request/approve refund, inspect failed/pending queue.
- **Input / Output**: *Inputs*: `invoiceId`, amount, mode, external ref, gateway webhook payload, idempotency key, refund reason. *Outputs*: payment state, receipt number & PDF, reconciliation exceptions.
- **Business Rules**: Decimal exact arithmetic; payment amount cannot exceed collectible due unless institution configures advance/excess credit policy (`OQ-010`); receipt numbering adheres to legal audit policy (`OQ-012`).
- **Dependencies**: `MOD-FEE`, `MOD-STD`; emits receipt/failure events to `MOD-COM`.
- **Permissions**: `ACCOUNTANT` (`F`), `STUDENT` (`S` pay/read own receipts), `PARENT` (`C*` pay pending `OQ-009`, read ward receipts), `PRINCIPAL`/`COLLEGE_ADMIN` (`R/A` refund).
- **Error Scenarios**: Forged/invalid webhook signature (`401`/`400` + security audit), duplicate webhook (idempotent `200` no double credit), gateway timeout (`PENDING_RECONCILIATION`), refund > paid amount, concurrent double-pay exceeding due.
- **Acceptance Criteria**: `AC-PAY-001` to `AC-PAY-005`.
- **MVP vs. Future**: Offline + single-gateway abstraction + webhooks + receipts + reconciliation + refund workflow in MVP; multi-gateway routing in Release 2.

---

### Module 14: Examination Management (`MOD-EXAM` — Prefix: `EXAM` — **MVP**)

- **Module Objective**: Plan exam sessions, verify student eligibility, issue hall tickets, capture internal/external marks securely, moderate, and freeze marks prior to result computation.
- **Business Purpose**: Ensure fair, transparent, tamper-resistant examination administration (`WF-005`).
- **Primary Users**: `COLLEGE_ADMIN` / Exam Cell (`OQ-004`), `PRINCIPAL` (approval/override), `HOD` (dept review), `FACULTY` (authorized marks entry), `STUDENT`/`PARENT` (schedule/hall ticket).
- **Functional Requirements**:
  - `FR-EXAM-001` **[MVP]**: Create exam sessions (mid-term, internal, practical, end-term, supplementary — configurable types) bound to academic session, program, and term, with status lifecycle (`DRAFT` → `SCHEDULED` → `MARKS_OPEN` → `LOCKED` → `COMPLETED`).
  - `FR-EXAM-002` **[MVP]**: Configure assessment components and max/passing mark weightages per offering (e.g., theory internal, end-term, practical, quiz — aligned with `MOD-CRS`).
  - `FR-EXAM-003` **[MVP]**: Publish exam timetable/schedules (date, time window, room/lab, course offering) checking section conflicts and surfacing student/parent exam schedule views.
  - `FR-EXAM-004` **[MVP]**: Evaluate and snapshot **exam eligibility** per student using `MOD-ATT` attendance % and `MOD-FEE` clearance flags under configurable policy modes (`HARD_BLOCK`, `WARN_ONLY`, `ALLOW_WITH_OVERRIDE` — `OQ-006`, `OQ-007`), issuing **hall tickets/admit cards** only to eligible/approved students.
  - `FR-EXAM-005` **[MVP]**: Enable authorized **marks entry** (`FACULTY` scoped to assigned offerings via `RLA-005`; Exam Cell scoped per `OQ-004`) supporting draft save, numeric bounds validation, `ABSENT`, and `MALPRACTICE` flags.
  - `FR-EXAM-006` **[MVP]**: Support **review and moderation** (`HOD` / Exam Cell) capturing before/after values, moderator identity, timestamp, and mandatory reason code.
  - `FR-EXAM-007` **[MVP]**: Execute **marks freeze/lock** preventing further standard edits (`RLA-011`) and producing an immutable verified marks snapshot consumed by `MOD-RES`, plus basic tabulation sheet export.
  - `FR-EXAM-008` **[Release 2]**: Provide automated exam-hall seating plans, invigilator duty rosters, and anonymous/masked answer-script coding support.
- **User Actions**: Configure exam/components, publish schedule, run eligibility check, grant override, generate hall tickets, enter/submit marks, moderate, lock marks, export tabulation.
- **Input / Output**: *Inputs*: exam definitions, schedules, eligibility override reason, marks/flags, lock command. *Outputs*: eligibility snapshot, hall ticket PDF, marks sheet, locked snapshot.
- **Business Rules**: Marks `0 <= score <= component.maxMarks`; `ABSENT` distinct from numeric `0`; locked marks immutable outside formal unlock/revaluation process (`PRINCIPAL`/Exam Controller audited).
- **Dependencies**: `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-ATT` (read), `MOD-FEE` (read); feeds `MOD-RES`; alerts via `MOD-COM`.
- **Permissions**: `COLLEGE_ADMIN`/Exam Cell (`F` per `OQ-004`), `PRINCIPAL` (`R/A`), `HOD` (`R/A` dept), `FACULTY` (`W` assigned marks), `STUDENT` (`S` sched/HT), `PARENT` (`C` sched).
- **Error Scenarios**: Marks > max score, entering marks for unassigned offering (`403`), locking with missing mandatory student marks (warning/blocking), generating hall ticket for ineligible student in `HARD_BLOCK` mode.
- **Acceptance Criteria**: `AC-EXAM-001` to `AC-EXAM-004`.
- **MVP vs. Future**: Full scheduling, eligibility, hall tickets, marks, moderation, lock in MVP; seating/invigilation/masked coding in Release 2.

---

### Module 15: Result Management (`MOD-RES` — Prefix: `RES` — **MVP**)

- **Module Objective**: Compute grades, SGPA/CGPA, and backlog summaries from locked marks, govern publication approvals, serve burst-safe published results, and preserve revision history.
- **Business Purpose**: Deliver accurate, immutable, auditable academic results to students, parents, and downstream modules (`WF-005`).
- **Primary Users**: Exam Cell/`COLLEGE_ADMIN`, `PRINCIPAL` (publication approval), `HOD`, `FACULTY` (assigned read), `STUDENT`, `PARENT`, `PLACEMENT_OFFICER` (R2 eligibility summary).
- **Functional Requirements**:
  - `FR-RES-001` **[MVP]**: Configure versioned **grading schemes** (percentage bands, letter grades, grade points, rounding rules, pass/fail/grace thresholds, SGPA/CGPA formula — `OQ-003`).
  - `FR-RES-002` **[MVP]**: Compute **draft results** deterministically from `MOD-EXAM` locked snapshots (course grade, credits earned, SGPA, cumulative CGPA, active backlog/KT count, pass/fail/ATKT status).
  - `FR-RES-003` **[MVP]**: Support **result withholding** per student/exam with mandatory documented reason (e.g., pending malpractice inquiry or legal policy per `OQ-007`).
  - `FR-RES-004` **[MVP]**: Require formal **review & approval** (`PRINCIPAL` / Exam Controller per `OQ-004`) before transitioning results from `DRAFT` → `APPROVED` → `PUBLISHED`.
  - `FR-RES-005` **[MVP]**: Publish **immutable, pre-computed result snapshots** optimized for read-heavy burst traffic (cache-ready; never runs live joins on `MOD-EXAM` draft tables on result day) and trigger async `MOD-COM` publication alerts.
  - `FR-RES-006` **[MVP]**: Serve published results strictly per `RLA-012` (`STUDENT` self, `PARENT` verified ward only) with **provisional marksheet/grade-card PDF** export, and expose verified CGPA/backlog summary port to `MOD-SEM` & `MOD-PLC`.
  - `FR-RES-007` **[Release 2]**: Support **revaluation/revision workflow** creating versioned result revisions (`v2`, preserving `v1` history per `OQ-031`), supplementary merge views, and verification-QR marksheets.
- **User Actions**: Configure grading scheme, run calculation, inspect anomalies, withhold/release student result, approve & publish, view/download marksheet, initiate revision (R2).
- **Input / Output**: *Inputs*: grading scheme, locked marks snapshot, approval action, withhold reason. *Outputs*: draft/published result snapshot, SGPA/CGPA summary DTO, provisional PDF marksheet.
- **Business Rules**: `STUDENT`/`PARENT` never see `DRAFT` or `WITHHELD` marks; published results cannot be silently overwritten (`DEC-007`); scheme changes never alter previously published historical snapshots.
- **Dependencies**: `MOD-EXAM`, `MOD-ACA`, `MOD-SEM`; notifies `MOD-COM`; consumed by `MOD-PLC` (R2) and `MOD-RPT` (R2).
- **Permissions**: `PRINCIPAL` (`R/A` publish), `COLLEGE_ADMIN`/Exam Cell (`W` per `OQ-004`), `HOD` (`R` dept), `FACULTY` (`R` assigned), `STUDENT` (`S` pub), `PARENT` (`C` pub), `PLACEMENT_OFFICER` (`X` CGPA/backlog).
- **Error Scenarios**: Computing from unlocked marks (`409`), publishing unapproved pack (`403`), student accessing draft/withheld result (`403`/`404`), grade scheme gap leaving score unmapped.
- **Acceptance Criteria**: `AC-RES-001` to `AC-RES-004`.
- **MVP vs. Future**: Full grading, approval, burst-ready publication, provisional PDF in MVP; revaluation fee workflow & QR-verified degrees in Release 2.

---

### Module 16: Library Management (`MOD-LIB` — Prefix: `LIB` — **Release 2**)

- **Module Objective**: Manage library catalog, physical copies, circulation (issue/return/renew/reserve), and overdue/loss fines integrated with `MOD-FEE` (`OBS-008`).
- **Business Purpose**: Replace disconnected manual library registers and link unpaid library fines seamlessly to unified student dues.
- **Primary Users**: `LIBRARIAN`, `STUDENT`, `PARENT` (ward read), `FACULTY` (borrower).
- **Functional Requirements**:
  - `FR-LIB-001` **[Release 2]**: Manage bibliographic catalog (title, author, ISBN, publisher, edition, subject/category) and searchable OPAC view for campus users.
  - `FR-LIB-002` **[Release 2]**: Track individual **physical copies** (accession number, barcode, rack/shelf, condition, status `AVAILABLE`/`ISSUED`/`RESERVED`/`DAMAGED`/`LOST`).
  - `FR-LIB-003` **[Release 2]**: Execute **issue, return, and renewal** transactions enforcing configurable borrowing limits, loan durations, and renewal caps per borrower type (`OQ-017`).
  - `FR-LIB-004` **[Release 2]**: Support **book reservations/holds** queue notifying next borrower via `MOD-COM` when copy returns.
  - `FR-LIB-005` **[Release 2]**: Calculate overdue/damage/loss fines (configurable holiday-chart exclusion per `OQ-017`) and post charges idempotently to `MOD-FEE` ledger.
  - `FR-LIB-006` **[Release 2]**: Provide overdue tracking, inventory audit reports, borrower clearance status summary, and `STUDENT`/`PARENT` borrowed-books view.
- **User Actions**: Add title/copy, search catalog, issue/return/renew, reserve, mark lost/damaged, run overdue report.
- **Input / Output**: *Inputs*: ISBN/title metadata, accession barcode, borrower ID. *Outputs*: circulation receipt, due date, fine charge ref, clearance summary.
- **Business Rules**: Cannot issue non-`AVAILABLE` copy (concurrency-safe lock); unpaid-loss block configurable; no separate untracked cash drawer bypassing `MOD-FEE`.
- **Dependencies**: `MOD-STD`, `MOD-FAC` (minimal borrower DTO); feeds `MOD-FEE` & `MOD-COM`.
- **Permissions**: `LIBRARIAN` (`F`), `STUDENT`/`FACULTY` (`S` borrow/read), `PARENT` (`C` read), `PRINCIPAL`/`COLLEGE_ADMIN`/`HOD` (`R`).
- **Error Scenarios**: Concurrent double-issue of same copy (`409`), borrow limit exceeded, renewing reserved book, borrower inactive/withdrawn.
- **Acceptance Criteria**: `AC-LIB-001` to `AC-LIB-002`.
- **MVP vs. Future**: Entire module scheduled in **Release 2** (not MVP).

---

### Module 17: Hostel Management (`MOD-HST` — Prefix: `HST` — **Release 2**)

- **Module Objective**: Manage hostel blocks, rooms, bed inventory, resident allocations/transfers/checkouts, complaints, and fee triggers (`OBS-006`).
- **Business Purpose**: Prevent bed double-booking and synchronize room/mess charges with student fee accounts.
- **Primary Users**: `HOSTEL_ADMIN`, `COLLEGE_ADMIN` (policy/approval), `STUDENT`, `PARENT` (ward read), `ACCOUNTANT` (fee read).
- **Functional Requirements**:
  - `FR-HST-001` **[Release 2]**: Configure hostel blocks, floors, rooms, room types, capacity, amenities, and individual bed slots (including eligibility rules per `OQ-017`).
  - `FR-HST-002` **[Release 2]**: Manage student hostel applications and concurrency-safe **bed allocation** ensuring a bed cannot be double-booked.
  - `FR-HST-003` **[Release 2]**: Process **room transfers** and **checkouts** with inspection checklist, damage assessment, and atomic release of bed status.
  - `FR-HST-004` **[Release 2]**: Post room/mess/damage fee demands idempotently into `MOD-FEE` (with prorated adjustment option per `OQ-017`).
  - `FR-HST-005` **[Release 2]**: Log hostel **maintenance/complaint tickets** and optional daily hostel roll-call attendance (`OQ-005` for warden login decision).
  - `FR-HST-006` **[Release 2]**: Provide occupancy dashboard, resident contact/emergency directory (via `MOD-PAR` summary), and `STUDENT`/`PARENT` hostel status view.
- **User Actions**: Configure blocks/beds, allocate/transfer/checkout student, log complaint, mark roll-call, export occupancy.
- **Input / Output**: *Inputs*: block/room/bed defs, `studentId`, allocation dates, checkout notes. *Outputs*: bed assignment, fee charge ref, occupancy stats.
- **Business Rules**: One active bed per student; bed capacity enforced atomically; checkout links clearance check.
- **Dependencies**: `MOD-STD`, `MOD-PAR` (emergency contact DTO); feeds `MOD-FEE` & `MOD-COM`.
- **Permissions**: `HOSTEL_ADMIN` (`F`), `COLLEGE_ADMIN` (`R/A`), `ACCOUNTANT` (`R` fee), `STUDENT` (`S` read/req), `PARENT` (`C` read).
- **Error Scenarios**: Concurrent double-booking (`409`), room under maintenance, policy mismatch (block rule).
- **Acceptance Criteria**: `AC-HST-001` to `AC-HST-002`.
- **MVP vs. Future**: Entire module scheduled in **Release 2** (not MVP).

---

### Module 18: Transportation Management (`MOD-TRN` — Prefix: `TRN` — **Release 2**)

- **Module Objective**: Manage college bus routes, stops, vehicles, drivers, seat capacities, commuter passes, and transport fee triggers (`OBS-007`).
- **Business Purpose**: Prevent vehicle overcrowding and automate stop-wise transport billing and route-delay alerts.
- **Primary Users**: `TRANSPORT_ADMIN`, `COLLEGE_ADMIN`, `STUDENT`, `PARENT` (ward read), `FACULTY` (optional pass), `ACCOUNTANT` (fee read).
- **Functional Requirements**:
  - `FR-TRN-001` **[Release 2]**: Manage vehicles (registration, seating capacity, insurance/fitness/permit compliance expiry dates) and driver records (license expiry, contact — `OQ-005`).
  - `FR-TRN-002` **[Release 2]**: Configure **routes**, ordered **pickup/drop stops**, schedule timings, and stop-wise fee slabs (`OQ-017`).
  - `FR-TRN-003` **[Release 2]**: Allocate/renew/cancel student & staff **transport passes** enforcing vehicle seat capacity (`allocated < capacity`).
  - `FR-TRN-004` **[Release 2]**: Post term transport fees idempotently to `MOD-FEE` for student pass holders (staff billing per `OQ-017`).
  - `FR-TRN-005` **[Release 2]**: Send targeted **route delay/change alerts** via `MOD-COM` to active pass holders of the affected route only.
  - `FR-TRN-006` **[Release 2]**: Provide route occupancy reports, expiring compliance alerts, and `STUDENT`/`PARENT` bus-pass view.
- **User Actions**: Manage fleet/drivers/routes/stops, issue/cancel pass, push route alert, monitor compliance expiry.
- **Input / Output**: *Inputs*: vehicle/driver/route/stop data, commuter ID, stop ID. *Outputs*: pass ID, seat utilization, fee charge ref, alerts.
- **Business Rules**: Cannot assign pass beyond vehicle capacity without admin override; expired vehicle compliance flags warning before route assignment.
- **Dependencies**: `MOD-STD`, `MOD-FAC` (minimal commuter DTO); feeds `MOD-FEE` & `MOD-COM`.
- **Permissions**: `TRANSPORT_ADMIN` (`F`), `COLLEGE_ADMIN` (`R/A`), `ACCOUNTANT` (`R` fee), `STUDENT`/`FACULTY` (`S`), `PARENT` (`C` read).
- **Error Scenarios**: Route/vehicle full (`409`), inactive student pass attempt, missing stop-fee slab.
- **Acceptance Criteria**: `AC-TRN-001` to `AC-TRN-002`.
- **MVP vs. Future**: Entire module scheduled in **Release 2** (not MVP); live GPS tracking out of scope.

---

### Module 19: Training and Placement (`MOD-PLC` — Prefix: `PLC` — **Release 2**)

- **Module Objective**: Manage recruiting companies, placement drives, eligibility evaluation, student applications, shortlists, interviews, and offers (`OBS-005`).
- **Business Purpose**: Replace error-prone spreadsheet screening with fair, transparent, verified eligibility checks backed by `MOD-RES`.
- **Primary Users**: `PLACEMENT_OFFICER`, `STUDENT`, `PARENT` (ward read), `HOD`/`PRINCIPAL` (stats read).
- **Functional Requirements**:
  - `FR-PLC-001` **[Release 2]**: Maintain recruiting company directory (name, industry, HR contacts, visit history, notes).
  - `FR-PLC-002` **[Release 2]**: Create **placement drives** (job title, JD/attachments, package/stipend notes, work location, drive date, application deadline, interview rounds).
  - `FR-PLC-003` **[Release 2]**: Define configurable **eligibility criteria** (allowed departments/batches, min CGPA, max active backlogs, optional "one-offer / dream-company" rule per `OQ-017`).
  - `FR-PLC-004` **[Release 2]**: Evaluate student eligibility read-only against `MOD-STD` and `MOD-RES` summary DTOs (never exposing raw fee disputes/private docs per `RLA-010`) and notify eligible students via `MOD-COM`.
  - `FR-PLC-005` **[Release 2]**: Enable eligible students to **opt-in / apply** (with resume attachment metadata) before deadline (unique per student+drive); show transparent unmet-criteria reasons to ineligible students without exposing peers.
  - `FR-PLC-006` **[Release 2]**: Manage candidate progression (`APPLIED` → `SHORTLISTED` → `INTERVIEW` → `OFFERED` / `ACCEPTED` / `DECLINED` / `REJECTED`) and export recruiter shortlist CSV.
  - `FR-PLC-007` **[Release 2]**: Provide placement statistics (department-wise placed %, offers count, unique students placed) and `STUDENT`/`PARENT` placement summary view.
- **User Actions**: Add company, create/publish drive, preview eligible pool, apply/withdraw before deadline, shortlist, record offers, view stats.
- **Input / Output**: *Inputs*: company/drive fields, eligibility rule set, resume metadata, round outcome. *Outputs*: eligibility flag + reason, application status, offer stats.
- **Business Rules**: Deadline enforced server-side; duplicate applications prevented; one-offer policy configurable; student resume stored securely (never public URL).
- **Dependencies**: `MOD-STD`, `MOD-RES` (CGPA/backlog DTO), `MOD-ACA`; notifies `MOD-COM`.
- **Permissions**: `PLACEMENT_OFFICER` (`F`), `STUDENT` (`S` apply), `PARENT` (`C` read), `HOD` (`R` dept stats), `PRINCIPAL`/`COLLEGE_ADMIN` (`R`).
- **Error Scenarios**: Ineligible apply (`403`/`422`), post-deadline apply (`409`), duplicate apply (`409`), missing placement opt-in consent.
- **Acceptance Criteria**: `AC-PLC-001` to `AC-PLC-003`.
- **MVP vs. Future**: Entire module scheduled in **Release 2** (not MVP); external recruiter self-service portal out of scope.

---

### Module 20: Communication and Notifications (`MOD-COM` — Prefix: `COM` — **MVP Core / R2 Omnichannel**)

- **Module Objective**: Deliver targeted institutional news, notices, circulars (`OBS-015`), holiday announcements (`OBS-016`), and cross-module event notifications (`OBS-011`).
- **Business Purpose**: Ensure timely, auditable, non-blocking communication across all roles without losing critical notices on paper boards.
- **Primary Users**: All 12 roles (receive targeted feed); `COLLEGE_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY`, Ops roles (publish within authorized scope).
- **Functional Requirements**:
  - `FR-COM-001` **[MVP]**: Create, edit (draft), publish, schedule-expire, and retract **news, notices, circulars, and holiday announcements** (`OBS-015`, `OBS-016`) with title, body, category, and optional secure attachments (`OQ-029`).
  - `FR-COM-002` **[MVP]**: Support **targeted audience scoping** (institution-wide, by role, department, program, semester/section, route, or explicit recipients) enforced strictly by author's role scope (e.g., Faculty targets assigned classes only).
  - `FR-COM-003` **[MVP]**: Expose centralized `publishNotification(...)` interface for domain modules (attendance shortage, invoice/receipt, exam schedule, result published, ward link updates) executing delivery **outside** caller DB transactions.
  - `FR-COM-004` **[MVP]**: Provide paginated **in-app notification feed** & **News and Notices** dashboard widget with unread badge and mark-as-read state.
  - `FR-COM-005` **[MVP]**: Provide **email dispatch adapter** (with retry/dead-letter tracking inside job log) for critical MVP alerts (password reset, admission/account activation, fee receipt, published notice digest — provider per `OQ-018`).
  - `FR-COM-006` **[Release 2]**: Add SMS, WhatsApp, and web push adapters, reusable parameterized templates, regulatory compliance fields (e.g., DLT template IDs — `OQ-018`), delivery reports, and optional async broker fan-out (Kafka/RabbitMQ if scale justifies).
  - `FR-COM-007` **[Release 2]**: Support opt-out preferences for non-mandatory notifications and moderated, audited parent–faculty messaging threads.
- **User Actions**: Draft/publish/retract notice, attach document, view targeted feed, mark read, inspect delivery failures, manage preferences (R2).
- **Input / Output**: *Inputs*: notice content, category, audience rule, attachment ref, expiry date. *Outputs*: published notice ID, paginated feed, unread count, delivery log.
- **Business Rules**: Author cannot spam outside permitted scope; retracted notices retain audit history; expired notices leave active dashboard widget automatically; mandatory statutory/security notices cannot be opted out.
- **Dependencies**: `MOD-IAM` (audience directory via facade to avoid cycles); sink for domain modules.
- **Permissions**: `SUPER_ADMIN`/`COLLEGE_ADMIN` (`F`), `PRINCIPAL` (`W/A`), `HOD` (`W` dept), `FACULTY` (`W` offering), Ops (`W` domain-scoped), `STUDENT`/`PARENT` (`R` scoped).
- **Error Scenarios**: Oversized/forbidden attachment, author targeting unauthorized audience (`403`), transient SMTP failure (retry queue, no blocking error to business save).
- **Acceptance Criteria**: `AC-COM-001` to `AC-COM-003`.
- **MVP vs. Future**: Core notices, holiday feed, in-app widget, basic email adapter in MVP (`FR-COM-001`–`005`); omnichannel SMS/WhatsApp/push, templates, broker fan-out, and messaging in Release 2.

---

### Module 21: Reports and Analytics (`MOD-RPT` — Prefix: `RPT` — **Release 2**)

- **Module Objective**: Provide cross-module executive dashboards, scheduled reports, trend analytics, and accreditation/statutory export packs.
- **Business Purpose**: Give leadership (`PRINCIPAL`, `COLLEGE_ADMIN`, `HOD`, Ops heads) consolidated, non-mutating decision intelligence without burdening OLTP writes.
- **Primary Users**: `PRINCIPAL`, `COLLEGE_ADMIN`, `SUPER_ADMIN` (system), `HOD` (dept), `ACCOUNTANT`/`LIBRARIAN`/`PLACEMENT_OFFICER`/`HOSTEL_ADMIN`/`TRANSPORT_ADMIN` (domain reports).
- **Functional Requirements**:
  - `FR-RPT-001` **[Release 2]**: Provide role-scoped **executive KPI dashboards** (enrollment trends, department attendance health, fee collection vs. overdue ageing, pass/fail rates, placement summary).
  - `FR-RPT-002` **[Release 2]**: Support parameterized **cross-module reports** with filtering by session, department, program, batch, date range, and column selection.
  - `FR-RPT-003` **[Release 2]**: Execute heavy exports (CSV/XLSX/PDF) **asynchronously** via background job tracking with notification upon completion and expiring authorized download link.
  - `FR-RPT-004` **[Release 2]**: Enforce identical **resource-level scoping** (`RLA-001`, `RLA-007`, finance-only isolation) on every report and drill-down export; log audit entries for bulk PII exports.
  - `FR-RPT-005` **[Release 2]**: Support scheduled recurring report generation (e.g., weekly defaulter summary, monthly attendance compliance).
  - `FR-RPT-006` **[Future]**: Provide configurable accreditation/statutory templates (e.g., NAAC/NIRF-style dataset exports) and dedicated read-replica/OLAP backing.
- **User Actions**: Open dashboard, filter/drill-down, run/schedule report, download async export, inspect export audit log.
- **Input / Output**: *Inputs*: report code, scope/date filters, format. *Outputs*: KPI widgets, chart datasets, async job status, signed downloadable file.
- **Business Rules**: `MOD-RPT` is strictly **read-only**; derived analytical snapshots are labeled with `asOfTimestamp`; `STUDENT`/`PARENT` have no access to cross-student analytics.
- **Dependencies**: Read-only consumer of `STD`, `ATT`, `FEE`, `PAY`, `EXAM`, `RES`, `LIB`, `HST`, `TRN`, `PLC`.
- **Permissions**: `SUPER_ADMIN` (`F` sys), `COLLEGE_ADMIN` (`F` inst), `PRINCIPAL` (`R` exec), `HOD` (`R` dept), Ops (`R` own domain), `STUDENT`/`PARENT` (`—`).
- **Error Scenarios**: Export exceeds memory/row cap (rejected or forced async), unauthorized cross-dept filter (`403`), stale replica lag notice.
- **Acceptance Criteria**: `AC-RPT-001` to `AC-RPT-002`.
- **MVP vs. Future**: Module scheduled in **Release 2** (baseline single-module operational CSV/PDF exports ship inside MVP modules).

---

### Module 22: HR Management (`MOD-HR` — Prefix: `HR` — **Future Scope**)

- **Module Objective**: Manage full employee lifecycle (faculty & non-teaching staff), recruitment, onboarding, attendance/leave, and appraisals.
- **Business Purpose**: Extend the college ERP into unified staff administration feeding future payroll (`MOD-PRL`).
- **Primary Users**: `COLLEGE_ADMIN` (or future HR Manager role), `PRINCIPAL`, `HOD` (dept leave approval), staff (self-service).
- **Functional Requirements**:
  - `FR-HR-001` **[Future]**: Maintain unified employee master record (teaching & non-teaching), linked cleanly to `MOD-IAM` and optionally `MOD-FAC`.
  - `FR-HR-002` **[Future]**: Track recruitment requisitions, applicants, interview stages, and onboarding checklists.
  - `FR-HR-003` **[Future]**: Manage leave types, accrual balances, leave application/approval workflow (`HOD`/`PRINCIPAL`), and holiday-chart integration.
  - `FR-HR-004` **[Future]**: Track daily staff attendance summaries (manual/biometric adapter) feeding unpaid-leave inputs to `MOD-PRL`.
  - `FR-HR-005` **[Future]**: Maintain digital service book, contracts, certifications, and periodic performance appraisals.
- **User Actions**: Manage employee record, apply/approve leave, track attendance, complete onboarding/appraisal.
- **Input / Output**: *Inputs*: employee biodata, leave request, attendance entry. *Outputs*: employee profile, leave balance, payroll-ready attendance summary.
- **Business Rules**: Confidential HR docs restricted from students/parents/unauthorized peers; leave approval enforces dept/reporting hierarchy.
- **Dependencies**: `MOD-IAM`, `MOD-DEPT`, optional link to `MOD-FAC`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PRINCIPAL` (`R/A`), `HOD` (`R` dept leave), staff (`S` own), `ACCOUNTANT` (`R` summary), `STUDENT`/`PARENT` (`—`).
- **Error Scenarios**: Leave balance insufficient, overlapping leave dates, unauthorized viewing of peer service book.
- **Acceptance Criteria**: `AC-HR-001`.
- **MVP vs. Future**: Entire module is **Future Scope**.

---

### Module 23: Payroll Management (`MOD-PRL` — Prefix: `PRL` — **Future Scope**)

- **Module Objective**: Automate employee salary structures, monthly payroll runs, statutory deductions, payslips, and bank export files.
- **Business Purpose**: Streamline staff compensation with auditable calculations linked to `MOD-HR`.
- **Primary Users**: `ACCOUNTANT` (or dedicated Payroll role), `PRINCIPAL` (run approval), employees (own payslip).
- **Functional Requirements**:
  - `FR-PRL-001` **[Future]**: Configure pay grades, earning heads, deduction heads, and effective-dated employee salary structures.
  - `FR-PRL-002` **[Future]**: Execute monthly **draft payroll run** ingesting `MOD-HR` active staff & unpaid-leave summaries using exact decimal arithmetic.
  - `FR-PRL-003` **[Future]**: Enforce maker-checker approval and lock on finalized payroll runs (immutable history; adjustments in next cycle/arrear run).
  - `FR-PRL-004` **[Future]**: Generate secure downloadable **payslips** (strict self-only access) and notify employees via `MOD-COM`.
  - `FR-PRL-005` **[Future]**: Export bank-disbursement and configurable jurisdiction-specific statutory compliance summaries (tax/PF/ESI — rules TBD).
- **User Actions**: Configure salary structure, run/review draft payroll, approve/lock, download own payslip, export bank sheet.
- **Input / Output**: *Inputs*: pay components, HR attendance feed, approval command. *Outputs*: locked payroll ledger, PDF payslips, bank export CSV.
- **Business Rules**: Strictly zero access for academic/student/parent roles; exact decimal math; zero silent post-lock mutation.
- **Dependencies**: `MOD-HR`; notifies `MOD-COM`.
- **Permissions**: `ACCOUNTANT` (`F`), `PRINCIPAL` (`R/A`), staff (`S` own payslip only), all others (`—`).
- **Error Scenarios**: Duplicate run for same month, missing bank details, unauthorized access to peer salary (`403` + high-severity audit).
- **Acceptance Criteria**: `AC-PRL-001`.
- **MVP vs. Future**: Entire module is **Future Scope**.

---

### Module 24: Inventory Management (`MOD-INV` — Prefix: `INV` — **Future Scope**)

- **Module Objective**: Track institutional fixed assets, lab equipment, consumables, vendors, purchase requests, and stock movements.
- **Business Purpose**: Improve asset accountability across departments, labs, hostels, and fleet workshops.
- **Primary Users**: `COLLEGE_ADMIN` (or Store Manager future role), `PRINCIPAL` (approval), `HOD`/`FACULTY` (requisitions), `ACCOUNTANT` (PO read), `HOSTEL_ADMIN`/`TRANSPORT_ADMIN` (domain asset read).
- **Functional Requirements**:
  - `FR-INV-001` **[Future]**: Maintain item master (consumable vs. fixed asset), categories, storage locations, and reorder thresholds.
  - `FR-INV-002` **[Future]**: Maintain vendor directory and purchase-request → purchase-order approval workflow.
  - `FR-INV-003` **[Future]**: Record stock inward (GRN), stock outward/issue to department/lab, and immutable stock ledger movements.
  - `FR-INV-004` **[Future]**: Track serialized fixed assets (assignment custodian, warranty/AMC dates, maintenance logs, disposal approval).
  - `FR-INV-005` **[Future]**: Emit low-stock/warranty expiry alerts (`MOD-COM`) and valuation summary exports.
- **User Actions**: Request items, approve PO, receive/issue stock, transfer asset, schedule maintenance, audit stock.
- **Input / Output**: *Inputs*: item/vendor defs, PR/GRN/issue qty, asset serial. *Outputs*: live stock balance, movement ledger, low-stock alerts.
- **Business Rules**: Stock quantity cannot drop below zero (configurable); disposal requires approval + audit record.
- **Dependencies**: `MOD-IAM`, `MOD-DEPT`; notifies `MOD-COM`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PRINCIPAL` (`R/A`), `HOD` (`W` dept req), `FACULTY` (`R/req`), `ACCOUNTANT` (`R` PO), `HOSTEL_ADMIN`/`TRANSPORT_ADMIN` (`R` assigned).
- **Error Scenarios**: Over-issue exceeding available stock (`409`), duplicate serial tag.
- **Acceptance Criteria**: `AC-INV-001`.
- **MVP vs. Future**: Entire module is **Future Scope**.

---

### Module 25: Non-Academic Activities (`MOD-NAA` — Prefix: `NAA` — **Future Scope**)

- **Module Objective**: Manage clubs, societies, events, sports, NSS/NCC, and **Enrichment** programs (`OBS-009`, `OBS-010`).
- **Business Purpose**: Capture holistic co-curricular participation and achievements alongside academic records.
- **Primary Users**: `COLLEGE_ADMIN`, `FACULTY` (mentors/coordinators), `HOD`, `STUDENT`, `PARENT` (ward read).
- **Functional Requirements**:
  - `FR-NAA-001` **[Future]**: Configure clubs, societies, sports units, and **Enrichment** program categories (exact scope validated in `OQ-025`) with assigned faculty mentors.
  - `FR-NAA-002` **[Future]**: Manage student membership applications, approvals, and leadership roles.
  - `FR-NAA-003` **[Future]**: Create events/workshops with date, venue, registration cap, and attendance/participation logging.
  - `FR-NAA-004` **[Future]**: Record verified student achievements/awards and issue participation certificates (metadata + secure PDF).
  - `FR-NAA-005` **[Future]**: Provide co-curricular activity summary visible on `STUDENT` and verified `PARENT` portals.
- **User Actions**: Create club/event, approve members, log participation, record awards, download certificate.
- **Input / Output**: *Inputs*: club/event metadata, participant list, award details. *Outputs*: participation log, certificate PDF, portfolio summary.
- **Business Rules**: Mentor approval required for official certificate issuance; events respect capacity caps.
- **Dependencies**: `MOD-STD`, `MOD-ACA`; notifies `MOD-COM`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PRINCIPAL`/`HOD` (`R`), `FACULTY` (`W` mentored), `STUDENT` (`S`), `PARENT` (`C` read).
- **Error Scenarios**: Registration after event cap/deadline, duplicate membership.
- **Acceptance Criteria**: `AC-NAA-001`.
- **MVP vs. Future**: Entire module is **Future Scope** (explicitly deferred despite appearing in reference portal screenshots `OBS-009`/`OBS-010`).

---

### Module 26: Learning Management System (`MOD-LMS` — Prefix: `LMS` — **Future Scope**)

- **Module Objective**: Deliver digital course spaces, study resources, assignments, submissions, quizzes, and discussion boards (`OBS-014`).
- **Business Purpose**: Provide rich digital learning workflows linked directly to enrolled course offerings once core ERP stabilizes (note: optional outbound link to an existing LMS is available via config if `OQ-026` requests it in MVP).
- **Primary Users**: `FACULTY` (instructors), `STUDENT` (learners), `PARENT` (summary read), `HOD`/`COLLEGE_ADMIN` (oversight).
- **Functional Requirements**:
  - `FR-LMS-001` **[Future]**: Provision course spaces automatically mapped to `MOD-CRS` offerings and `MOD-SEM` enrolled student/faculty rosters.
  - `FR-LMS-002` **[Future]**: Publish structured modules/lessons and study-material metadata (documents, slides, CDN-backed or external video links).
  - `FR-LMS-003` **[Future]**: Create **assignments** with instructions, due dates, late-submission rules, max marks, and rubric criteria.
  - `FR-LMS-004` **[Future]**: Accept student **assignment submissions** securely (malware-checked/size-capped storage per `OQ-029`), timestamped for late detection, with faculty grading/feedback.
  - `FR-LMS-005` **[Future]**: Support online **quizzes/assessments** (time-bounded, question pools, auto-scoring objective types) and optional approved one-way internal score feed into `MOD-EXAM`.
  - `FR-LMS-006` **[Future]**: Provide moderated course announcements/discussions and read-only progress summary visible to verified `PARENT`.
- **User Actions**: Organize course modules, upload materials, create/submit/grade assignment, attempt quiz, post discussion, view progress.
- **Input / Output**: *Inputs*: content refs, submission files, quiz responses, grades/feedback. *Outputs*: course feed, submission status, rubric scores, progress summary.
- **Business Rules**: Access strictly scoped to enrolled/assigned users; late submissions flagged transparently; `MOD-EXAM` score import always requires faculty confirmation.
- **Dependencies**: `MOD-CRS`, `MOD-SEM`, `MOD-FAC`, `MOD-STD`; optional one-way feed to `MOD-EXAM`; alerts via `MOD-COM`.
- **Permissions**: `COLLEGE_ADMIN` (`F`), `PRINCIPAL`/`HOD` (`R`), `FACULTY` (`W` assigned), `STUDENT` (`S` enrolled), `PARENT` (`C` read summary).
- **Error Scenarios**: Unenrolled access (`403`), oversized file upload, expired quiz submission attempt.
- **Acceptance Criteria**: `AC-LMS-001`.
- **MVP vs. Future**: Entire native module is **Future Scope** (optional external LMS outbound link per `OQ-026`).
