# JNCT College of Technology ERP — PostgreSQL Database Migrations & Setup Guide

These versioned **Flyway-compatible PostgreSQL migrations (`V1`–`V6`)** convert the approved Phase 0 blueprint (`docs/`) into a normalized, production-grade relational schema ready for **your own JNCT College data**.

> **Zero Real Data Inside Git:** No student rows, emails, phone numbers, or plaintext passwords are included here. You enter your own data safely via Admin UI / CSV import / local ignored SQL files.

---

## 1. Migration Order

| Version | File | Modules Covered |
| :--- | :--- | :--- |
| `V1` | `migrations/V1__iam_and_audit.sql` | `MOD-IAM` (`institutions`, `users`, `roles`, `permissions`, `user_role_assignments`, immutable `audit_logs`) |
| `V2` | `migrations/V2__academics_and_structure.sql` | `MOD-DEPT`, `MOD-ACA`, `MOD-CRS`, `MOD-SEM` |
| `V3` | `migrations/V3__people_and_admissions.sql` | `MOD-ADM`, `MOD-STD`, `MOD-FAC`, `MOD-PAR` (verified parent-child links) |
| `V4` | `migrations/V4__timetable_and_attendance.sql` | `MOD-TT`, `MOD-ATT` (duplicate-slot unique guards & override workflow) |
| `V5` | `migrations/V5__fees_payments_and_exams.sql` | `MOD-FEE`, `MOD-PAY`, `MOD-EXAM`, `MOD-RES` (append-only ledger, idempotency keys, locked marks, versioned results) |
| `V6` | `migrations/V6__communication_and_campus_r2.sql` | `MOD-COM` (MVP core), plus R2 `MOD-LIB`, `MOD-HST`, `MOD-TRN`, `MOD-PLC` |

---

## 2. How to Create & Run Locally (Windows / Linux)

1. Install **PostgreSQL 16+** (with `pgAdmin 4` or `psql` CLI).
2. Create an empty database and dedicated app user (replace placeholder password locally — do **not** commit it):
   ```sql
   CREATE DATABASE jnct_erp;
   CREATE USER jnct_app WITH PASSWORD '<YOUR_STRONG_LOCAL_PASSWORD>';
   GRANT ALL PRIVILEGES ON DATABASE jnct_erp TO jnct_app;
   ```
3. Run migrations **in order** (`V1` through `V6`) using `psql`, pgAdmin Query Tool, or automatically via **Spring Boot + Flyway** when the Java backend is added:
   ```bash
   psql -U jnct_app -d jnct_erp -f database/migrations/V1__iam_and_audit.sql
   psql -U jnct_app -d jnct_erp -f database/migrations/V2__academics_and_structure.sql
   psql -U jnct_app -d jnct_erp -f database/migrations/V3__people_and_admissions.sql
   psql -U jnct_app -d jnct_erp -f database/migrations/V4__timetable_and_attendance.sql
   psql -U jnct_app -d jnct_erp -f database/migrations/V5__fees_payments_and_exams.sql
   psql -U jnct_app -d jnct_erp -f database/migrations/V6__communication_and_campus_r2.sql
   ```
4. Copy `database/.env.example` to `.env` (already ignored by `.gitignore`) and fill in your local DB connection values.

---

## 3. Entering Your Own Real Data (Recommended Order)

1. `institutions` — Insert **1 row** for `JNCT College of Technology` (`code = 'JNCT-01'`).
2. `roles` & `permissions` — Seed the 12 canonical role codes (`SUPER_ADMIN`, `COLLEGE_ADMIN`, `PRINCIPAL`, `HOD`, `FACULTY`, `STUDENT`, `PARENT`, `ACCOUNTANT`, `LIBRARIAN`, `PLACEMENT_OFFICER`, `HOSTEL_ADMIN`, `TRANSPORT_ADMIN`).
3. `departments` → `academic_sessions` → `programs` → `holidays`.
4. `subjects` → `faculty` → `course_offerings` → `batches` / `sections`.
5. `users` (**never plaintext passwords!** — hash via BCrypt/Argon2 in Spring Security or onboarding invite link).
6. `students` (`origin = 'LEGACY_IMPORT'` for existing batches, `'ADMISSION'` for new intakes) → `student_term_enrollments`.
7. `guardians` → `parent_student_links` (**only set `VERIFIED_ACTIVE` after proof verification!**).
8. `fee_heads` → `fee_structures` → `fee_invoices` (use `idempotency_key` so re-runs never double-bill).

> **Git Safety Rule:** Save any personal CSVs or SQL seed scripts with real JNCT data as `*.private.csv` or `*.local.sql` — `.gitignore` blocks those from accidentally being committed to GitHub.

---

## 4. Key Integrity Guarantees Built Into Schema

- **Multi-institution ready**: Every institutional table includes `institution_id` referencing `institutions(id)`.
- **Exact money math**: All amounts use `NUMERIC(14, 2)` — never `FLOAT`/`DOUBLE`.
- **Immutable ledger & audit**: `fee_ledger_entries`, `payment_receipts`, and `audit_logs` are designed append-only (reversals create new rows, never `DELETE`/`UPDATE`).
- **Concurrency & idempotency**: Unique constraints prevent double attendance sessions, double bed occupancy, duplicate payment webhooks, duplicate placement applications, and double batch billing.
- **No accidental deletes**: Business records use status transitions (`ACTIVE` → `WITHDRAWN`/`GRADUATED`/`REVOKED`) instead of destructive `ON DELETE CASCADE`.
