-- V1: Identity, Access Management (MOD-IAM) & Immutable Audit Trail
-- Compatible with PostgreSQL 16+ / Flyway
-- Single-college MVP with institution_id scoping for future multi-institution expansion.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE institutions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code                    VARCHAR(32) NOT NULL UNIQUE,
    name                    VARCHAR(200) NOT NULL,
    short_name              VARCHAR(80) NOT NULL,
    city                    VARCHAR(120),
    timezone                VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    currency_code           CHAR(3) NOT NULL DEFAULT 'INR',
    attendance_threshold    NUMERIC(5, 2) NOT NULL DEFAULT 75.00 CHECK (attendance_threshold BETWEEN 0 AND 100),
    attendance_edit_hours   INTEGER NOT NULL DEFAULT 24 CHECK (attendance_edit_hours >= 0),
    exam_eligibility_mode   VARCHAR(32) NOT NULL DEFAULT 'ALLOW_WITH_OVERRIDE'
                            CHECK (exam_eligibility_mode IN ('HARD_BLOCK', 'WARN_ONLY', 'ALLOW_WITH_OVERRIDE')),
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    login_identifier        VARCHAR(160) NOT NULL,
    email                   VARCHAR(200) NOT NULL,
    full_name               VARCHAR(160) NOT NULL,
    password_hash           VARCHAR(255) NOT NULL, -- Argon2id or BCrypt ONLY; never plaintext
    status                  VARCHAR(32) NOT NULL DEFAULT 'PENDING_ACTIVATION'
                            CHECK (status IN ('PENDING_ACTIVATION', 'ACTIVE', 'LOCKED', 'DISABLED')),
    failed_login_attempts   INTEGER NOT NULL DEFAULT 0,
    locked_until            TIMESTAMPTZ,
    mfa_enabled             BOOLEAN NOT NULL DEFAULT false,
    must_change_password    BOOLEAN NOT NULL DEFAULT true,
    token_version           INTEGER NOT NULL DEFAULT 1, -- increment for immediate session revocation
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_users_inst_login UNIQUE (institution_id, login_identifier),
    CONSTRAINT uq_users_inst_email UNIQUE (institution_id, email)
);

CREATE TABLE roles (
    code                    VARCHAR(40) PRIMARY KEY,
    display_name            VARCHAR(100) NOT NULL,
    description             TEXT,
    is_platform_role        BOOLEAN NOT NULL DEFAULT false
);

-- Seed canonical 12 roles (no user accounts or passwords seeded)
INSERT INTO roles (code, display_name, is_platform_role) VALUES
    ('SUPER_ADMIN',       'Super Admin',             true),
    ('COLLEGE_ADMIN',     'College Administrator',   false),
    ('PRINCIPAL',         'Principal',               false),
    ('HOD',               'Head of Department',      false),
    ('FACULTY',           'Faculty',                 false),
    ('STUDENT',           'Student',                 false),
    ('PARENT',            'Parent / Guardian',       false),
    ('ACCOUNTANT',        'Accountant',              false),
    ('LIBRARIAN',         'Librarian',               false),
    ('PLACEMENT_OFFICER', 'Placement Officer',       false),
    ('HOSTEL_ADMIN',      'Hostel Administrator',    false),
    ('TRANSPORT_ADMIN',   'Transport Administrator', false)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE permissions (
    code                    VARCHAR(80) PRIMARY KEY,
    module_code             VARCHAR(24) NOT NULL,
    description             TEXT NOT NULL
);

CREATE TABLE role_permissions (
    role_code               VARCHAR(40) NOT NULL REFERENCES roles(code),
    permission_code         VARCHAR(80) NOT NULL REFERENCES permissions(code),
    PRIMARY KEY (role_code, permission_code)
);

CREATE TABLE user_role_assignments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    user_id                 UUID NOT NULL REFERENCES users(id),
    role_code               VARCHAR(40) NOT NULL REFERENCES roles(code),
    scope_type              VARCHAR(24) NOT NULL DEFAULT 'INSTITUTION'
                            CHECK (scope_type IN ('PLATFORM', 'INSTITUTION', 'DEPARTMENT', 'OFFERING', 'SELF')),
    scope_ref_id            UUID, -- e.g. department_id or course_offering_id
    effective_from          DATE NOT NULL DEFAULT CURRENT_DATE,
    effective_to            DATE,
    active                  BOOLEAN NOT NULL DEFAULT true,
    granted_by              UUID REFERENCES users(id),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ura_user_active ON user_role_assignments(user_id, active);

-- Append-only immutable audit log (NFR-AUD-001 to 004)
CREATE TABLE audit_logs (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID REFERENCES institutions(id),
    occurred_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    actor_user_id           UUID REFERENCES users(id),
    actor_role              VARCHAR(40),
    module_code             VARCHAR(24) NOT NULL,
    action                  VARCHAR(80) NOT NULL,
    entity_type             VARCHAR(80),
    entity_ref              VARCHAR(120),
    severity                VARCHAR(16) NOT NULL DEFAULT 'INFO' CHECK (severity IN ('INFO', 'WARNING', 'SECURITY')),
    correlation_id          VARCHAR(64) NOT NULL,
    reason                  TEXT,
    change_summary          JSONB -- redacted summary only; NEVER secrets/passwords/tokens
);

CREATE INDEX idx_audit_inst_time ON audit_logs(institution_id, occurred_at DESC);
CREATE INDEX idx_audit_entity ON audit_logs(module_code, entity_ref);
CREATE INDEX idx_audit_correlation ON audit_logs(correlation_id);
