-- V6: Communication (MOD-COM MVP Core) + Release 2 Campus Services (LIB, HST, TRN, PLC)

CREATE TABLE notices (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    title                   VARCHAR(220) NOT NULL,
    body                    TEXT NOT NULL,
    category                VARCHAR(24) NOT NULL CHECK (category IN ('NEWS', 'NOTICE', 'CIRCULAR', 'HOLIDAY', 'EXAM', 'FEE', 'PLACEMENT')),
    audience_scope          VARCHAR(24) NOT NULL DEFAULT 'INSTITUTION' CHECK (audience_scope IN ('INSTITUTION', 'ROLE', 'DEPARTMENT', 'OFFERING', 'ROUTE')),
    audience_ref_id         UUID,
    pinned                  BOOLEAN NOT NULL DEFAULT false,
    status                  VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED' CHECK (status IN ('DRAFT', 'PUBLISHED', 'EXPIRED', 'RETRACTED')),
    expires_at              TIMESTAMPTZ,
    posted_by               UUID NOT NULL REFERENCES users(id),
    posted_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notification_deliveries (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    notice_id               UUID REFERENCES notices(id),
    recipient_user_id       UUID NOT NULL REFERENCES users(id),
    channel                 VARCHAR(16) NOT NULL DEFAULT 'IN_APP' CHECK (channel IN ('IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH')),
    status                  VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'READ', 'FAILED')),
    retry_count             SMALLINT NOT NULL DEFAULT 0,
    read_at                 TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- MOD-LIB (Release 2)
CREATE TABLE library_books (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    isbn                    VARCHAR(32),
    title                   VARCHAR(220) NOT NULL,
    author                  VARCHAR(160),
    category                VARCHAR(80),
    shelf_location          VARCHAR(64)
);

CREATE TABLE library_copies (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    book_id                 UUID NOT NULL REFERENCES library_books(id),
    accession_no            VARCHAR(48) NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE'
                            CHECK (status IN ('AVAILABLE', 'ISSUED', 'RESERVED', 'DAMAGED', 'LOST')),
    CONSTRAINT uq_copy_inst_acc UNIQUE (institution_id, accession_no)
);

CREATE TABLE library_loans (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    copy_id                 UUID NOT NULL REFERENCES library_copies(id),
    borrower_user_id        UUID NOT NULL REFERENCES users(id),
    issued_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    due_date                DATE NOT NULL,
    returned_at             TIMESTAMPTZ,
    fine_amount             NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (fine_amount >= 0),
    status                  VARCHAR(20) NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'RETURNED', 'OVERDUE', 'LOST'))
);

-- MOD-HST (Release 2)
CREATE TABLE hostel_blocks (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    name                    VARCHAR(80) NOT NULL,
    CONSTRAINT uq_block_inst_name UNIQUE (institution_id, name)
);

CREATE TABLE hostel_beds (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    block_id                UUID NOT NULL REFERENCES hostel_blocks(id),
    room_no                 VARCHAR(32) NOT NULL,
    bed_label               VARCHAR(16) NOT NULL,
    room_type               VARCHAR(24) NOT NULL,
    fee_per_term            NUMERIC(14, 2) NOT NULL CHECK (fee_per_term >= 0),
    status                  VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE')),
    occupant_student_id     UUID UNIQUE REFERENCES students(id), -- one active bed per student
    CONSTRAINT uq_bed_room UNIQUE (block_id, room_no, bed_label)
);

-- MOD-TRN (Release 2)
CREATE TABLE transport_routes (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    route_no                VARCHAR(32) NOT NULL,
    name                    VARCHAR(120) NOT NULL,
    vehicle_no              VARCHAR(40),
    capacity                INTEGER NOT NULL CHECK (capacity > 0),
    insurance_expiry        DATE,
    CONSTRAINT uq_route_inst_no UNIQUE (institution_id, route_no)
);

CREATE TABLE transport_stops (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id                UUID NOT NULL REFERENCES transport_routes(id),
    stop_name               VARCHAR(120) NOT NULL,
    pickup_time             TIME,
    fee_per_term            NUMERIC(14, 2) NOT NULL CHECK (fee_per_term >= 0),
    stop_order              SMALLINT NOT NULL
);

CREATE TABLE transport_passes (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    route_id                UUID NOT NULL REFERENCES transport_routes(id),
    stop_id                 UUID NOT NULL REFERENCES transport_stops(id),
    holder_user_id          UUID NOT NULL REFERENCES users(id),
    status                  VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CANCELLED')),
    issued_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- MOD-PLC (Release 2)
CREATE TABLE placement_drives (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    company_name            VARCHAR(160) NOT NULL,
    role_title              VARCHAR(160) NOT NULL,
    package_notes           VARCHAR(80),
    location                VARCHAR(120),
    drive_date              DATE,
    application_deadline    TIMESTAMPTZ NOT NULL,
    min_cgpa                NUMERIC(4, 2) NOT NULL DEFAULT 0,
    max_backlogs            SMALLINT NOT NULL DEFAULT 0,
    allowed_department_ids  UUID[] NOT NULL DEFAULT '{}',
    description             TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE placement_applications (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    drive_id                UUID NOT NULL REFERENCES placement_drives(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    status                  VARCHAR(24) NOT NULL DEFAULT 'APPLIED'
                            CHECK (status IN ('APPLIED', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'ACCEPTED', 'DECLINED', 'REJECTED')),
    applied_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_plc_app_unique UNIQUE (drive_id, student_id)
);
