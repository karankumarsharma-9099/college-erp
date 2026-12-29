-- V5: Fees (MOD-FEE), Payments (MOD-PAY), Examinations (MOD-EXAM) & Results (MOD-RES)
-- All financial values use exact NUMERIC(14,2). Ledger & receipts are immutable / append-only.

CREATE TABLE fee_heads (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    code                    VARCHAR(32) NOT NULL,
    name                    VARCHAR(120) NOT NULL,
    refundable              BOOLEAN NOT NULL DEFAULT false,
    tax_applicable          BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT uq_fee_head_inst_code UNIQUE (institution_id, code)
);

CREATE TABLE fee_structures (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    program_id              UUID NOT NULL REFERENCES programs(id),
    semester_no             SMALLINT NOT NULL,
    category                VARCHAR(40) NOT NULL DEFAULT 'ALL',
    version_no              INTEGER NOT NULL DEFAULT 1,
    active                  BOOLEAN NOT NULL DEFAULT true,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE fee_invoices (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    invoice_no              VARCHAR(48) NOT NULL,
    student_id              UUID NOT NULL REFERENCES students(id),
    session_id              UUID NOT NULL REFERENCES academic_sessions(id),
    source_module           VARCHAR(24) NOT NULL DEFAULT 'MOD-FEE', -- MOD-FEE, MOD-LIB, MOD-HST, MOD-TRN
    source_ref_id           VARCHAR(120) NOT NULL, -- idempotency source key
    title                   VARCHAR(200) NOT NULL,
    base_amount             NUMERIC(14, 2) NOT NULL CHECK (base_amount >= 0),
    late_fee_amount         NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (late_fee_amount >= 0),
    concession_amount       NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (concession_amount >= 0),
    paid_amount             NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
    due_date                DATE NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'UNPAID' CHECK (status IN ('UNPAID', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_invoice_inst_no UNIQUE (institution_id, invoice_no),
    CONSTRAINT uq_invoice_idempotent UNIQUE (institution_id, student_id, source_module, source_ref_id)
);

-- Immutable append-only financial ledger
CREATE TABLE fee_ledger_entries (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    invoice_id              UUID REFERENCES fee_invoices(id),
    entry_type              VARCHAR(24) NOT NULL CHECK (entry_type IN ('INVOICE_DEBIT', 'LATE_FEE_DEBIT', 'PAYMENT_CREDIT', 'CONCESSION_CREDIT', 'REFUND_REVERSAL')),
    amount                  NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    idempotency_key         VARCHAR(120) NOT NULL UNIQUE,
    external_ref            VARCHAR(120),
    created_by              UUID REFERENCES users(id),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payment_attempts (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    invoice_id              UUID NOT NULL REFERENCES fee_invoices(id),
    payer_user_id           UUID NOT NULL REFERENCES users(id),
    amount                  NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    mode                    VARCHAR(24) NOT NULL CHECK (mode IN ('ONLINE_GATEWAY', 'NEFT_RTGS', 'UPI_REF', 'DD_CHEQUE', 'CASH')),
    gateway_order_id        VARCHAR(120),
    gateway_payment_id      VARCHAR(120),
    idempotency_key         VARCHAR(120) NOT NULL UNIQUE,
    status                  VARCHAR(28) NOT NULL DEFAULT 'INITIATED'
                            CHECK (status IN ('INITIATED', 'PENDING_RECONCILIATION', 'SETTLED', 'FAILED', 'EXPIRED', 'CANCELLED')),
    webhook_verified        BOOLEAN NOT NULL DEFAULT false,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payment_receipts (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    receipt_no              VARCHAR(48) NOT NULL,
    payment_attempt_id      UUID NOT NULL UNIQUE REFERENCES payment_attempts(id),
    invoice_id              UUID NOT NULL REFERENCES fee_invoices(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    paid_by_user_id         UUID NOT NULL REFERENCES users(id),
    amount                  NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    mode                    VARCHAR(24) NOT NULL,
    external_ref            VARCHAR(120),
    status                  VARCHAR(20) NOT NULL DEFAULT 'SETTLED' CHECK (status IN ('SETTLED', 'REVERSED')),
    reversal_reason         TEXT,
    issued_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_receipt_inst_no UNIQUE (institution_id, receipt_no)
);

CREATE TABLE concession_requests (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    invoice_id              UUID NOT NULL REFERENCES fee_invoices(id),
    amount                  NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
    reason                  TEXT NOT NULL,
    requested_by            UUID NOT NULL REFERENCES users(id),
    approved_by             UUID REFERENCES users(id),
    status                  VARCHAR(24) NOT NULL DEFAULT 'PENDING_APPROVAL'
                            CHECK (status IN ('PENDING_APPROVAL', 'APPROVED', 'REJECTED')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE exam_sessions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    academic_session_id     UUID NOT NULL REFERENCES academic_sessions(id),
    name                    VARCHAR(120) NOT NULL,
    exam_type               VARCHAR(24) NOT NULL CHECK (exam_type IN ('MID_TERM', 'INTERNAL', 'PRACTICAL', 'END_TERM', 'SUPPLEMENTARY')),
    status                  VARCHAR(24) NOT NULL DEFAULT 'DRAFT'
                            CHECK (status IN ('DRAFT', 'SCHEDULED', 'MARKS_OPEN', 'LOCKED', 'COMPLETED')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE exam_marks (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    exam_session_id         UUID NOT NULL REFERENCES exam_sessions(id),
    offering_id             UUID NOT NULL REFERENCES course_offerings(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    internal_marks          NUMERIC(5, 2) CHECK (internal_marks >= 0),
    external_marks          NUMERIC(5, 2) CHECK (external_marks >= 0),
    is_absent               BOOLEAN NOT NULL DEFAULT false,
    is_malpractice          BOOLEAN NOT NULL DEFAULT false,
    locked                  BOOLEAN NOT NULL DEFAULT false,
    locked_by               UUID REFERENCES users(id),
    locked_at               TIMESTAMPTZ,
    updated_by              UUID REFERENCES users(id),
    moderation_reason       TEXT,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_exam_marks_unique UNIQUE (exam_session_id, offering_id, student_id)
);

CREATE TABLE result_snapshots (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id          UUID NOT NULL REFERENCES institutions(id),
    academic_session_id     UUID NOT NULL REFERENCES academic_sessions(id),
    student_id              UUID NOT NULL REFERENCES students(id),
    semester_no             SMALLINT NOT NULL,
    version_no              INTEGER NOT NULL DEFAULT 1,
    status                  VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
                            CHECK (status IN ('DRAFT', 'APPROVED', 'PUBLISHED', 'WITHHELD', 'SUPERSEDED')),
    withhold_reason         TEXT,
    sgpa                    NUMERIC(4, 2),
    cgpa                    NUMERIC(4, 2),
    credits_earned          NUMERIC(5, 1) DEFAULT 0,
    active_backlogs         SMALLINT DEFAULT 0,
    subjects_payload        JSONB NOT NULL, -- pre-computed immutable snapshot for result-day burst reads
    approved_by             UUID REFERENCES users(id),
    published_at            TIMESTAMPTZ,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_result_ver UNIQUE (academic_session_id, student_id, semester_no, version_no)
);

CREATE INDEX idx_results_stu_pub ON result_snapshots(student_id, status) WHERE status = 'PUBLISHED';
