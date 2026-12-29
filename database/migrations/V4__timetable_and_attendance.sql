-- V4: Timetable (MOD-TT) & Attendance (MOD-ATT)

CREATE TABLE time_slots (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    label                   VARCHAR(40) NOT NULL,
    start_time              TIME NOT NULL,
    end_time                TIME NOT NULL,
    CONSTRAINT chk_slot_time CHECK (end_time > start_time),
    CONSTRAINT uq_slot_inst_time UNIQUE (institution_id, start_time, end_time)
);

CREATE TABLE rooms (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    code                    VARCHAR(32) NOT NULL,
    room_type               VARCHAR(24) NOT NULL DEFAULT 'CLASSROOM' CHECK (room_type IN ('CLASSROOM', 'LAB', 'SEMINAR_HALL')),
    capacity                INTEGER NOT NULL DEFAULT 60 CHECK (capacity > 0),
    CONSTRAINT uq_room_inst_code UNIQUE (institution_id, code)
);

CREATE TABLE timetable_entries (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    section_id              UUID NOT NULL REFERENCES sections(id),
    offering_id             UUID NOT NULL REFERENCES course_offerings(id),
    faculty_id              UUID NOT NULL REFERENCES faculty(id),
    room_id                 UUID NOT NULL REFERENCES rooms(id),
    day_of_week             SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7), -- 1=Mon
    time_slot_id            UUID NOT NULL REFERENCES time_slots(id),
    version_no              INTEGER NOT NULL DEFAULT 1,
    status                  VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED' CHECK (status IN ('DRAFT', 'PUBLISHED', 'SUPERSEDED')),
    substitute_note         TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hard clash prevention indexes for active published slots
CREATE UNIQUE INDEX uq_tt_faculty_clash ON timetable_entries(session_id, day_of_week, time_slot_id, faculty_id) WHERE status = 'PUBLISHED';
CREATE UNIQUE INDEX uq_tt_room_clash    ON timetable_entries(session_id, day_of_week, time_slot_id, room_id) WHERE status = 'PUBLISHED';
CREATE UNIQUE INDEX uq_tt_section_clash ON timetable_entries(session_id, day_of_week, time_slot_id, section_id) WHERE status = 'PUBLISHED';

CREATE TABLE attendance_sessions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    offering_id             UUID NOT NULL REFERENCES course_offerings(id),
    faculty_id              UUID NOT NULL REFERENCES faculty(id),
    attendance_date         DATE NOT NULL,
    time_slot_id            UUID REFERENCES time_slots(id),
    is_extra_class          BOOLEAN NOT NULL DEFAULT false,
    topic_delivered         TEXT,
    locked                  BOOLEAN NOT NULL DEFAULT false,
    submitted_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prevent duplicate lecture attendance submission
CREATE UNIQUE INDEX uq_att_regular_session
    ON attendance_sessions(offering_id, attendance_date, time_slot_id)
    WHERE is_extra_class = false;

CREATE TABLE attendance_entries (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    attendance_session_id   UUID NOT NULL REFERENCES attendance_sessions(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    status                  VARCHAR(16) NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'ON_DUTY', 'MEDICAL')),
    remarks                 VARCHAR(200),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_att_entry_student UNIQUE (attendance_session_id, student_id)
);

CREATE INDEX idx_att_entries_student ON attendance_entries(student_id);

CREATE TABLE attendance_override_requests (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    attendance_entry_id     UUID NOT NULL REFERENCES attendance_entries(id),
    department_id           UUID NOT NULL REFERENCES departments(id),
    current_status          VARCHAR(16) NOT NULL,
    requested_status        VARCHAR(16) NOT NULL CHECK (requested_status IN ('PRESENT', 'ABSENT', 'LATE', 'ON_DUTY', 'MEDICAL')),
    reason                  TEXT NOT NULL,
    requested_by            UUID NOT NULL REFERENCES users(id),
    status                  VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    reviewed_by             UUID REFERENCES users(id),
    review_remarks          TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    reviewed_at             TIMESTAMPTZ
);
