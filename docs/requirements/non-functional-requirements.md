# Non-Functional Requirements — College ERP Management System

## 1. Purpose & Measurement Rule

This document specifies **71 unique non-functional requirements** across **15 required quality attribute categories**.

> [!IMPORTANT]
> **No Unsupported Guarantees**: Numeric SLA, latency, throughput, RPO, and RTO targets depend on institutional budget, hosting environment, and workload confirmation (`OQ-019`–`OQ-023`). Where values are not yet validated, requirements explicitly state **`TBD` (configurable target)** and reference the governing open question rather than inventing fake guarantees.

---

## 2. Category Summary

| Category | Prefix | Count |
| :--- | :--- | :---: |
| Security | `NFR-SEC` | 6 |
| Authentication | `NFR-AUTHN` | 5 |
| Authorization | `NFR-AUTHZ` | 5 |
| Data Privacy | `NFR-PRIV` | 5 |
| Performance | `NFR-PERF` | 6 |
| Scalability | `NFR-SCAL` | 5 |
| Availability | `NFR-AVAIL` | 4 |
| Reliability | `NFR-REL` | 5 |
| Maintainability | `NFR-MAINT` | 5 |
| Auditability | `NFR-AUD` | 4 |
| Backup | `NFR-BKP` | 4 |
| Disaster Recovery | `NFR-DR` | 4 |
| Accessibility | `NFR-A11Y` | 4 |
| Responsive Design | `NFR-RESP` | 4 |
| Observability | `NFR-OBS` | 5 |
| **Total** | | **71** |

---

## 3. Detailed Non-Functional Requirements

### 3.1 Security (`NFR-SEC`)
- `NFR-SEC-001`: All browser-to-server, service-to-gateway, and external API traffic MUST use **TLS encryption in transit** (HTTP redirects to HTTPS; HSTS enabled at edge/proxy).
- `NFR-SEC-002`: All API inputs MUST undergo strict server-side validation, parameterization (preventing SQL injection via JPA/prepared statements), and output encoding / CSP headers (preventing XSS and CSRF per auth mechanism `OQ-015`).
- `NFR-SEC-003`: Secrets (database credentials, signing keys, payment gateway secrets, SMTP credentials) MUST be externalized via environment/secure secret files on Linux with least-privilege OS permissions—**never** committed to Git or logged.
- `NFR-SEC-004`: File uploads (admission docs, notices, resumes, offline payment proofs, LMS files) MUST enforce MIME/extension allow-lists, size caps, randomized server-side storage keys, and malware scanning posture (`OQ-029`), preventing path traversal and direct executable serving.
- `NFR-SEC-005`: Payment gateway webhooks MUST validate cryptographic signatures, timestamps, and idempotency keys before modifying ledger state.
- `NFR-SEC-006`: Dependencies MUST be audited regularly for known CVEs during Phase 1+ CI builds, and hardened HTTP security headers (`X-Content-Type-Options`, frame restrictions, referrer policy) enabled by default.

### 3.2 Authentication (`NFR-AUTHN`)
- `NFR-AUTHN-001`: Passwords MUST be hashed using an adaptive, memory-hard modern hashing algorithm (e.g., Argon2id or bcrypt configured appropriately during Phase 1), never reversible encryption or weak hashes.
- `NFR-AUTHN-002`: Failed login attempts MUST be rate-limited and subject to configurable temporary lockout/backoff to mitigate credential stuffing and brute-force attacks (`OQ-014`).
- `NFR-AUTHN-003`: Password reset and account activation tokens MUST be cryptographically random, single-use, time-bounded, stored hashed, and non-enumerating in responses.
- `NFR-AUTHN-004`: Sessions/tokens MUST enforce configurable idle and absolute expiry, rotate appropriately upon privilege change/login, and support **immediate server-side revocation** on logout, password change, or offboarding (`OQ-015`).
- `NFR-AUTHN-005`: Privileged roles (`SUPER_ADMIN`, `COLLEGE_ADMIN`, `PRINCIPAL`, `ACCOUNTANT`, Exam Cell) MUST support MFA enrollment, with enforcement governed by institutional security policy (`OQ-014`).

### 3.3 Authorization (`NFR-AUTHZ`)
- `NFR-AUTHZ-001`: All protected backend endpoints MUST enforce **deny-by-default** authentication and authorization; unannotated or unmapped routes fail closed.
- `NFR-AUTHZ-002`: Every data access request MUST enforce **two-layer checks** (RBAC permission + resource-level scope matching `RLA-001`–`RLA-012`), including anti-enumeration (`403`/`404`) for unauthorized IDs.
- `NFR-AUTHZ-003`: **Parent–Child isolation** (`RLA-003`/`RLA-004`) MUST verify active `VERIFIED_ACTIVE` link status on every request with immediate termination upon revocation—no stale cached allowance permitted.
- `NFR-AUTHZ-004`: Multi-role principals MUST NOT bleed privileges across unintended scopes; separation of duties (maker-checker) rules MUST be enforced server-side (`OQ-011`, `OQ-004`).
- `NFR-AUTHZ-005`: Automated negative authorization tests (IDOR tests for cross-student, cross-parent, cross-faculty, cross-department, draft-result leaks) MUST pass in CI prior to any production release.

### 3.4 Data Privacy (`NFR-PRIV`)
- `NFR-PRIV-001`: Personal data collection MUST follow **data minimization** (collect only attributes required for stated institutional workflows; zero real PII in Git/test fixtures).
- `NFR-PRIV-002`: Sensitive student/guardian/employee documents and receipts MUST be encrypted at rest (volume/DB/object storage encryption per hosting choice `OQ-020`) and served **only** via authenticated authorization or short-lived signed links (`ASM-016`).
- `NFR-PRIV-003`: Inter-module and role DTOs MUST expose only the minimum required attributes (e.g., Placement Officer receives CGPA/backlog counts, not fee disputes or medical documents).
- `NFR-PRIV-004`: Data retention, archival, anonymization, and adult-student consent policies MUST be configurable and aligned with applicable legal regulations (`OQ-016`).
- `NFR-PRIV-005`: Bulk exports containing PII MUST require explicit permission, be logged in the audit trail, and avoid leaving unprotected temporary files on disk.

### 3.5 Performance (`NFR-PERF`)
- `NFR-PERF-001`: Target API latency budgets (`p50`, `p95`, `p99`) for core interactive reads (login, dashboard, timetable, attendance view, fees view, published result view) MUST be formally defined from workload confirmation (`OQ-023`) and verified by repeatable load tests before Go-Live.
- `NFR-PERF-002`: Collection/list endpoints MUST enforce server-side pagination with bounded default and maximum page sizes; unbounded queries are forbidden.
- `NFR-PERF-003`: Dashboard views (Student, Parent, Faculty) SHOULD aggregate widget payloads efficiently (avoiding N+1 API storms and N+1 SQL queries).
- `NFR-PERF-004`: Core hot reads (published results, holiday chart, active timetable, public campus notices) MUST be designed to support HTTP/ETag and future Redis/CDN caching with deterministic invalidation.
- `NFR-PERF-005`: Heavy operations (batch invoice generation, PDF/CSV exports, mass notifications, result computation) MUST execute efficiently in bounded batches or asynchronously without blocking interactive user threads.
- `NFR-PERF-006`: Frontend React bundle MUST support route-level code splitting and lazy loading so non-MVP/role-specific modules do not penalize initial portal load times on slower campus/mobile networks.

### 3.6 Scalability (`NFR-SCAL`)
- `NFR-SCAL-001`: Application tier JAR instances MUST remain **stateless** across HTTP requests so multiple Linux nodes can run behind a load balancer without sticky sessions (using Redis when multi-node sessions are introduced).
- `NFR-SCAL-002`: Architecture MUST follow the phased scale-out path documented in [scalability-requirements.md](../architecture/scalability-requirements.md) toward the long-term 1M-user design ambition—without claiming unverified capacity before benchmarking.
- `NFR-SCAL-003`: High-growth append-heavy tables (attendance marks, audit logs, notification logs, webhook logs) MUST be modeled with natural partition keys (e.g., institution + academic session / time period) during Phase 1 schema design.
- `NFR-SCAL-004`: Core flows MUST avoid global lock bottlenecks (e.g., naive table-wide `MAX()+1` locks, holding DB transactions across external HTTP calls, or synchronous notification fan-out).
- `NFR-SCAL-005`: Data access MUST keep conceptual `institution_id` scoping consistent across every query/index to support future multi-institution expansion (`OQ-032`).

### 3.7 Availability (`NFR-AVAIL`)
- `NFR-AVAIL-001`: Target uptime SLA and planned maintenance windows for Stage 1 single-college MVP vs. future multi-institution stages MUST be confirmed by the Product Owner/Management (`OQ-019`) prior to go-live.
- `NFR-AVAIL-002`: Application processes deployed as Linux executable JARs MUST expose liveness/readiness health endpoints and run under automatic restart supervision (e.g., `systemd`).
- `NFR-AVAIL-003`: Schema migrations (Phase 1+) and deployments SHOULD follow backward-compatible expand/contract practices to minimize planned downtime during upgrades and enable zero-downtime rolling deploys once ≥2 nodes run behind a load balancer (Stage 2).
- `NFR-AVAIL-004`: Transient outages of non-critical external dependencies (email/SMS gateway, optional external LMS link) MUST degrade gracefully without taking down core academic/portal workflows.

### 3.8 Reliability (`NFR-REL`)
- `NFR-REL-001`: All financial ledger postings, payment confirmations, batch invoice runs, external fee-charge feeds, and admission-to-student conversions MUST be **idempotent** and executed inside ACID PostgreSQL transactions.
- `NFR-REL-002`: Exact fixed-point decimal arithmetic MUST be used for all currency, fee, discount, tax, and grade/percentage calculations (never binary floating-point).
- `NFR-REL-003`: Concurrency-sensitive operations (bed allocation, transport seat allocation, library copy issue, simultaneous fee payments, duplicate attendance slot) MUST prevent race conditions via atomic constraints/optimistic or targeted pessimistic locking.
- `NFR-REL-004`: External asynchronous tasks (email/SMS dispatch, gateway reconciliation polling, async exports) MUST implement bounded exponential backoff retries and dead-letter visibility for manual operator review.
- `NFR-REL-005`: API responses MUST use a consistent, safe error contract returning human-actionable error codes and correlation IDs—never raw stack traces or internal SQL details.

### 3.9 Maintainability (`NFR-MAINT`)
- `NFR-MAINT-001`: Codebase MUST follow **Layered Modular Monolith** module boundaries (`module-catalogue.md`) and acyclic dependency rules (`module-dependency-matrix.md`), verified automatically via architecture tests in Phase 1+.
- `NFR-MAINT-002`: TypeScript strict typing on frontend and strongly typed DTO boundaries on backend MUST decouple API contracts from persistence entities.
- `NFR-MAINT-003`: Database schema changes MUST be tracked strictly via versioned migration scripts under Git (Phase 1+); manual ad-hoc production DDL edits are prohibited.
- `NFR-MAINT-004`: Configuration parameters (environment URLs, DB settings, feature flags, college policies) MUST be cleanly separated from compiled JAR artifacts (single build promoted across dev/staging/prod).
- `NFR-MAINT-005`: Automated test strategy (unit, integration against PostgreSQL, negative authz, contract, critical E2E) and up-to-date `docs/` / OpenAPI documentation MUST gate protected-branch merges.

### 3.10 Auditability (`NFR-AUD`)
- `NFR-AUD-001`: All sensitive mutations (IAM/role grants, parent-child links, student status changes, attendance edits/overrides, fee structures/concessions/refunds/receipts, marks edits/locks, result publications/revisions) MUST produce **immutable append-only audit records**.
- `NFR-AUD-002`: Every audit record MUST capture UTC timestamp, acting user ID & active role, institution context, correlation/request ID, target module/entity/ID, action type, reason code (where required), and redacted change summary.
- `NFR-AUD-003`: Routine application roles (including `COLLEGE_ADMIN` and `ACCOUNTANT`) MUST NOT have delete/update permissions on audit logs or issued financial receipts.
- `NFR-AUD-004`: Audit logs MUST be searchable/exportable by authorized governance roles (`SUPER_ADMIN`, `PRINCIPAL` read-only) with retention compliant with `OQ-016`.

### 3.11 Backup (`NFR-BKP`)
- `NFR-BKP-001`: Automated PostgreSQL backups (base backups + WAL/PITR strategy sized to confirmed RPO `OQ-019`) MUST run on a documented schedule without manual intervention.
- `NFR-BKP-002`: Encrypted backups (DB + uploaded documents directory/object store + configuration recovery metadata without plaintext committed secrets) MUST be replicated **off-host** to failure-independent storage (`OQ-020`).
- `NFR-BKP-003`: Backup completion, integrity checksum, and storage usage MUST emit automated alerts upon failure or missed schedule.
- `NFR-BKP-004`: Backup retention schedules (daily/weekly/monthly/yearly) MUST align with institutional and legal retention mandates (`OQ-016`).

### 3.12 Disaster Recovery (`NFR-DR`)
- `NFR-DR-001`: Recovery Point Objective (**RPO**) and Recovery Time Objective (**RTO**) MUST be formally defined and approved by Management/IT (`OQ-019`) before production launch.
- `NFR-DR-002`: A documented, step-by-step **restore and rebuild runbook** (provisioning clean Linux host, Java runtime, executable JAR, DB restore, document store restore, smoke tests) MUST be maintained in version control.
- `NFR-DR-003`: **Restore drills** into an isolated environment MUST be executed prior to MVP Go-Live (`Gate G1`) and periodically thereafter to verify backups are actually recoverable within confirmed RPO/RTO.
- `NFR-DR-004`: Recovery procedures MUST verify financial ledger consistency, receipt counters, and parent-child link states before re-opening user traffic.

### 3.13 Accessibility (`NFR-A11Y`)
- `NFR-A11Y-001`: Target **WCAG 2.1 Level AA** conformance across core Student, Parent, Faculty, and Admin web workflows (verified in Phase 1+ QA).
- `NFR-A11Y-002`: All interactive controls, forms, tables, ward switchers, session selectors, and modals MUST support full keyboard navigation with visible focus indicators.
- `NFR-A11Y-003`: Status indicators (e.g., `PRESENT`/`ABSENT`, `PAID`/`OVERDUE`, shortage warnings) MUST NOT rely on color alone—always pair color with text labels/icons and proper contrast.
- `NFR-A11Y-004`: Semantic HTML landmarks, ARIA attributes where needed, associated form labels, clear validation error text, and screen-reader-friendly data tables MUST be used consistently.

### 3.14 Responsive Design (`NFR-RESP`)
- `NFR-RESP-001`: Core Student, Parent, and Faculty portals MUST be fully usable across mobile, tablet, and desktop browser viewports without horizontal page overflow or clipped critical actions.
- `NFR-RESP-002`: Data-dense admin tables (rosters, fee ledgers, marks entry grids, timetables) MUST provide responsive patterns (horizontal scroll wrappers, sticky headers/identifiers, or card views on narrow screens) without breaking data integrity.
- `NFR-RESP-003`: Touch targets on mobile views (especially faculty classroom attendance marking and parent ward switching) MUST be sized comfortably to minimize mis-taps.
- `NFR-RESP-004`: Browser compatibility baseline MUST cover current major evergreen desktop and mobile browsers (exact supported browser matrix finalized in Phase 1 UX specs).

### 3.15 Observability (`NFR-OBS`)
- `NFR-OBS-001`: All backend services MUST emit **structured JSON logs** containing UTC timestamp, severity, module, correlation/trace ID, and request context—with strict **PII & secret redaction** (no passwords, tokens, raw bank/card data, or full national IDs).
- `NFR-OBS-002`: Expose runtime **metrics** (HTTP latency histograms, error rates by endpoint, JVM memory/GC, DB connection pool utilization, external gateway timeouts, queue/retry depth) ready for standard monitoring dashboards.
- `NFR-OBS-003`: Propagate a unique **correlation ID** end-to-end from incoming HTTP request through domain actions, audit logs, async jobs, and safe error responses for fast incident triage.
- `NFR-OBS-004`: Provide **health/readiness endpoints** verifying app liveliness and critical DB reachability (without exposing sensitive configuration internals publicly).
- `NFR-OBS-005`: Define actionable **alerting rules** prior to Go-Live covering app downtime, sustained 5xx errors, failed backups, webhook signature failures, reconciliation mismatches, and abnormal login/403 spikes (`OQ-020`).
