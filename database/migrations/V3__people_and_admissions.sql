-- V3: Admissions (MOD-ADM), Students (MOD-STD), Faculty (MOD-FAC) & Parents (MOD-PAR)

CREATE TABLE admission_cycles (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    program_id              UUID NOT NULL REFERENCES programs(id),
    intake_quota            INTEGER NOT NULL CHECK (intake_quota > 0),
    opens_on                DATE NOT NULL,
    closes_on               DATE NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('DRAFT', 'OPEN', 'CLOSED')),
    CONSTRAINT chk_adm_dates CHECK (closes_on >= opens_on)
);

CREATE TABLE admission_applications (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    cycle_id                UUID NOT NULL REFERENCES admission_cycles(id),
    application_no          VARCHAR(40) NOT NULL,
    applicant_name          VARCHAR(160) NOT NULL,
    email                   VARCHAR(200) NOT NULL,
    phone                   VARCHAR(32),
    score_percent           NUMERIC(5, 2),
    docs_verified           BOOLEAN NOT NULL DEFAULT false,
    status                  VARCHAR(24) NOT NULL DEFAULT 'SUBMITTED'
                            CHECK (status IN ('SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'OFFERED', 'WAITLISTED', 'CONVERTED', 'REJECTED')),
    decision_remarks        TEXT,
    submitted_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_adm_inst_no UNIQUE (institution_id, application_no)
);

CREATE TABLE students (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    user_id                 UUID UNIQUE REFERENCES users(id),
    admission_app_id        UUID UNIQUE REFERENCES admission_applications(id), -- prevents duplicate conversion
    roll_no                 VARCHAR(48) NOT NULL,
    full_name               VARCHAR(160) NOT NULL,
    email                   VARCHAR(200) NOT NULL,
    phone                   VARCHAR(32),
    gender                  VARCHAR(24),
    date_of_birth           DATE,
    department_id           UUID NOT NULL REFERENCES departments(id),
    program_id              UUID NOT NULL REFERENCES programs(id),
    batch_id                UUID NOT NULL REFERENCES batches(id),
    category                VARCHAR(40),
    address                 TEXT,
    origin                  VARCHAR(24) NOT NULL DEFAULT 'ADMISSION'
                            CHECK (origin IN ('ADMISSION', 'LEGACY_IMPORT')),
    status                  VARCHAR(24) NOT NULL DEFAULT 'ACTIVE'
                            CHECK (status IN ('ENROLLED', 'ACTIVE', 'ON_LEAVE', 'DETAINED', 'SUSPENDED', 'WITHDRAWN', 'GRADUATED')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_students_inst_roll UNIQUE (institution_id, roll_no)
);

CREATE INDEX idx_students_dept_prog ON students(institution_id, department_id, program_id, status);

CREATE TABLE student_term_enrollments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    section_id              UUID NOT NULL REFERENCES sections(id),
    semester_no             SMALLINT NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                            CHECK (status IN ('ACTIVE', 'PROMOTED', 'DETAINED', 'WITHDRAWN')),
    enrolled_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_stu_term_active UNIQUE (student_id, session_id, semester_no)
);

CREATE TABLE faculty (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    user_id                 UUID UNIQUE REFERENCES users(id),
    employee_code           VARCHAR(40) NOT NULL,
    full_name               VARCHAR(160) NOT NULL,
    email                   VARCHAR(200) NOT NULL,
    phone                   VARCHAR(32),
    department_id           UUID NOT NULL REFERENCES departments(id),
    designation             VARCHAR(100) NOT NULL,
    qualification           VARCHAR(120),
    specialization          VARCHAR(160),
    joining_date            DATE,
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                            CHECK (status IN ('ACTIVE', 'ON_LEAVE', 'VISITING', 'RESIGNED', 'INACTIVE')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_faculty_inst_code UNIQUE (institution_id, employee_code)
);

CREATE TABLE offering_faculty_assignments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    offering_id             UUID NOT NULL REFERENCES course_offerings(id),
    faculty_id              UUID NOT NULL REFERENCES faculty(id),
    assignment_role         VARCHAR(24) NOT NULL DEFAULT 'PRIMARY' CHECK (assignment_role IN ('PRIMARY', 'CO_FACULTY', 'LAB_MENTOR')),
    active                  BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT uq_off_fac UNIQUE (offering_id, faculty_id)
);

CREATE TABLE guardians (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    user_id                 UUID UNIQUE REFERENCES users(id),
    full_name               VARCHAR(160) NOT NULL,
    email                   VARCHAR(200) NOT NULL,
    phone                   VARCHAR(32) NOT NULL,
    address                 TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_guardian_inst_email UNIQUE (institution_id, email)
);

-- Critical privacy table: ONLY status = 'VERIFIED_ACTIVE' grants ward access (RLA-003)
CREATE TABLE parent_student_links (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    guardian_id             UUID NOT NULL REFERENCES guardians(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    relationship            VARCHAR(24) NOT NULL CHECK (relationship IN ('FATHER', 'MOTHER', 'GUARDIAN')),
    primary_contact         BOOLEAN NOT NULL DEFAULT false,
    billing_contact         BOOLEAN NOT NULL DEFAULT false,
    emergency_contact       BOOLEAN NOT NULL DEFAULT false,
    status                  VARCHAR(28) NOT NULL DEFAULT 'PENDING_VERIFICATION'
                            CHECK (status IN ('PENDING_VERIFICATION', 'VERIFIED_ACTIVE', 'SUSPENDED', 'REVOKED')),
    verification_evidence   TEXT,
    verified_by             UUID REFERENCES users(id),
    verified_at             TIMESTAMPTZ,
    revoked_reason          TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_parent_student UNIQUE (guardian_id, student_id)
);

CREATE INDEX idx_psl_guardian_status ON parent_student_links(guardian_id, status);
