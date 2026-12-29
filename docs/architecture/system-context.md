# System Context & Conceptual Architecture — College ERP Management System

## 1. Purpose

This document defines the **system boundary**, external actors, **high-level conceptual architecture** (Layered Modular Monolith), technology direction, and deployment topology options—without prescribing premature code structure, dependency versions, or physical SQL schemas.

---

## 2. System Context Diagram

The following diagram shows who interacts with the College ERP Management System and which external systems sit outside its trust boundary.

```mermaid
flowchart TD
    subgraph ExternalUsers["Human Users (12 Roles via Browser)"]
        GOV["Governance & Admin (Super Admin, College Admin, Principal)"]
        ACAD["Academic Staff (HOD, Faculty)"]
        LEARN["Students & Parents (Self & Ward-Scoped Portals)"]
        OPS["Operations Staff (Accountant, Librarian, Placement, Hostel, Transport)"]
    end

    subgraph ERP["College ERP Management System (Trust Boundary)"]
        WEB["Web Portal (React + TypeScript SPA)"]
        CORE["ERP Modular Monolith Backend (Java + Spring Boot)"]
        DB["Authoritative Operational Data (PostgreSQL)"]
        DOCS["Document Storage Boundary (Local Encrypted / Future Object Store)"]
    end

    subgraph ExternalSys["External Systems & Services"]
        PGW["Payment Gateway Provider (TBD - OQ-010)"]
        MSG["Email / SMS / WhatsApp / Push Providers (TBD - OQ-018)"]
        SSO["Institutional Identity / SSO (Optional Future)"]
        ELMS["External LMS (Optional Deep-Link - OQ-026)"]
        REG["Regulatory / Audit / Accounting Consumers (Export Only)"]
    end

    GOV -->|"HTTPS"| WEB
    ACAD -->|"HTTPS"| WEB
    LEARN -->|"HTTPS"| WEB
    OPS -->|"HTTPS"| WEB

    WEB -->|"REST / JSON over HTTPS"| CORE
    CORE -->|"Transactional Reads/Writes"| DB
    CORE -->|"Encrypted File I/O"| DOCS

    CORE -->|"Signed Checkout & Webhooks"| PGW
    PGW -->|"Verified Callback / Webhook"| CORE
    CORE -->|"Notification Dispatch"| MSG
    CORE -.->|"OIDC / SAML2 (Future)"| SSO
    WEB -.->|"Outbound Link (Optional)"| ELMS
    CORE -->|"CSV / PDF / Report Exports"| REG
```

### Trust Boundaries

- **Browser → Backend**: All requests cross an untrusted network boundary; HTTPS/TLS is mandatory, and the backend MUST enforce authentication, RBAC, and resource-level authorization on every request (client-side hiding is UX only, never security).
- **Payment Gateway → Backend**: Inbound webhooks are untrusted until cryptographic signature verification, timestamp validation, and idempotency checks succeed.
- **Authoritative Data vs. Derived/Cached Data**: PostgreSQL is the **single system of record** for student records, enrollments, attendance, fee ledgers, payments, receipts, marks, and published results. Future Redis caches or read replicas serve performance only and must never become unrecoverable sources of truth.

---

## 3. High-Level Conceptual Architecture (Layered Modular Monolith)

The platform starts as a **Layered Modular Monolith** deployed as a Java executable JAR on Linux, organized internally by business domain module with strict directional dependencies.

```mermaid
flowchart TD
    subgraph Edge["Edge & Static Delivery (MVP Simple -> Scale-Out Later)"]
        CLI["Web Clients (Desktop / Tablet / Mobile Browser)"]
        LB["Reverse Proxy / Load Balancer + TLS (+ Future WAF / CDN)"]
    end

    subgraph App["Spring Boot Executable JAR(s) on Linux"]
        API["Presentation / API Layer (REST Controllers, Input Validation, DTO Mapping)"]
        SEC["Cross-Cutting Security & Policy Layer (Spring Security, AuthN, RBAC + Resource AuthZ, Audit Filter)"]
        subgraph Domains["Domain Modules Layer (Strict Package Boundaries)"]
            D_PLAT["Platform: IAM, Communication, Reports (R2)"]
            D_ACAD["Academic Core: Dept, Academic, Course, Sem/Sec, Timetable, Attendance, Exam, Result"]
            D_PEO["People: Admission, Student, Parent, Faculty"]
            D_FIN["Finance: Fees, Payments"]
            D_CAMP["Campus & Future: Library, Hostel, Transport, Placement, HR, Payroll, Inventory, NAA, LMS"]
        end
        INT["Integration & Infrastructure Layer (Spring Data JPA, Payment/Messaging Adapters, File Storage, Audit Writer)"]
    end

    subgraph Data["Data & Future Scale-Out Tier"]
        PG["PostgreSQL Primary (Authoritative Store)"]
        PGR["PostgreSQL Read Replica(s) (Future Scale-Out)"]
        RED["Redis Cluster (Future Distributed Session / Cache / Rate Limit)"]
        MQ["Kafka or RabbitMQ (Future Async Burst Decoupling)"]
        OBJ["Object Storage / CDN (Future Media & Archival Docs)"]
    end

    CLI --> LB
    LB --> API
    API --> SEC
    SEC --> Domains
    Domains --> INT
    INT --> PG
    INT -.->|"Read-Heavy Queries (Future)"| PGR
    SEC -.->|"Shared State / Cache (Future)"| RED
    INT -.->|"Outbox / Async Events (Future)"| MQ
    INT -.->|"Signed Media (Future)"| OBJ
```

### Layer Responsibilities (Conceptual)

| Layer | Responsibility | Must NOT Do |
| :--- | :--- | :--- |
| **Presentation / API** | Request validation, DTO serialization, pagination parameters, idempotency headers, uniform error responses | Contain business calculations, direct JPA entity exposure, or bypass authorization |
| **Security & Policy** | Authenticate identity, establish institution context, evaluate RBAC permissions + resource-level ownership predicates, record correlation ID | Hard-code tenant assumptions or trust client-supplied role/student IDs without backend verification |
| **Domain Modules** | Enforce business rules, state transitions, invariants, emit domain events & audit records, expose explicit public service contracts | Directly query another module's internal persistence tables/repositories |
| **Integration & Infrastructure** | PostgreSQL persistence (Spring Data JPA), external gateway adapters (payment, email/SMS), file storage abstraction, audit persistence | Leak vendor-specific payloads or exceptions into core domain rules |

---

## 4. Technology Direction

Per project baseline decision (`DEC-001`), arbitrary dependency version numbers are intentionally **deferred to Phase 1** (selected against active LTS support and security advisories at scaffolding time).

| Concern | Direction | Rationale |
| :--- | :--- | :--- |
| **Frontend** | React + TypeScript | Strong typing, rich component ecosystem, responsive SPA capability, maintainable large team codebase |
| **Backend** | Java + Spring Boot + Spring Security + Spring Data JPA + Maven | Mature enterprise ecosystem, strong typing, robust security/transaction primitives, predictable Linux executable JAR packaging |
| **Database** | PostgreSQL | ACID guarantees critical for fee ledgers & academic records, rich indexing, partitioning readiness, strong ecosystem |
| **Deployment Model** | Direct Linux deployment via Java executable JARs *(Docker optional, not mandatory)* | Minimizes ops overhead while remaining compatible with systemd, reverse proxies, and future containerization if adopted |
| **Future Distributed Cache** | Redis Cluster *(only when scale/multi-node requires it)* | Shared session/rate-limiting state, hot read caching (timetables, holiday chart, notices) |
| **Future Messaging** | Kafka or RabbitMQ *(only where async justification exists)* | Decouple notification fan-out, bulk report generation, exam result spikes, webhook ingestion |
| **Future Edge & Ops** | Multiple Linux app servers, load balancer, CDN, WAF, centralized monitoring, automated backups | Horizontal scaling and defense in depth without rewriting application domain logic |

---

## 5. Multi-Institution Architecture Readiness (Conceptual)

Even though MVP serves **one college institution**:

- Every institutional domain entity is conceptually scoped under an **Institution Context** (`institution_id` concept).
- Cross-cutting request context resolves the authenticated principal's active institution strictly from server-side identity/assignment (never unverified client headers).
- Institutional policies (academic calendar dates, attendance shortage threshold, grading scheme, late fee rules, receipt numbering prefix) are modeled as **institution-scoped configuration**.
- Global platform administration (`SUPER_ADMIN`) is separated from single-institution administration (`COLLEGE_ADMIN`).

---

## 6. Conceptual Data Ownership & Cache Distinction

| Data Category | Authoritative Store | Cacheable? | Consistency Expectation |
| :--- | :--- | :--- | :--- |
| Student enrollment, status, parent-child links | PostgreSQL | Short-TTL read cache with strict invalidation only (future) | **Strong** (immediate revoke on unlink) |
| Fee invoices, ledger entries, payments, receipts, refunds | PostgreSQL | Never serve balance mutability from cache | **Strong ACID** (serializable/locked ledger operations) |
| Exam marks, locks, published results, transcripts | PostgreSQL | Published read-only summaries only (after publication) | **Strong** (immutable once locked/published) |
| Attendance session entries & edits | PostgreSQL | Aggregate percentages may use short-TTL cache invalidated on edit | **Strong** on write; near-real-time on summary |
| Notices, holiday chart, static timetable | PostgreSQL | **High cacheability** (Redis/HTTP/CDN for public assets) | Eventual short staleness acceptable (seconds–minutes) |
| Audit logs & security events | PostgreSQL (append-only) / archival store | No | **Strong append-only**, never overwritten or deleted |

---

## 7. Architectural Guardrails (Anti-Patterns to Avoid)

- **Premature microservices**: Do not split into separate deployable services until team scale or proven runtime bottlenecks justify distributed-system cost.
- **Database-as-integration-bus**: Modules must call each other's public service interfaces or internal domain events, not join arbitrarily across private module tables.
- **Client-side authorization**: Never rely on React route guards or hidden buttons to protect student, parent, faculty, or financial data.
- **Long-held database transactions over HTTP**: Never hold a PostgreSQL transaction open while calling external payment gateways or SMS/email providers.
- **Unbounded list queries**: Every collection endpoint must enforce server-side pagination and maximum page size from day one.

---

## 8. Related Documents

- [module-catalogue.md](module-catalogue.md) — Canonical 26-module definitions & boundaries
- [module-dependency-matrix.md](module-dependency-matrix.md) — Dependencies, DAG diagram, cycle analysis
- [scalability-requirements.md](scalability-requirements.md) — Workload model & horizontal scale-out stages
- [non-functional-requirements.md](../requirements/non-functional-requirements.md) — Security, availability, DR, observability NFRs
