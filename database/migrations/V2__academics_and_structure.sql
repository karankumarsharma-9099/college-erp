-- V2: Departments (MOD-DEPT), Academics (MOD-ACA), Courses (MOD-CRS), Semesters & Sections (MOD-SEM)

CREATE TABLE departments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    code                    VARCHAR(24) NOT NULL,
    name                    VARCHAR(160) NOT NULL,
    short_name              VARCHAR(40) NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_dept_inst_code UNIQUE (institution_id, code)
);

-- Stores HOD appointment strictly by user_id to prevent MOD-DEPT <-> MOD-FAC cycle
CREATE TABLE hod_appointments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    department_id           UUID NOT NULL REFERENCES departments(id),
    hod_user_id             UUID NOT NULL REFERENCES users(id),
    effective_from          DATE NOT NULL,
    effective_to            DATE,
    active                  BOOLEAN NOT NULL DEFAULT true,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_hod_dates CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

CREATE TABLE academic_sessions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    code                    VARCHAR(40) NOT NULL,
    label                   VARCHAR(100) NOT NULL,
    start_date              DATE NOT NULL,
    end_date                DATE NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'PLANNED'
                            CHECK (status IN ('PLANNED', 'ACTIVE', 'CLOSED', 'ARCHIVED')),
    is_default              BOOLEAN NOT NULL DEFAULT false,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_session_inst_code UNIQUE (institution_id, code),
    CONSTRAINT chk_session_dates CHECK (end_date > start_date)
);

CREATE TABLE programs (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    department_id           UUID NOT NULL REFERENCES departments(id),
    code                    VARCHAR(32) NOT NULL,
    name                    VARCHAR(160) NOT NULL,
    regulation_scheme       VARCHAR(40) NOT NULL DEFAULT 'CBCS-2026',
    total_semesters         SMALLINT NOT NULL CHECK (total_semesters BETWEEN 1 AND 12),
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    CONSTRAINT uq_program_inst_code UNIQUE (institution_id, code)
);

CREATE TABLE holidays (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    department_id           UUID REFERENCES departments(id), -- NULL = institution-wide holiday
    holiday_date            DATE NOT NULL,
    name                    VARCHAR(160) NOT NULL,
    holiday_type            VARCHAR(24) NOT NULL CHECK (holiday_type IN ('PUBLIC', 'ACADEMIC', 'FESTIVAL')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_holidays_session_date ON holidays(session_id, holiday_date);

CREATE TABLE subjects (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    department_id           UUID NOT NULL REFERENCES departments(id),
    code                    VARCHAR(32) NOT NULL,
    title                   VARCHAR(200) NOT NULL,
    subject_type            VARCHAR(20) NOT NULL CHECK (subject_type IN ('THEORY', 'LAB', 'ELECTIVE', 'PROJECT', 'HYBRID')),
    credits                 NUMERIC(4, 1) NOT NULL CHECK (credits >= 0),
    max_internal_marks      NUMERIC(5, 2) NOT NULL DEFAULT 30,
    max_external_marks      NUMERIC(5, 2) NOT NULL DEFAULT 70,
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    CONSTRAINT uq_subject_inst_code UNIQUE (institution_id, code)
);

CREATE TABLE batches (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    program_id              UUID NOT NULL REFERENCES programs(id),
    label                   VARCHAR(32) NOT NULL, -- e.g. '2025-2029'
    start_year              SMALLINT NOT NULL,
    end_year                SMALLINT NOT NULL,
    CONSTRAINT uq_batch_prog_label UNIQUE (program_id, label)
);

CREATE TABLE sections (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    program_id              UUID NOT NULL REFERENCES programs(id),
    batch_id                UUID NOT NULL REFERENCES batches(id),
    semester_no             SMALLINT NOT NULL CHECK (semester_no BETWEEN 1 AND 12),
    section_code            VARCHAR(16) NOT NULL, -- e.g. 'A', 'B'
    capacity                INTEGER NOT NULL DEFAULT 60 CHECK (capacity > 0),
    CONSTRAINT uq_section_unique UNIQUE (session_id, program_id, batch_id, semester_no, section_code)
);

CREATE TABLE course_offerings (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    subject_id              UUID NOT NULL REFERENCES subjects(id),
    section_id              UUID NOT NULL REFERENCES sections(id),
    max_internal_marks      NUMERIC(5, 2) NOT NULL,
    max_external_marks      NUMERIC(5, 2) NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED')),
    CONSTRAINT uq_offering_session_subj_sec UNIQUE (session_id, subject_id, section_id)
);
