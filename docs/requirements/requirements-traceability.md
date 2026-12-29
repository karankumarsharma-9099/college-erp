# Requirements Traceability Matrix — College ERP Management System

## 1. Purpose

This matrix provides **end-to-end bidirectional traceability** linking:
**Business Goals (`BG-*`) & Reference Observations (`OBS-*`) → Modules (`MOD-*`) → Release Tier → Functional Requirements (`FR-*`) → Primary Roles → User Journeys (`UJ-*`) → Workflows (`WF-*`) → Acceptance Criteria (`AC-*`) → Blocking/Related Open Questions (`OQ-*`)**.

> **Counts Verified**: **26 Modules** (`16 MVP`, `5 Release 2`, `5 Future Scope`) | **167 Functional Requirements** | **71 Non-Functional Requirements** | **238 Total Requirements**.

---

## 2. Module-Level End-to-End Traceability Matrix (All 26 Modules)

| Module | Tier | Goals & Obs | Functional Reqs (Count) | Key Roles | Journeys | Workflows | Acceptance Criteria | Related `OQ-*` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`MOD-IAM`** | MVP | `BG-004`, `BG-007` | `FR-AUTH-001`–`010` (**10**) | All 12 (`SA`/`CA` mgmt) | `UJ-001`, `UJ-002` | `WF-012` | `AC-AUTH-001`–`006` | `OQ-004`, `OQ-005`, `OQ-014`, `OQ-015`, `OQ-016`, `OQ-032` |
| **`MOD-ADM`** | MVP | `BG-001` | `FR-ADM-001`–`007` (**7**) | `CA`, `PR`, `HOD`, `ACC` | `UJ-002` | `WF-001`, `WF-002` | `AC-ADM-001`–`003` | `OQ-008`, `OQ-029` |
| **`MOD-STD`** | MVP | `BG-001`, `BG-002`, `OBS-004` | `FR-STD-001`–`008` (**8**) | `CA`, `PR`, `HOD`, `FAC`, `STU`, `PAR`, Ops | `UJ-002`, `UJ-006`, `UJ-007` | `WF-001`, `WF-002` | `AC-STD-001`–`003` | `OQ-016`, `OQ-027`, `OQ-029` |
| **`MOD-PAR`** | MVP | `BG-002`, `BG-004`, `OBS-004` | `FR-PAR-001`–`006` (**6**) | `CA`, `PAR`, `STU`, `PR`, `HOD` | `UJ-002`, `UJ-007` | `WF-006` | `AC-PAR-001`–`004` | `OQ-009`, `OQ-016` |
| **`MOD-FAC`** | MVP | `BG-001`, `BG-003` | `FR-FAC-001`–`006` (**6**) | `CA`, `PR`, `HOD`, `FAC` | `UJ-004`, `UJ-005` | `WF-012` | `AC-FAC-001`–`002` | `OQ-005` |
| **`MOD-DEPT`** | MVP | `BG-001`, `BG-004` | `FR-DEPT-001`–`004` (**4**) | `SA`, `CA`, `PR`, `HOD` | `UJ-002`, `UJ-004` | — | `AC-DEPT-001`–`002` | `OQ-001` |
| **`MOD-ACA`** | MVP | `BG-001`, `BG-005`, `OBS-001`, `OBS-002`, `OBS-013`, `OBS-016` | `FR-ACA-001`–`006` (**6**) | `SA`, `CA`, `PR`, All (R) | `UJ-001`, `UJ-002`, `UJ-006`, `UJ-007` | `WF-011` | `AC-ACA-001`–`003` | `OQ-001`, `OQ-013`, `OQ-024`, `OQ-030` |
| **`MOD-CRS`** | MVP | `BG-001`, `OBS-001`, `OBS-002` | `FR-CRS-001`–`006` (**6**) | `CA`, `HOD`, `FAC`, `STU`, `PAR` | `UJ-004`, `UJ-005` | — | `AC-CRS-001`–`002` | `OQ-001` |
| **`MOD-SEM`** | MVP | `BG-001`, `OBS-001`, `OBS-002` | `FR-SEM-001`–`005` (**5**) | `CA`, `HOD`, `FAC`, `STU`, `PAR`, `ACC` | `UJ-002`, `UJ-004` | `WF-001` | `AC-SEM-001`–`002` | `OQ-001` |
| **`MOD-TT`** | MVP | `BG-002`, `BG-005`, `OBS-002`, `OBS-012` | `FR-TT-001`–`006` (**6**) | `CA`, `HOD`, `FAC`, `STU`, `PAR` | `UJ-004`, `UJ-005`, `UJ-006`, `UJ-007` | `WF-003` | `AC-TT-001`–`003` | `OQ-030` |
| **`MOD-ATT`** | MVP | `BG-002`, `BG-003`, `OBS-001`, `OBS-002` | `FR-ATT-001`–`008` (**8**) | `FAC`, `HOD`, `CA`, `PR`, `STU`, `PAR` | `UJ-004`, `UJ-005`, `UJ-006`, `UJ-007` | `WF-001`, `WF-003` | `AC-ATT-001`–`005` | `OQ-002`, `OQ-006` |
| **`MOD-FEE`** | MVP | `BG-002`, `BG-003`, `OBS-003` | `FR-FEE-001`–`008` (**8**) | `ACC`, `PR`, `CA`, `STU`, `PAR` | `UJ-003`, `UJ-006`, `UJ-007`, `UJ-008` | `WF-001`, `WF-004` | `AC-FEE-001`–`004` | `OQ-007`, `OQ-010`, `OQ-011`, `OQ-013`, `OQ-027` |
| **`MOD-PAY`** | MVP | `BG-003`, `BG-004`, `OBS-003` | `FR-PAY-001`–`008` (**8**) | `ACC`, `PR`, `CA`, `STU`, `PAR*` | `UJ-003`, `UJ-006`, `UJ-007`, `UJ-008` | `WF-001`, `WF-004` | `AC-PAY-001`–`005` | `OQ-009`, `OQ-010`, `OQ-011`, `OQ-012`, `OQ-013` |
| **`MOD-EXAM`** | MVP | `BG-001`, `BG-004`, `OBS-001`, `OBS-002` | `FR-EXAM-001`–`008` (**8**) | `CA*`, `PR`, `HOD`, `FAC`, `STU`, `PAR` | `UJ-004`, `UJ-005`, `UJ-006` | `WF-001`, `WF-005` | `AC-EXAM-001`–`004` | `OQ-003`, `OQ-004`, `OQ-006`, `OQ-007` |
| **`MOD-RES`** | MVP | `BG-002`, `BG-004`, `OBS-001`, `OBS-002` | `FR-RES-001`–`007` (**7**) | `PR`, `CA*`, `HOD`, `FAC`, `STU`, `PAR`, `PLC` | `UJ-003`, `UJ-006`, `UJ-007` | `WF-001`, `WF-005` | `AC-RES-001`–`004` | `OQ-003`, `OQ-004`, `OQ-007`, `OQ-027`, `OQ-031` |
| **`MOD-COM`** | MVP (Core) / R2 | `BG-002`, `BG-005`, `OBS-011`, `OBS-015`, `OBS-016` | `FR-COM-001`–`007` (**7**) | All 12 | `UJ-002`–`UJ-012` | `WF-011` | `AC-COM-001`–`003` | `OQ-018`, `OQ-029` |
| **`MOD-LIB`** | R2 | `BG-005`, `OBS-008` | `FR-LIB-001`–`006` (**6**) | `LIB`, `STU`, `FAC`, `PAR` | `UJ-009`, `UJ-006`, `UJ-007` | `WF-008` | `AC-LIB-001`–`002` | `OQ-017` |
| **`MOD-HST`** | R2 | `BG-005`, `OBS-006` | `FR-HST-001`–`006` (**6**) | `HST`, `CA`, `ACC`, `STU`, `PAR` | `UJ-011`, `UJ-006`, `UJ-007` | `WF-009` | `AC-HST-001`–`002` | `OQ-005`, `OQ-017` |
| **`MOD-TRN`** | R2 | `BG-005`, `OBS-007` | `FR-TRN-001`–`006` (**6**) | `TRN`, `CA`, `ACC`, `STU`, `FAC`, `PAR` | `UJ-012`, `UJ-006`, `UJ-007` | `WF-010` | `AC-TRN-001`–`002` | `OQ-005`, `OQ-017` |
| **`MOD-PLC`** | R2 | `BG-005`, `OBS-005` | `FR-PLC-001`–`007` (**7**) | `PLC`, `STU`, `PAR`, `HOD`, `PR` | `UJ-010`, `UJ-006`, `UJ-007` | `WF-007` | `AC-PLC-001`–`003` | `OQ-017` |
| **`MOD-RPT`** | R2 | `BG-003`, `BG-006` | `FR-RPT-001`–`006` (**6**) | `PR`, `CA`, `SA`, `HOD`, Ops | `UJ-003`, `UJ-004`, `UJ-008` | — | `AC-RPT-001`–`002` | `OQ-016` |
| **`MOD-HR`** | Future | `BG-001` | `FR-HR-001`–`005` (**5**) | `CA`, `PR`, `HOD`, Staff | — | — | `AC-HR-001` | — |
| **`MOD-PRL`** | Future | `BG-003` | `FR-PRL-001`–`005` (**5**) | `ACC`, `PR`, Staff | — | — | `AC-PRL-001` | — |
| **`MOD-INV`** | Future | `BG-003` | `FR-INV-001`–`005` (**5**) | `CA`, `PR`, `HOD`, `ACC`, Ops | — | — | `AC-INV-001` | — |
| **`MOD-NAA`** | Future | `BG-005`, `OBS-009`, `OBS-010` | `FR-NAA-001`–`005` (**5**) | `CA`, `FAC`, `HOD`, `STU`, `PAR` | — | — | `AC-NAA-001` | `OQ-025` |
| **`MOD-LMS`** | Future | `BG-005`, `OBS-014` | `FR-LMS-001`–`006` (**6**) | `FAC`, `STU`, `PAR`, `HOD`, `CA` | `UJ-006` *(link)* | — | `AC-LMS-001` | `OQ-026`, `OQ-029` |

---

## 3. Non-Functional Requirements Traceability

| NFR Category | ID Range (Count) | Linked Business Goals / Risks | Governing Decisions / Open Questions | Acceptance Criteria Gate |
| :--- | :--- | :--- | :--- | :--- |
| Security | `NFR-SEC-001`–`006` (**6**) | `BG-004`, `RISK-003` | `DEC-005`, `OQ-015`, `OQ-029` | `AC-NFR-002` (`G1`) |
| Authentication | `NFR-AUTHN-001`–`005` (**5**) | `BG-004` | `OQ-014`, `OQ-015` | `AC-AUTH-001`–`004`, `AC-NFR-002` |
| Authorization | `NFR-AUTHZ-001`–`005` (**5**) | `BG-004`, `RISK-002` | `DEC-005`, `OQ-004`, `OQ-009`, `OQ-011`, `OQ-016` | `AC-NFR-001`, `AC-PAR-003`–`004` |
| Data Privacy | `NFR-PRIV-001`–`005` (**5**) | `BG-004`, `RISK-002` | `ASM-016`, `ASM-017`, `OQ-016` | `AC-NFR-008` |
| Performance | `NFR-PERF-001`–`006` (**6**) | `BG-006`, `RISK-011` | `DEC-009`, `OQ-021`–`023` | `AC-NFR-005` |
| Scalability | `NFR-SCAL-001`–`005` (**5**) | `BG-006`, `BG-007`, `RISK-006`, `RISK-012` | `DEC-003`, `DEC-006`, `DEC-009`, `OQ-021`–`022`, `OQ-032` | `AC-NFR-005` |
| Availability | `NFR-AVAIL-001`–`004` (**4**) | `BG-006`, `RISK-010` | `DEC-002`, `OQ-019`, `OQ-020` | `AC-NFR-006` |
| Reliability | `NFR-REL-001`–`005` (**5**) | `BG-001`, `BG-003`, `RISK-003` | `DEC-007`, `OQ-010`, `OQ-012` | `AC-NFR-006`, `AC-PAY-003` |
| Maintainability | `NFR-MAINT-001`–`005` (**5**) | `BG-006`, `RISK-005`, `RISK-007` | `DEC-001`, `DEC-003` | `AC-NFR-003` |
| Auditability | `NFR-AUD-001`–`004` (**4**) | `BG-004`, `RISK-003` | `DEC-007`, `OQ-016` | `AC-AUTH-006`, `AC-PAY-005` |
| Backup | `NFR-BKP-001`–`004` (**4**) | `BG-004`, `RISK-010` | `OQ-016`, `OQ-019`, `OQ-020` | `AC-NFR-004` |
| Disaster Recovery | `NFR-DR-001`–`004` (**4**) | `BG-006`, `RISK-010` | `OQ-019`, `OQ-020` | `AC-NFR-004` |
| Accessibility | `NFR-A11Y-001`–`004` (**4**) | `BG-002`, `BG-005` | `OQ-028` | `AC-NFR-007` |
| Responsive Design | `NFR-RESP-001`–`004` (**4**) | `BG-002`, `BG-005` | `ASM-004`, `OQ-028` | `AC-NFR-007` |
| Observability | `NFR-OBS-001`–`005` (**5**) | `BG-006` | `OQ-020` | `AC-NFR-008` |

---

## 4. Reference Portal Observations Coverage (`OBS-001`–`OBS-016`)

Every confirmed screenshot observation from JNCT AccSoft 2.0 Parent Desk maps cleanly to at least one module and explicit release tier:

| Observation | Mapped Module(s) | Tier | Status / Notes |
| :--- | :--- | :--- | :--- |
| `OBS-001` (`Academic`) | `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-ATT`, `MOD-EXAM`, `MOD-RES` | MVP | Core covered |
| `OBS-002` (`Academics`) | `MOD-ACA`, `MOD-TT`, `MOD-ATT`, `MOD-RES` | MVP | Consolidation pending `OQ-024` |
| `OBS-003` (`Fees`) | `MOD-FEE`, `MOD-PAY` | MVP | Core covered |
| `OBS-004` (`General Info`) | `MOD-STD`, `MOD-PAR` | MVP | Core covered |
| `OBS-005` (`Placements`) | `MOD-PLC` | Release 2 | Phased parity |
| `OBS-006` (`Hostel`) | `MOD-HST` | Release 2 | Phased parity |
| `OBS-007` (`Transportation`) | `MOD-TRN` | Release 2 | Phased parity |
| `OBS-008` (`Library`) | `MOD-LIB` | Release 2 | Phased parity |
| `OBS-009` (`Non Academic`) | `MOD-NAA` | Future Scope | Pending `OQ-025` |
| `OBS-010` (`Enrichment`) | `MOD-NAA` | Future Scope | Pending `OQ-025` |
| `OBS-011` (`Communication`) | `MOD-COM` | MVP (Core) / R2 | Notices MVP; omnichannel R2 |
| `OBS-012` (`Today's timetable`) | `MOD-TT` | MVP | `FR-TT-006`, `AC-TT-003` |
| `OBS-013` (`Academic session selection`) | `MOD-ACA` | MVP | `FR-ACA-002`, `AC-ACA-001` |
| `OBS-014` (`Academic LMS`) | `MOD-LMS` | Future Scope | Optional link decision `OQ-026` |
| `OBS-015` (`News and notices`) | `MOD-COM` | MVP | `FR-COM-001`, `AC-COM-001` |
| `OBS-016` (`Holiday chart`) | `MOD-ACA`, `MOD-COM` | MVP | `FR-ACA-005`, `AC-ACA-002` |

---

## 5. Business Goal Coverage Check

| Business Goal | Contributing Modules & Artifacts | Coverage |
| :--- | :--- | :---: |
| `BG-001` Single Source of Truth | `MOD-ADM`, `MOD-STD`, `MOD-DEPT`, `MOD-ACA`, `MOD-CRS`, `MOD-SEM`, `MOD-FAC`, `MOD-EXAM`, `WF-001` | Covered |
| `BG-002` Transparent Self-Service | `MOD-PAR`, `MOD-STD`, `MOD-TT`, `MOD-ATT`, `MOD-FEE`, `MOD-RES`, `MOD-COM`, `UJ-006`, `UJ-007` | Covered |
| `BG-003` Staff & Faculty Efficiency | `MOD-ATT`, `MOD-FEE`, `MOD-PAY`, `MOD-FAC`, `MOD-RPT`, `UJ-005`, `UJ-008` | Covered |
| `BG-004` Security, Privacy & Audit | `MOD-IAM`, `MOD-PAR`, `RLA-001`–`012`, `NFR-SEC`/`AUTHN`/`AUTHZ`/`PRIV`/`AUD`, `AC-NFR-001`–`002` | Covered |
| `BG-005` Reference-Informed UX | `OBS-001`–`016`, `MOD-ACA`, `MOD-TT`, `MOD-COM`, R2 `LIB`/`HST`/`TRN`/`PLC`, Future `NAA`/`LMS` | Covered |
| `BG-006` Maintainable & Scalable Arch | `system-context.md`, `module-dependency-matrix.md`, `scalability-requirements.md`, `NFR-PERF`/`SCAL`/`MAINT` | Covered |
| `BG-007` Single-College → Multi-Inst | `DEC-003`, `RLA-001`, `NFR-SCAL-005`, `OQ-032` | Covered |

---

## 6. Traceability Gaps & Pending Items

- **No orphan modules**: All 26 modules map to goals, FRs, permissions, and ACs.
- **No orphan observations**: All 16 `OBS-*` items map explicitly to modules and release tiers.
- **Pending pre-Phase-1 resolutions**: Blocker `OQ-*` items (`OQ-001`–`016`, `OQ-019`–`020`, `OQ-027`) MUST be resolved by the Product Owner / domain SMEs before locking Phase 1 API & schema designs for the impacted waves.
- **Individual ID-level test mapping**: When Phase 1 begins, QA test-case IDs (`TC-*`) will link directly to each individual `FR-*`, `NFR-*`, and `AC-*` row inside automated test suites.
