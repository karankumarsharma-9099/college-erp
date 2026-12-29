# Scalability Requirements & Workload Model — College ERP Management System

## 1. Strategic Objective & Honesty Statement

- **Long-Term Design Ambition**: Architect the platform so it *can* evolve horizontally to support **up to 1,000,000 concurrently connected or active users** under a clearly defined, verified workload profile (e.g., multi-institution SaaS or statewide university network scenario).
- **Important Disclaimer**: Phase 0 does **NOT** claim that 1 million concurrent user capacity is achieved, guaranteed, or achievable on a single Linux server or default deployment. No server hardware specs or throughput guarantees are invented here. Capacity is only claimed **after** workload validation, infrastructure sizing, and reproducible load testing against realistic traffic patterns.

---

## 2. Decomposition of Scalability Dimensions

"1 million users" is meaningless unless broken down into independent engineering metrics:

| Dimension | Definition | Why It Must Be Analyzed Separately | Typical College ERP Pattern |
| :--- | :--- | :--- | :--- |
| **1. Registered / Total Users** | Total active accounts stored in `MOD-IAM` (students, parents, faculty, staff, alumni) | Drives storage volume, index sizes, backup time—NOT instantaneous CPU load | 1 single college: thousands to tens of thousands; multi-institution horizon: up to millions (`OQ-021`) |
| **2. Concurrent Authenticated Users** | Users holding an active valid login session/token simultaneously (idle or active) | Drives session storage (if stateful/Redis), token verification overhead, memory footprint | High during exam result morning or fee deadline day; mostly idle between clicks |
| **3. Active Users Making API Requests** | Subset actively clicking/fetching/submitting within a rolling short window (e.g., 1 min) | Drives application worker threads, CPU, DB connections, and cache hit ratio | Typically a small fraction of concurrent authenticated users except during synchronized bursts |
| **4. Requests Per Second (RPS)** | Steady-state vs. peak HTTP/API requests arriving per second (excluding CDN-cached static assets) | Primary driver for horizontal app server count, LB sizing, and PostgreSQL QPS | Example calculation formula shown in Section 3 (NOT a guarantee) |
| **5. Peak Traffic Bursts** | Short, sharp spikes (e.g., result declaration at 10:00 AM, morning attendance bell, fee deadline hour, placement registration opening) | Causes thundering herds, cache stampedes, lock contention, queue backlogs | Often **5× to 20×+** higher than daily average *(unvalidated placeholder; see `OQ-022`)* |
| **6. Average Request Frequency** | Requests per active user per minute/session (including dashboard fan-out API calls) | Determines whether one page load causes 1 aggregated call or 10 separate API calls | Portal dashboards easily trigger multiple widget queries unless composed efficiently |
| **7. Read / Write Distribution** | Ratio of read (`GET`) vs. write (`POST`/`PUT`/`PATCH`) operations | Reads scale easily with caching/replicas; writes contend on PostgreSQL primary & ACID locks | Expected heavily **read-dominant** (~85–95% reads during portals/results), with concentrated **write bursts** during attendance marking, payment webhooks, and marks submission |
| **8. Database Workload** | Query complexity, row scans, index contention, connection pool saturation, hot-row locks, write amplification (audit logs) | PostgreSQL primary is usually the first bottleneck before stateless Spring Boot JARs | Receipt sequence counters, attendance rollups, and result release queries are classic hot spots |
| **9. Long-Lived Connections** | Persistent WebSockets / SSE streams kept open for live notifications or dashboards | Consumes OS file descriptors, memory, proxy connection limits independently of RPS | **Not required in MVP** (`DEC-006`); standard polling/on-load refresh avoids idle socket exhaustion |

---

## 3. Configurable Workload Model (Formula-Based — Replace `TBD` Before Sizing)

Instead of inventing fake capacity guarantees, Phase 0 defines a **parameterized workload model**. Populate actual institutional values in `OQ-021`–`OQ-023` prior to Phase 1/Release load-test design.

### 3.1 Parameters

| Parameter | Symbol | Single-College MVP Pilot | Horizon Scenario (1M Ambition) | Status |
| :--- | :---: | :--- | :--- | :--- |
| Total Registered Users | $U_{\text{total}}$ | `TBD` (e.g., 2,000–30,000 placeholder range) | Up to 1,000,000+ (multi-college) | Validate (`OQ-021`) |
| Concurrent Authenticated Users | $U_{\text{conc}}$ | `TBD` | 1,000,000 *(design ambition)* | Validate (`OQ-021`) |
| Active Requesting Fraction (per minute) | $f_{\text{active}}$ | `TBD` | `TBD` (configurable assumption) | Validate (`OQ-022`) |
| API Calls per Active User per Minute | $r_{\text{user}}$ | `TBD` | `TBD` (depends on BFF aggregation) | Validate (`OQ-022`) |
| Burst Multiplier (peak vs. steady active) | $B$ | `TBD` | `TBD` (e.g., result release / fee deadline) | Validate (`OQ-022`) |
| Read / Write Ratio | $R : W$ | `TBD` | `TBD` | Validate (`OQ-022`) |
| Avg DB Queries per API Request | $q_{\text{req}}$ | `TBD` | `TBD` (post-cache miss rate $m$) | Measure in Phase 1 |
| Target Cache Hit Ratio (hot reads) | $h$ | `0%` (MVP no Redis required initially) | `TBD` (notices, holiday, timetable, published results) | Measure via benchmarks |

### 3.2 Illustrative Math Only (How Sizing Will Be Computed — *Not* A Guarantee)

$$
\text{Steady RPS} = \frac{U_{\text{conc}} \times f_{\text{active}} \times r_{\text{user}}}{60}
$$

$$
\text{Peak RPS} = \text{Steady RPS} \times B
$$

$$
\text{Effective DB Read QPS} \approx \text{Peak RPS} \times R \times q_{\text{read}} \times (1 - h)
$$

$$
\text{Effective DB Write QPS} \approx \text{Peak RPS} \times W \times q_{\text{write}}
$$

**Illustrative Hypothetical Example *(purely to show sensitivity — NOT measured targets)*:**
- If 1,000,000 concurrent authenticated users are **10% active** in a given minute ($f_{\text{active}} = 0.10$), issuing **3 API calls/min** ($r_{\text{user}} = 3$), steady RPS = **5,000 RPS**.
- If a result-declaration burst pushes **60% active** with **6 API calls/min** and no coalescing, Peak RPS jumps to **60,000 RPS**.
- Therefore, **caching published read-only results, serving static SPA via CDN, composing dashboard calls, and avoiding unnecessary WebSockets** radically alters infrastructure needs by an order of magnitude!

---

## 4. High-Load Campus Event Profiles

| Event Scenario | Primary Load Characteristic | Key Risk / Bottleneck | Required Architectural Mitigation (Design Direction) |
| :--- | :--- | :--- | :--- |
| **Morning Attendance Burst** (e.g., 9:00–9:30 AM) | High concurrent **write** burst across faculty submissions + student/parent refreshes | Lock contention on student summary rollups; DB write spikes | Batch per-session insert inside one transaction; compute aggregates incrementally or asynchronously instead of locking whole-table scans |
| **Result Declaration Day** | Extreme **read spike** (10×–20×+) on `MOD-RES` + auth logins | Cache stampede, slow SGPA joins, DB CPU saturation, thundering herd login | Pre-compute and store immutable published result snapshots; serve read-through cache (Redis/CDN) with jittered TTL and request coalescing; stagger notifications |
| **Fee Payment Deadline** | Mixed **read** (invoices) + critical **write** (gateway checkout, webhooks, receipt sequence) | Sequence counter lock contention; duplicate webhook posting; gateway timeout holding DB connections | Strict idempotency keys; never hold DB tx during gateway HTTP call; avoid naive `SELECT MAX()+1` lock; design receipt numbering strategy in Phase 1 (`OQ-012`) |
| **Placement Drive Opening** | Short **write/read burst** for limited-seat or deadline-driven registration | Duplicate applications, race conditions on eligibility checks | Unique constraint on `(drive_id, student_id)` + pre-evaluated eligibility snapshot + indexed lookup |
| **Mass Notice / Exam Circular** | One admin write → tens/hundreds of thousands of recipient deliveries | Blocking HTTP request during email/SMS fan-out | Never fan out synchronously inside the publish API; use batched job table (MVP) → async broker (Kafka/RabbitMQ) when scale requires |
| **Semester Report / Audit Export** | Heavy sequential scans & PDF/CSV generation | Memory exhaustion in JARs, DB replica lag, starving OLTP traffic | Streamed cursor exports, async background job status, dedicated read replica in scale-out stage |

---

## 5. Phased Horizontal Scaling Path (Triggered by Measured Thresholds)

| Stage | Trigger Condition | Architecture Configuration | What Remains Unchanged |
| :--- | :--- | :--- | :--- |
| **Stage 1 — Single-College MVP** | Initial pilot & single-college operation | 1–2 Linux servers running Spring Boot executable JAR (systemd) + reverse proxy/TLS + PostgreSQL primary + local encrypted doc store + automated off-host backups | Modular monolith domain boundaries, stateless HTTP design, pagination, audit logs, idempotency |
| **Stage 2 — HA & Read Offload** | Need zero-downtime deploys or sustained DB CPU/read saturation | Load balancer + ≥2 stateless Spring Boot JAR nodes + Redis (shared sessions/rate-limit/hot cache) + PostgreSQL primary/standby + read replica for dashboards/reports + PgBouncer | Same JAR artifact; zero domain rewrite |
| **Stage 3 — Async Decoupling & Edge** | Burst spikes (`result day`, mass notifications, heavy exports) exceed Stage 2 | CDN for React SPA & signed static media + WAF + object storage + Kafka/RabbitMQ for notifications/exports/outbox events + partitioned high-volume tables (`attendance`, `audit`, `notifications`) | Modular monolith core remains cohesive unless a specific module proves isolated extreme load |
| **Stage 4 — Multi-Institution / 1M Horizon** | Multi-college onboarding or sustained verified traffic approaching 1M concurrent ambition | Auto-scaled stateless app pool + Redis Cluster + sharded/federated PostgreSQL or selective domain extraction (e.g., Notification Service, Result Read Service, Auth Edge) backed by load-test evidence | Domain contracts, `institution_id` scoping, RBAC + resource-level authz invariants |

---

## 6. Day-1 Design Rules That Preserve Scalability (Without Adding MVP Complexity)

Even in Stage 1 (MVP), code MUST follow these zero-bloat rules (enforced in Phase 1 reviews):

1. **Stateless Application Tier**: No local in-memory HTTP session pinning or local temp files required to survive across requests (except transient streaming buffers).
2. **Mandatory Pagination & Bounds**: Zero unbounded list endpoints; enforce default and max page size server-side.
3. **Avoid N+1 Queries**: Design JPA fetch boundaries deliberately for dashboards, rosters, and ledgers.
4. **No Synchronous External Fan-Out**: Outbound emails/SMS/report PDFs run outside user-facing database transactions.
5. **Pre-Aggregated Read Models Where Justified**: Attendance summaries and published results are stored/snapshot-backed rather than re-computed across millions of rows on every page refresh.
6. **Avoid Long-Lived Sockets in MVP**: Use standard HTTP requests; introduce SSE/WebSockets only with a dedicated gateway tier if a verified business need emerges (`DEC-006`).
7. **Benchmark Before Optimizing**: Load-testing scripts (Phase 1/Wave 6) measure p50/p95/p99 latency, error rate, and DB CPU under confirmed workload targets (`OQ-021`–`OQ-023`).
