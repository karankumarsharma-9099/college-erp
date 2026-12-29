import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AttendanceStatus,
  DemoUser,
  ErpState,
  NavSectionId,
  Notice,
  PaymentReceipt,
  RoleCode,
  TimetableSlot,
} from '../types/erp';
import { INITIAL_ERP_STATE, SEED_STORAGE_KEY } from '../data/seedData';
import { ROLE_MAP, NAV_ITEMS, getVerifiedWards } from '../data/rbac';

interface Toast {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ErpContextValue {
  state: ErpState;
  currentUser: DemoUser;
  isAuthenticated: boolean;
  activeSessionId: string;
  activeWardId: string | null;
  activeNav: NavSectionId;
  toasts: Toast[];
  setActiveNav: (nav: NavSectionId) => void;
  setActiveSessionId: (sessionId: string) => void;
  setActiveWardId: (wardId: string) => void;
  loginAsRole: (role: RoleCode) => void;
  logout: () => void;
  resetDemoData: () => void;
  notify: (message: string, tone?: Toast['tone']) => void;
  dismissToast: (id: string) => void;
  // Core domain actions (all audit-logged & rule-enforced)
  submitAttendance: (payload: {
    offeringId: string;
    date: string;
    slotLabel: string;
    topic: string;
    entries: Record<string, AttendanceStatus>;
  }) => { ok: boolean; error?: string };
  requestAttendanceOverride: (payload: {
    recordId: string;
    offeringId: string;
    departmentId: string;
    studentId: string;
    currentStatus: AttendanceStatus;
    requestedStatus: AttendanceStatus;
    reason: string;
  }) => void;
  reviewAttendanceOverride: (reqId: string, decision: 'APPROVED' | 'REJECTED', remarks: string) => void;
  payInvoice: (payload: {
    invoiceId: string;
    amount: number;
    mode: PaymentReceipt['mode'];
    referenceNo: string;
  }) => { ok: boolean; receiptNo?: string; error?: string };
  refundReceipt: (receiptId: string, reason: string) => void;
  reviewConcession: (concessionId: string, decision: 'APPROVED' | 'REJECTED') => void;
  requestConcession: (studentId: string, invoiceId: string, amount: number, reason: string) => void;
  generateBatchInvoice: (sessionId: string, departmentId: string, amount: number, title: string) => number;
  saveExamMark: (offeringId: string, studentId: string, internalMarks: number, externalMarks: number, absent: boolean, reason?: string) => void;
  lockOfferingMarks: (offeringId: string) => void;
  publishResult: (resultId: string) => void;
  withholdResult: (resultId: string, reason: string) => void;
  publishNotice: (notice: Omit<Notice, 'id' | 'postedAt' | 'postedBy' | 'postedByRole' | 'readBy'>) => void;
  markNoticeRead: (noticeId: string) => void;
  convertAdmission: (admissionId: string) => void;
  toggleParentLinkStatus: (linkId: string, status: 'VERIFIED_ACTIVE' | 'REVOKED') => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => { ok: boolean; error?: string };
  issueLibraryBook: (bookId: string, studentId: string) => { ok: boolean; error?: string };
  returnLibraryBook: (loanId: string) => void;
  allocateHostelBed: (bedId: string, studentId: string) => { ok: boolean; error?: string };
  checkoutHostelBed: (bedId: string) => void;
  addHostelComplaint: (studentId: string, roomNo: string, issue: string) => void;
  allocateTransportPass: (routeId: string, stopName: string, studentId: string) => { ok: boolean; error?: string };
  applyPlacementDrive: (driveId: string, studentId: string) => { ok: boolean; error?: string };
  updateApplicationStatus: (driveId: string, studentId: string, status: 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'ACCEPTED' | 'REJECTED') => void;
  registerActivity: (activityId: string, studentId: string) => void;
  submitLmsAssignment: (resourceId: string, studentId: string) => void;
  updatePolicy: (patch: Partial<ErpState['activeInstitution']>) => void;
  // User-supplied own data management
  clearToEmptyDatabase: () => void;
  importJsonState: (rawJson: string) => { ok: boolean; error?: string };
  addDepartment: (payload: { code: string; name: string; shortName: string; hodName: string; program: string }) => { ok: boolean; error?: string };
  addAcademicSession: (payload: { label: string; startDate: string; endDate: string; status: 'ACTIVE' | 'PLANNED' | 'ARCHIVED' }) => void;
  addHoliday: (payload: { date: string; name: string; type: 'PUBLIC' | 'ACADEMIC' | 'FESTIVAL' }) => void;
  addFacultyMember: (payload: { employeeCode: string; name: string; email: string; phone: string; departmentId: string; designation: string; specialization: string }) => { ok: boolean; error?: string };
  addCourseOffering: (payload: { code: string; title: string; departmentId: string; semester: number; section: string; credits: number; type: 'THEORY' | 'LAB' | 'ELECTIVE'; facultyId: string }) => { ok: boolean; error?: string };
  addStudentRecord: (payload: { rollNo: string; name: string; email: string; phone: string; departmentId: string; program: string; batch: string; semester: number; section: string; category?: string }) => { ok: boolean; error?: string };
  bulkImportStudents: (rows: Array<{ rollNo: string; name: string; email: string; phone: string; departmentCode: string; program: string; batch: string; semester: number; section: string; category?: string }>) => { added: number; skipped: number };
}

const ErpContext = createContext<ErpContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
}

function nowStamp(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function loadInitialState(): ErpState {
  try {
    const raw = localStorage.getItem(SEED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ErpState;
      if (parsed && parsed.students && parsed.sessions) return parsed;
    }
  } catch {
    // ignore corrupt local cache
  }
  return INITIAL_ERP_STATE;
}

export const ErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ErpState>(loadInitialState);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [currentRole, setCurrentRole] = useState<RoleCode>('STUDENT');
  const [activeSessionId, setActiveSessionId] = useState<string>('SES-2026-ODD');
  const [activeNav, setActiveNav] = useState<NavSectionId>('dashboard');
  const [activeWardId, setActiveWardIdState] = useState<string | null>('STU-101');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const currentUser = ROLE_MAP[currentRole].demoUser;

  useEffect(() => {
    try {
      localStorage.setItem(SEED_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full/unavailable
    }
  }, [state]);

  const notify = useCallback((message: string, tone: Toast['tone'] = 'info') => {
    const id = makeId('TST');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const appendAudit = (
    draft: ErpState,
    module: string,
    action: string,
    entityRef: string,
    summary: string,
    severity: 'INFO' | 'WARNING' | 'SECURITY' = 'INFO'
  ): ErpState => ({
    ...draft,
    auditLogs: [
      {
        id: makeId('AUD'),
        timestamp: nowStamp(),
        actorId: currentUser.id,
        actorName: currentUser.name,
        actorRole: currentUser.role,
        module,
        action,
        entityRef,
        summary,
        severity,
        correlationId: `corr-${Math.random().toString(16).slice(2, 10)}`,
      },
      ...draft.auditLogs,
    ],
  });

  const loginAsRole = useCallback(
    (role: RoleCode) => {
      setCurrentRole(role);
      setIsAuthenticated(true);
      const user = ROLE_MAP[role].demoUser;
      // Ensure active nav is permitted for this role
      const currentAllowed = NAV_ITEMS.find((i) => i.id === activeNav)?.allowedRoles.includes(role);
      if (!currentAllowed) {
        setActiveNav('dashboard');
      }
      if (role === 'PARENT') {
        const wards = getVerifiedWards(state, user);
        setActiveWardIdState(wards[0] ?? null);
      }
      notify(`Signed in as ${user.name} (${ROLE_MAP[role].label})`, 'success');
    },
    [activeNav, notify, state]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    notify('Signed out securely. Session invalidated.', 'info');
  }, [notify]);

  const setActiveWardId = useCallback(
    (wardId: string) => {
      if (currentUser.role !== 'PARENT') return;
      const verified = getVerifiedWards(state, currentUser);
      if (!verified.includes(wardId)) {
        // RLA-003 / RLA-004 fail-closed audit
        setState((prev) =>
          appendAudit(
            prev,
            'MOD-PAR',
            'WARD_TAMPER_BLOCKED',
            wardId,
            `Rejected unauthorized ward switch attempt to ${wardId}`,
            'SECURITY'
          )
        );
        notify('Access denied: Ward link is not verified or revoked (RLA-003).', 'error');
        return;
      }
      setActiveWardIdState(wardId);
      const w = state.students.find((s) => s.id === wardId);
      notify(`Parent Desk switched to ward: ${w?.name ?? wardId}`, 'info');
    },
    [currentUser, notify, state]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(SEED_STORAGE_KEY);
    setState(INITIAL_ERP_STATE);
    setActiveSessionId('SES-2026-ODD');
    setActiveWardIdState('STU-101');
    notify('Demo database reset to initial fictional seed.', 'success');
  }, [notify]);

  const submitAttendance: ErpContextValue['submitAttendance'] = (payload) => {
    const offering = state.offerings.find((o) => o.id === payload.offeringId);
    if (!offering) return { ok: false, error: 'Offering not found.' };
    if (
      currentUser.role === 'FACULTY' &&
      !(currentUser.assignedOfferingIds ?? []).includes(payload.offeringId)
    ) {
      notify('Forbidden: You are not assigned to this offering (RLA-005).', 'error');
      return { ok: false, error: 'Unassigned offering.' };
    }
    const duplicate = state.attendanceRecords.some(
      (r) => r.offeringId === payload.offeringId && r.date === payload.date && r.slotLabel === payload.slotLabel
    );
    if (duplicate) {
      return { ok: false, error: 'Duplicate session: Attendance already submitted for this date & slot (409 Conflict).' };
    }
    const recId = makeId('ATT');
    setState((prev) => {
      const next: ErpState = {
        ...prev,
        attendanceRecords: [
          {
            id: recId,
            sessionId: activeSessionId,
            offeringId: payload.offeringId,
            date: payload.date,
            slotLabel: payload.slotLabel,
            facultyId: currentUser.facultyId ?? offering.facultyId,
            topic: payload.topic || 'Regular scheduled lecture',
            locked: false,
            submittedAt: new Date().toISOString(),
            entries: payload.entries,
          },
          ...prev.attendanceRecords,
        ],
      };
      return appendAudit(
        next,
        'MOD-ATT',
        'ATTENDANCE_SUBMITTED',
        `${offering.code} (${payload.date})`,
        `Submitted attendance for ${Object.keys(payload.entries).length} students`
      );
    });
    notify(`Attendance saved for ${offering.code} (${payload.date}).`, 'success');
    return { ok: true };
  };

  const requestAttendanceOverride: ErpContextValue['requestAttendanceOverride'] = (payload) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          overrideRequests: [
            {
              id: makeId('OVR'),
              ...payload,
              requestedBy: currentUser.name,
              requestedAt: nowStamp().slice(0, 16),
              status: 'PENDING',
            },
            ...prev.overrideRequests,
          ],
        },
        'MOD-ATT',
        'OVERRIDE_REQUESTED',
        `${payload.recordId}/${payload.studentId}`,
        `Requested ${payload.currentStatus} → ${payload.requestedStatus}: ${payload.reason}`
      )
    );
    notify('Override request queued for HOD / Admin approval.', 'info');
  };

  const reviewAttendanceOverride: ErpContextValue['reviewAttendanceOverride'] = (reqId, decision, remarks) => {
    setState((prev) => {
      const req = prev.overrideRequests.find((r) => r.id === reqId);
      if (!req) return prev;
      const updatedRecords =
        decision === 'APPROVED'
          ? prev.attendanceRecords.map((rec) =>
              rec.id === req.recordId
                ? { ...rec, entries: { ...rec.entries, [req.studentId]: req.requestedStatus } }
                : rec
            )
          : prev.attendanceRecords;
      const next: ErpState = {
        ...prev,
        attendanceRecords: updatedRecords,
        overrideRequests: prev.overrideRequests.map((r) =>
          r.id === reqId
            ? { ...r, status: decision, reviewedBy: currentUser.name, reviewRemarks: remarks }
            : r
        ),
      };
      return appendAudit(
        next,
        'MOD-ATT',
        `OVERRIDE_${decision}`,
        `${req.recordId}/${req.studentId}`,
        `${decision} by ${currentUser.name}: ${remarks || 'No remarks'}`,
        decision === 'APPROVED' ? 'WARNING' : 'INFO'
      );
    });
    notify(`Override request ${decision.toLowerCase()}.`, decision === 'APPROVED' ? 'success' : 'info');
  };

  const payInvoice: ErpContextValue['payInvoice'] = ({ invoiceId, amount, mode, referenceNo }) => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    if (!inv) return { ok: false, error: 'Invoice not found.' };
    const netDue = Math.max(0, inv.amount + inv.lateFee - inv.concession - inv.paidAmount);
    if (amount <= 0 || amount > netDue) {
      return { ok: false, error: `Amount must be between ₹1 and ₹${netDue.toLocaleString('en-IN')}.` };
    }
    const receiptNo = `JNCT/26-27/${String(905 + state.receipts.length).padStart(6, '0')}`;
    const rec: PaymentReceipt = {
      id: makeId('RCP'),
      receiptNo,
      invoiceId,
      studentId: inv.studentId,
      amount,
      mode,
      referenceNo: referenceNo || `SIM-${Date.now().toString().slice(-6)}`,
      paidByName: currentUser.name,
      paidByRole: currentUser.role,
      paidAt: nowStamp().slice(0, 16),
      status: 'SETTLED',
    };
    setState((prev) => {
      const nextInvoices = prev.invoices.map((item) => {
        if (item.id !== invoiceId) return item;
        const newPaid = item.paidAmount + amount;
        const totalPayable = Math.max(0, item.amount + item.lateFee - item.concession);
        return {
          ...item,
          paidAmount: newPaid,
          status: newPaid >= totalPayable ? ('PAID' as const) : ('PARTIAL' as const),
        };
      });
      return appendAudit(
        { ...prev, invoices: nextInvoices, receipts: [rec, ...prev.receipts] },
        'MOD-PAY',
        'PAYMENT_SETTLED',
        receiptNo,
        `Posted ₹${amount.toLocaleString('en-IN')} via ${mode} against ${inv.invoiceNo}`
      );
    });
    notify(`Payment verified! Immutable receipt ${receiptNo} issued.`, 'success');
    return { ok: true, receiptNo };
  };

  const refundReceipt: ErpContextValue['refundReceipt'] = (receiptId, reason) => {
    setState((prev) => {
      const rec = prev.receipts.find((r) => r.id === receiptId);
      if (!rec || rec.status === 'REVERSED') return prev;
      const nextInvoices = prev.invoices.map((inv) => {
        if (inv.id !== rec.invoiceId) return inv;
        const newPaid = Math.max(0, inv.paidAmount - rec.amount);
        return {
          ...inv,
          paidAmount: newPaid,
          status: newPaid === 0 ? ('UNPAID' as const) : ('PARTIAL' as const),
        };
      });
      const nextReceipts = prev.receipts.map((r) =>
        r.id === receiptId ? { ...r, status: 'REVERSED' as const, refundReason: reason } : r
      );
      return appendAudit(
        { ...prev, invoices: nextInvoices, receipts: nextReceipts },
        'MOD-PAY',
        'RECEIPT_REVERSED',
        rec.receiptNo,
        `Reversed ₹${rec.amount.toLocaleString('en-IN')} (original preserved). Reason: ${reason}`,
        'WARNING'
      );
    });
    notify('Receipt reversed via audit ledger entry (original preserved).', 'info');
  };

  const requestConcession: ErpContextValue['requestConcession'] = (studentId, invoiceId, amount, reason) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          concessions: [
            {
              id: makeId('CON'),
              studentId,
              invoiceId,
              amount,
              reason,
              requestedBy: currentUser.name,
              status: 'PENDING_APPROVAL',
            },
            ...prev.concessions,
          ],
        },
        'MOD-FEE',
        'CONCESSION_REQUESTED',
        invoiceId,
        `Requested ₹${amount.toLocaleString('en-IN')} concession — routed for checker approval`
      )
    );
    notify('Concession submitted for Principal/Admin approval (SoD enforced).', 'info');
  };

  const reviewConcession: ErpContextValue['reviewConcession'] = (concessionId, decision) => {
    setState((prev) => {
      const c = prev.concessions.find((x) => x.id === concessionId);
      if (!c) return prev;
      if (c.requestedBy === currentUser.name && currentUser.role === 'ACCOUNTANT') {
        notify('Separation of Duties violation: Maker cannot self-approve.', 'error');
        return prev;
      }
      const nextInvoices =
        decision === 'APPROVED'
          ? prev.invoices.map((inv) => {
              if (inv.id !== c.invoiceId) return inv;
              const newConc = inv.concession + c.amount;
              const due = Math.max(0, inv.amount + inv.lateFee - newConc);
              return {
                ...inv,
                concession: newConc,
                status: inv.paidAmount >= due ? ('PAID' as const) : inv.status,
              };
            })
          : prev.invoices;
      return appendAudit(
        {
          ...prev,
          invoices: nextInvoices,
          concessions: prev.concessions.map((x) =>
            x.id === concessionId ? { ...x, status: decision, approvedBy: currentUser.name } : x
          ),
        },
        'MOD-FEE',
        `CONCESSION_${decision}`,
        c.invoiceId,
        `${decision} ₹${c.amount.toLocaleString('en-IN')} concession for ${c.studentId}`,
        'WARNING'
      );
    });
    notify(`Concession ${decision.toLowerCase()}.`, decision === 'APPROVED' ? 'success' : 'info');
  };

  const generateBatchInvoice: ErpContextValue['generateBatchInvoice'] = (sessionId, departmentId, amount, title) => {
    let created = 0;
    setState((prev) => {
      const targets = prev.students.filter((s) => s.departmentId === departmentId && s.status === 'ACTIVE');
      const newInvs = [];
      for (const stu of targets) {
        const refId = `BATCH-${sessionId}-${title.slice(0, 12).toUpperCase().replace(/\s+/g, '-')}`;
        const exists = prev.invoices.some((i) => i.studentId === stu.id && i.sourceRefId === refId);
        if (exists) continue; // Idempotent!
        created += 1;
        newInvs.push({
          id: makeId('INV'),
          invoiceNo: `FEE-2026-${Math.floor(10000 + Math.random() * 89999)}`,
          studentId: stu.id,
          sessionId,
          title,
          sourceModule: 'MOD-FEE' as const,
          sourceRefId: refId,
          amount,
          concession: 0,
          lateFee: 0,
          paidAmount: 0,
          dueDate: '2027-02-15',
          status: 'UNPAID' as const,
          lineItems: [{ head: title, amount }],
        });
      }
      if (newInvs.length === 0) return prev;
      return appendAudit(
        { ...prev, invoices: [...newInvs, ...prev.invoices] },
        'MOD-FEE',
        'BATCH_INVOICE_GENERATED',
        departmentId,
        `Generated ${newInvs.length} idempotent invoices (${title}, ₹${amount})`
      );
    });
    notify(
      created > 0
        ? `Generated ${created} invoice(s). Re-running will not double-bill.`
        : 'Idempotency check: All target students already billed for this batch.',
      created > 0 ? 'success' : 'info'
    );
    return created;
  };

  const saveExamMark: ErpContextValue['saveExamMark'] = (offeringId, studentId, internalMarks, externalMarks, absent, reason) => {
    const offering = state.offerings.find((o) => o.id === offeringId);
    if (!offering) return;
    if (internalMarks > offering.maxInternal || externalMarks > offering.maxExternal) {
      notify(`Marks exceed max bounds (${offering.maxInternal}/${offering.maxExternal}).`, 'error');
      return;
    }
    setState((prev) => {
      const existing = prev.examMarks.find((m) => m.offeringId === offeringId && m.studentId === studentId);
      if (existing?.locked) {
        notify('Marks are locked (RLA-011). Unlock requires Principal/Exam Controller audit.', 'error');
        return prev;
      }
      const nextMarks = existing
        ? prev.examMarks.map((m) =>
            m.id === existing.id
              ? { ...m, internalMarks, externalMarks, absent, updatedBy: currentUser.name, moderationReason: reason }
              : m
          )
        : [
            ...prev.examMarks,
            {
              id: makeId('MK'),
              sessionId: activeSessionId,
              offeringId,
              studentId,
              internalMarks,
              externalMarks,
              absent,
              malpractice: false,
              locked: false,
              updatedBy: currentUser.name,
              moderationReason: reason,
            },
          ];
      return appendAudit(
        { ...prev, examMarks: nextMarks },
        'MOD-EXAM',
        'MARKS_UPDATED',
        `${offering.code}/${studentId}`,
        `Saved marks: Int ${internalMarks}, Ext ${externalMarks}${absent ? ' (ABSENT)' : ''}`
      );
    });
    notify('Marks saved cleanly.', 'success');
  };

  const lockOfferingMarks: ErpContextValue['lockOfferingMarks'] = (offeringId) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          examMarks: prev.examMarks.map((m) => (m.offeringId === offeringId ? { ...m, locked: true } : m)),
        },
        'MOD-EXAM',
        'MARKS_LOCKED',
        offeringId,
        `Marks frozen/locked for ${offeringId} — immutable snapshot handed to MOD-RES`,
        'WARNING'
      )
    );
    notify('Marks locked! Standard editing is now permanently disabled (RLA-011).', 'success');
  };

  const publishResult: ErpContextValue['publishResult'] = (resultId) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          results: prev.results.map((r) =>
            r.id === resultId
              ? { ...r, status: 'PUBLISHED', withholdReason: undefined, publishedAt: nowStamp().slice(0, 10) }
              : r
          ),
        },
        'MOD-RES',
        'RESULT_PUBLISHED',
        resultId,
        `Published immutable result snapshot for ${resultId}`,
        'WARNING'
      )
    );
    notify('Result snapshot published! Now visible to Student & verified Parent.', 'success');
  };

  const withholdResult: ErpContextValue['withholdResult'] = (resultId, reason) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          results: prev.results.map((r) =>
            r.id === resultId ? { ...r, status: 'WITHHELD', withholdReason: reason } : r
          ),
        },
        'MOD-RES',
        'RESULT_WITHHELD',
        resultId,
        `Withheld result: ${reason}`,
        'WARNING'
      )
    );
    notify('Result withheld and hidden from Student/Parent portal (RLA-012).', 'info');
  };

  const publishNotice: ErpContextValue['publishNotice'] = (notice) => {
    const newNotice: Notice = {
      ...notice,
      id: makeId('NTC'),
      postedBy: currentUser.name,
      postedByRole: currentUser.role,
      postedAt: nowStamp().slice(0, 16),
      readBy: [currentUser.id],
    };
    setState((prev) =>
      appendAudit(
        { ...prev, notices: [newNotice, ...prev.notices] },
        'MOD-COM',
        'NOTICE_PUBLISHED',
        newNotice.id,
        `Published ${newNotice.category} notice: "${newNotice.title}"`
      )
    );
    notify('Notice published to targeted audience feed.', 'success');
  };

  const markNoticeRead: ErpContextValue['markNoticeRead'] = (noticeId) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) =>
        n.id === noticeId && !n.readBy.includes(currentUser.id)
          ? { ...n, readBy: [...n.readBy, currentUser.id] }
          : n
      ),
    }));
  };

  const convertAdmission: ErpContextValue['convertAdmission'] = (admissionId) => {
    const adm = state.admissions.find((a) => a.id === admissionId);
    if (!adm || adm.status === 'CONVERTED') {
      notify('Application already converted (idempotent guard).', 'info');
      return;
    }
    const newStuId = makeId('STU');
    const newRoll = `STD-2026-0${Math.floor(200 + Math.random() * 799)}`;
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          admissions: prev.admissions.map((a) =>
            a.id === admissionId ? { ...a, status: 'CONVERTED', convertedStudentId: newStuId } : a
          ),
          students: [
            {
              id: newStuId,
              rollNo: newRoll,
              name: adm.applicantName,
              email: adm.email,
              phone: adm.phone,
              gender: 'Not Specified',
              dob: '2007-01-01',
              departmentId: adm.departmentId,
              program: adm.program,
              batch: '2026-2030',
              semester: 1,
              section: 'A',
              category: 'General',
              status: 'ACTIVE',
              cgpa: 0,
              activeBacklogs: 0,
              attendanceThreshold: 75,
              guardianNames: ['Pending Guardian Verification'],
              address: 'Demo Address (Fictional)',
              origin: 'ADMISSION',
            },
            ...prev.students,
          ],
        },
        'MOD-ADM',
        'ADMISSION_CONVERTED',
        `${admissionId} → ${newRoll}`,
        `Converted accepted applicant ${adm.applicantName} to Student ${newRoll}`
      )
    );
    notify(`Converted ${adm.applicantName} → Student ${newRoll}!`, 'success');
  };

  const toggleParentLinkStatus: ErpContextValue['toggleParentLinkStatus'] = (linkId, status) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          parentLinks: prev.parentLinks.map((l) =>
            l.id === linkId
              ? { ...l, status, verifiedBy: currentUser.name, verifiedAt: nowStamp().slice(0, 10) }
              : l
          ),
        },
        'MOD-PAR',
        `LINK_${status}`,
        linkId,
        `Parent-student link set to ${status} (effective immediately per RLA-003)`,
        status === 'REVOKED' ? 'SECURITY' : 'INFO'
      )
    );
    notify(`Parent-student link updated to ${status}.`, status === 'VERIFIED_ACTIVE' ? 'success' : 'info');
  };

  const addTimetableSlot: ErpContextValue['addTimetableSlot'] = (slot) => {
    const clash = state.timetable.find(
      (t) =>
        t.sessionId === slot.sessionId &&
        t.day === slot.day &&
        t.startTime === slot.startTime &&
        (t.facultyId === slot.facultyId ||
          t.room === slot.room ||
          (t.departmentId === slot.departmentId && t.semester === slot.semester && t.section === slot.section))
    );
    if (clash) {
      const reason =
        clash.facultyId === slot.facultyId
          ? `Faculty ${slot.facultyName} already booked`
          : clash.room === slot.room
          ? `Room ${slot.room} already occupied`
          : `Section ${slot.semester}${slot.section} already has ${clash.subjectCode}`;
      return { ok: false, error: `Clash detected (409 Conflict): ${reason} on ${slot.day} at ${slot.startTime}.` };
    }
    setState((prev) =>
      appendAudit(
        { ...prev, timetable: [...prev.timetable, { ...slot, id: makeId('TT') }] },
        'MOD-TT',
        'TIMETABLE_SLOT_ADDED',
        `${slot.day} ${slot.startTime}`,
        `Added ${slot.subjectCode} in ${slot.room}`
      )
    );
    notify(`Added ${slot.subjectCode} (${slot.day} ${slot.startTime}) — zero clashes.`, 'success');
    return { ok: true };
  };

  const issueLibraryBook: ErpContextValue['issueLibraryBook'] = (bookId, studentId) => {
    const book = state.libraryBooks.find((b) => b.id === bookId);
    const stu = state.students.find((s) => s.id === studentId);
    if (!book || book.availableCopies <= 0) return { ok: false, error: 'No available copies left.' };
    if (!stu) return { ok: false, error: 'Student not found.' };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          libraryBooks: prev.libraryBooks.map((b) =>
            b.id === bookId ? { ...b, availableCopies: b.availableCopies - 1 } : b
          ),
          libraryLoans: [
            {
              id: makeId('LN'),
              bookId,
              accessionNo: `ACC-${Math.floor(11000 + Math.random() * 8999)}`,
              borrowerId: studentId,
              borrowerName: stu.name,
              borrowerType: 'STUDENT',
              issueDate: nowStamp().slice(0, 10),
              dueDate: '2027-01-12',
              fineAmount: 0,
              status: 'ISSUED',
            },
            ...prev.libraryLoans,
          ],
        },
        'MOD-LIB',
        'BOOK_ISSUED',
        book.isbn,
        `Issued "${book.title}" to ${stu.name}`
      )
    );
    notify(`Issued "${book.title}" to ${stu.name}.`, 'success');
    return { ok: true };
  };

  const returnLibraryBook: ErpContextValue['returnLibraryBook'] = (loanId) => {
    setState((prev) => {
      const loan = prev.libraryLoans.find((l) => l.id === loanId);
      if (!loan || loan.status === 'RETURNED') return prev;
      const fineInvoices =
        loan.fineAmount > 0 && loan.borrowerType === 'STUDENT'
          ? [
              {
                id: makeId('INV'),
                invoiceNo: `LIB-2026-${Math.floor(10000 + Math.random() * 8999)}`,
                studentId: loan.borrowerId,
                sessionId: activeSessionId,
                title: `Library Overdue Fine (${loan.accessionNo})`,
                sourceModule: 'MOD-LIB' as const,
                sourceRefId: loan.id,
                amount: loan.fineAmount,
                concession: 0,
                lateFee: 0,
                paidAmount: 0,
                dueDate: '2027-01-25',
                status: 'UNPAID' as const,
                lineItems: [{ head: 'Library Overdue Fine', amount: loan.fineAmount }],
              },
            ]
          : [];
      return appendAudit(
        {
          ...prev,
          libraryBooks: prev.libraryBooks.map((b) =>
            b.id === loan.bookId ? { ...b, availableCopies: b.availableCopies + 1 } : b
          ),
          libraryLoans: prev.libraryLoans.map((l) =>
            l.id === loanId ? { ...l, status: 'RETURNED', returnedDate: nowStamp().slice(0, 10) } : l
          ),
          invoices: [...fineInvoices, ...prev.invoices],
        },
        'MOD-LIB',
        'BOOK_RETURNED',
        loan.accessionNo,
        `Returned ${loan.accessionNo}${loan.fineAmount > 0 ? `; posted ₹${loan.fineAmount} fine to MOD-FEE` : ''}`
      );
    });
    notify('Book returned! Any overdue fine posted one-way into MOD-FEE ledger.', 'success');
  };

  const allocateHostelBed: ErpContextValue['allocateHostelBed'] = (bedId, studentId) => {
    const bed = state.hostelBeds.find((b) => b.id === bedId);
    const stu = state.students.find((s) => s.id === studentId);
    if (!bed || bed.status !== 'AVAILABLE') return { ok: false, error: 'Bed not available (409 Conflict).' };
    if (!stu) return { ok: false, error: 'Student not found.' };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          hostelBeds: prev.hostelBeds.map((b) =>
            b.id === bedId ? { ...b, status: 'OCCUPIED', studentId } : b
          ),
          students: prev.students.map((s) =>
            s.id === studentId ? { ...s, hostelBed: `${bed.block} / ${bed.roomNo} / ${bed.bedLabel}` } : s
          ),
          invoices: [
            {
              id: makeId('INV'),
              invoiceNo: `HST-2026-${Math.floor(10000 + Math.random() * 8999)}`,
              studentId,
              sessionId: activeSessionId,
              title: `Hostel Fee — ${bed.block} ${bed.roomNo} (${bed.roomType})`,
              sourceModule: 'MOD-HST',
              sourceRefId: `${bedId}-${studentId}`,
              amount: bed.feePerTerm,
              concession: 0,
              lateFee: 0,
              paidAmount: 0,
              dueDate: '2027-01-30',
              status: 'UNPAID',
              lineItems: [{ head: `Room & Mess (${bed.roomType})`, amount: bed.feePerTerm }],
            },
            ...prev.invoices,
          ],
        },
        'MOD-HST',
        'BED_ALLOCATED',
        `${bed.block}/${bed.roomNo}/${bed.bedLabel}`,
        `Allocated to ${stu.name} & posted ₹${bed.feePerTerm} charge feed to MOD-FEE`
      )
    );
    notify(`Allocated ${bed.block} ${bed.roomNo} to ${stu.name}. Fee demand synced to MOD-FEE.`, 'success');
    return { ok: true };
  };

  const checkoutHostelBed: ErpContextValue['checkoutHostelBed'] = (bedId) => {
    setState((prev) => {
      const bed = prev.hostelBeds.find((b) => b.id === bedId);
      if (!bed) return prev;
      return appendAudit(
        {
          ...prev,
          hostelBeds: prev.hostelBeds.map((b) =>
            b.id === bedId ? { ...b, status: 'AVAILABLE', studentId: undefined } : b
          ),
          students: prev.students.map((s) => (s.id === bed.studentId ? { ...s, hostelBed: undefined } : s)),
        },
        'MOD-HST',
        'BED_CHECKOUT',
        `${bed.block}/${bed.roomNo}`,
        'Student checked out; bed released to AVAILABLE'
      );
    });
    notify('Checkout completed. Bed is now available.', 'info');
  };

  const addHostelComplaint: ErpContextValue['addHostelComplaint'] = (studentId, roomNo, issue) => {
    setState((prev) => ({
      ...prev,
      hostelComplaints: [
        { id: makeId('HC'), studentId, roomNo, issue, status: 'OPEN', createdAt: nowStamp().slice(0, 10) },
        ...prev.hostelComplaints,
      ],
    }));
    notify('Maintenance complaint logged for Hostel Admin.', 'success');
  };

  const allocateTransportPass: ErpContextValue['allocateTransportPass'] = (routeId, stopName, studentId) => {
    const route = state.transportRoutes.find((r) => r.id === routeId);
    const stu = state.students.find((s) => s.id === studentId);
    if (!route || !stu) return { ok: false, error: 'Route or student missing.' };
    if (route.allocated >= route.capacity) {
      return { ok: false, error: `${route.routeNo} is at full capacity (${route.allocated}/${route.capacity}).` };
    }
    const stop = route.stops.find((st) => st.name === stopName);
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          transportRoutes: prev.transportRoutes.map((r) =>
            r.id === routeId ? { ...r, allocated: r.allocated + 1 } : r
          ),
          transportPasses: [
            { id: makeId('PASS'), routeId, stopName, holderId: studentId, holderName: stu.name, holderType: 'STUDENT', status: 'ACTIVE' },
            ...prev.transportPasses,
          ],
          students: prev.students.map((s) =>
            s.id === studentId ? { ...s, transportRoute: `${route.routeNo} — ${route.name}` } : s
          ),
          invoices: stop
            ? [
                {
                  id: makeId('INV'),
                  invoiceNo: `TRN-2026-${Math.floor(10000 + Math.random() * 8999)}`,
                  studentId,
                  sessionId: activeSessionId,
                  title: `Transport Pass — ${route.routeNo} (${stopName})`,
                  sourceModule: 'MOD-TRN',
                  sourceRefId: `TRN-${routeId}-${studentId}`,
                  amount: stop.feePerTerm,
                  concession: 0,
                  lateFee: 0,
                  paidAmount: 0,
                  dueDate: '2027-01-30',
                  status: 'UNPAID',
                  lineItems: [{ head: `Bus Fee (${stopName})`, amount: stop.feePerTerm }],
                },
                ...prev.invoices,
              ]
            : prev.invoices,
        },
        'MOD-TRN',
        'PASS_ALLOCATED',
        `${route.routeNo}/${stopName}`,
        `Issued transport pass to ${stu.name}`
      )
    );
    notify(`Transport pass allocated for ${stu.name} on ${route.routeNo}.`, 'success');
    return { ok: true };
  };

  const applyPlacementDrive: ErpContextValue['applyPlacementDrive'] = (driveId, studentId) => {
    const drive = state.placementDrives.find((d) => d.id === driveId);
    const stu = state.students.find((s) => s.id === studentId);
    if (!drive || !stu) return { ok: false, error: 'Drive or student not found.' };
    if (drive.applications.some((a) => a.studentId === studentId)) {
      return { ok: false, error: 'Already applied to this placement drive.' };
    }
    if (!drive.allowedDepts.includes(stu.departmentId)) {
      return { ok: false, error: 'Ineligible: Department not allowed for this drive.' };
    }
    if (stu.cgpa < drive.minCgpa) {
      return { ok: false, error: `Ineligible: Requires min CGPA ${drive.minCgpa} (current: ${stu.cgpa}).` };
    }
    if (stu.activeBacklogs > drive.maxBacklogs) {
      return { ok: false, error: `Ineligible: Max ${drive.maxBacklogs} backlogs allowed (current: ${stu.activeBacklogs}).` };
    }
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          placementDrives: prev.placementDrives.map((d) =>
            d.id === driveId
              ? { ...d, applications: [...d.applications, { studentId, status: 'APPLIED', appliedAt: nowStamp().slice(0, 10) }] }
              : d
          ),
        },
        'MOD-PLC',
        'DRIVE_APPLIED',
        `${drive.company}/${stu.rollNo}`,
        `${stu.name} applied (verified eligibility snapshot)`
      )
    );
    notify(`Application submitted for ${drive.company}!`, 'success');
    return { ok: true };
  };

  const updateApplicationStatus: ErpContextValue['updateApplicationStatus'] = (driveId, studentId, status) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          placementDrives: prev.placementDrives.map((d) =>
            d.id === driveId
              ? { ...d, applications: d.applications.map((a) => (a.studentId === studentId ? { ...a, status } : a)) }
              : d
          ),
        },
        'MOD-PLC',
        'APPLICATION_STATUS_UPDATED',
        `${driveId}/${studentId}`,
        `Candidate moved to ${status}`
      )
    );
    notify(`Candidate status updated to ${status}.`, 'success');
  };

  const registerActivity: ErpContextValue['registerActivity'] = (activityId, studentId) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === activityId && !a.registeredIds.includes(studentId)
          ? { ...a, registeredIds: [...a.registeredIds, studentId] }
          : a
      ),
    }));
    notify('Successfully registered for campus activity!', 'success');
  };

  const submitLmsAssignment: ErpContextValue['submitLmsAssignment'] = (resourceId, studentId) => {
    setState((prev) => ({
      ...prev,
      lmsResources: prev.lmsResources.map((r) =>
        r.id === resourceId && !(r.submittedByIds ?? []).includes(studentId)
          ? { ...r, submittedByIds: [...(r.submittedByIds ?? []), studentId] }
          : r
      ),
    }));
    notify('Assignment submission recorded (simulated file upload).', 'success');
  };

  const updatePolicy: ErpContextValue['updatePolicy'] = (patch) => {
    setState((prev) =>
      appendAudit(
        { ...prev, activeInstitution: { ...prev.activeInstitution, ...patch } },
        'MOD-ACA',
        'POLICY_UPDATED',
        prev.activeInstitution.code,
        `Updated policy settings: ${Object.keys(patch).join(', ')}`,
        'WARNING'
      )
    );
    notify('Institution policy updated and audit-logged.', 'success');
  };

  const clearToEmptyDatabase: ErpContextValue['clearToEmptyDatabase'] = () => {
    const freshSessionId = 'SES-CUSTOM-1';
    setState((prev) => ({
      activeInstitution: { ...prev.activeInstitution },
      sessions: [{ id: freshSessionId, label: '2026-27 Academic Session', startDate: '2026-07-01', endDate: '2027-05-31', status: 'ACTIVE' }],
      departments: [],
      offerings: [],
      students: [],
      parentLinks: [],
      faculty: [],
      admissions: [],
      timetable: [],
      attendanceRecords: [],
      overrideRequests: [],
      invoices: [],
      receipts: [],
      concessions: [],
      examMarks: [],
      results: [],
      notices: [],
      holidays: [],
      libraryBooks: [],
      libraryLoans: [],
      hostelBeds: [],
      hostelComplaints: [],
      transportRoutes: [],
      transportPasses: [],
      placementDrives: [],
      activities: [],
      lmsResources: [],
      auditLogs: [
        {
          id: makeId('AUD'),
          timestamp: nowStamp(),
          actorId: currentUser.id,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          module: 'MOD-IAM',
          action: 'DEMO_DATA_CLEARED',
          entityRef: prev.activeInstitution.code,
          summary: 'Cleared fictional demo records to start fresh with custom JNCT data',
          severity: 'WARNING',
          correlationId: `corr-${Math.random().toString(16).slice(2, 10)}`,
        },
      ],
    }));
    setActiveSessionId(freshSessionId);
    setActiveWardIdState(null);
    notify('Demo data cleared! Workspace is now clean and ready for your own data.', 'success');
  };

  const importJsonState: ErpContextValue['importJsonState'] = (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson) as ErpState;
      if (!parsed || !parsed.activeInstitution || !Array.isArray(parsed.students) || !Array.isArray(parsed.sessions)) {
        return { ok: false, error: 'Invalid backup JSON format.' };
      }
      setState(parsed);
      if (parsed.sessions[0]?.id) setActiveSessionId(parsed.sessions[0].id);
      notify('Backup JSON restored cleanly!', 'success');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  };

  const addDepartment: ErpContextValue['addDepartment'] = (payload) => {
    const code = payload.code.trim().toUpperCase();
    if (!code || !payload.name.trim()) return { ok: false, error: 'Code and name are required.' };
    if (state.departments.some((d) => d.code.toUpperCase() === code)) {
      return { ok: false, error: `Department code ${code} already exists.` };
    }
    const newDept = {
      id: `DEPT-${code}`,
      code,
      name: payload.name.trim(),
      shortName: payload.shortName.trim() || code,
      hodName: payload.hodName.trim() || 'TBD',
      hodUserId: 'USR-TBD',
      programs: payload.program.trim() ? payload.program.split(',').map((p) => p.trim()).filter(Boolean) : [`B.Tech ${code}`],
      facultyCount: 0,
      studentCount: 0,
    };
    setState((prev) =>
      appendAudit(
        { ...prev, departments: [...prev.departments, newDept] },
        'MOD-DEPT',
        'DEPARTMENT_CREATED',
        code,
        `Added department ${newDept.name}`
      )
    );
    notify(`Department "${newDept.name}" added.`, 'success');
    return { ok: true };
  };

  const addAcademicSession: ErpContextValue['addAcademicSession'] = (payload) => {
    const id = makeId('SES');
    setState((prev) =>
      appendAudit(
        { ...prev, sessions: [{ id, ...payload }, ...prev.sessions] },
        'MOD-ACA',
        'SESSION_CREATED',
        payload.label,
        `Created academic session ${payload.label}`
      )
    );
    setActiveSessionId(id);
    notify(`Academic session "${payload.label}" created and selected.`, 'success');
  };

  const addHoliday: ErpContextValue['addHoliday'] = (payload) => {
    setState((prev) => ({
      ...prev,
      holidays: [
        ...prev.holidays,
        { id: makeId('HOL'), ...payload, sessionId: activeSessionId },
      ],
    }));
    notify(`Holiday "${payload.name}" added to Holiday Chart.`, 'success');
  };

  const addFacultyMember: ErpContextValue['addFacultyMember'] = (payload) => {
    const empCode = payload.employeeCode.trim().toUpperCase();
    if (!empCode || !payload.name.trim()) return { ok: false, error: 'Employee code and name required.' };
    if (state.faculty.some((f) => f.employeeCode.toUpperCase() === empCode)) {
      return { ok: false, error: `Faculty code ${empCode} already exists.` };
    }
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          faculty: [
            {
              id: makeId('FAC'),
              employeeCode: empCode,
              name: payload.name.trim(),
              email: payload.email.trim() || `${empCode.toLowerCase()}@jnct.edu.example`,
              phone: payload.phone.trim(),
              departmentId: payload.departmentId,
              designation: payload.designation.trim() || 'Assistant Professor',
              qualification: 'M.Tech / Ph.D.',
              specialization: payload.specialization.trim() || 'General',
              status: 'ACTIVE',
              joiningDate: nowStamp().slice(0, 10),
            },
            ...prev.faculty,
          ],
          departments: prev.departments.map((d) =>
            d.id === payload.departmentId ? { ...d, facultyCount: d.facultyCount + 1 } : d
          ),
        },
        'MOD-FAC',
        'FACULTY_CREATED',
        empCode,
        `Added faculty ${payload.name}`
      )
    );
    notify(`Faculty "${payload.name}" added.`, 'success');
    return { ok: true };
  };

  const addCourseOffering: ErpContextValue['addCourseOffering'] = (payload) => {
    const fac = state.faculty.find((f) => f.id === payload.facultyId);
    const code = payload.code.trim().toUpperCase();
    if (!code || !payload.title.trim()) return { ok: false, error: 'Subject code and title required.' };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          offerings: [
            {
              id: makeId('OFF'),
              code,
              title: payload.title.trim(),
              departmentId: payload.departmentId,
              sessionId: activeSessionId,
              semester: Number(payload.semester) || 1,
              section: payload.section.trim().toUpperCase() || 'A',
              credits: Number(payload.credits) || 3,
              type: payload.type,
              facultyId: payload.facultyId || 'TBD',
              facultyName: fac?.name ?? 'TBD',
              maxInternal: 30,
              maxExternal: 70,
            },
            ...prev.offerings,
          ],
        },
        'MOD-CRS',
        'OFFERING_CREATED',
        code,
        `Created offering ${code} — ${payload.title}`
      )
    );
    notify(`Subject "${code}" added to current session.`, 'success');
    return { ok: true };
  };

  const addStudentRecord: ErpContextValue['addStudentRecord'] = (payload) => {
    const roll = payload.rollNo.trim().toUpperCase();
    if (!roll || !payload.name.trim()) return { ok: false, error: 'Roll number and name required.' };
    if (state.students.some((s) => s.rollNo.toUpperCase() === roll)) {
      return { ok: false, error: `Roll number ${roll} already exists (duplicate blocked).` };
    }
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          students: [
            {
              id: makeId('STU'),
              rollNo: roll,
              name: payload.name.trim(),
              email: payload.email.trim(),
              phone: payload.phone.trim(),
              gender: 'Not Specified',
              dob: '',
              departmentId: payload.departmentId,
              program: payload.program.trim() || 'B.Tech',
              batch: payload.batch.trim() || '2026-2030',
              semester: Number(payload.semester) || 1,
              section: payload.section.trim().toUpperCase() || 'A',
              category: payload.category?.trim() || 'General',
              status: 'ACTIVE',
              cgpa: 0,
              activeBacklogs: 0,
              attendanceThreshold: prev.activeInstitution.attendanceThreshold,
              guardianNames: [],
              address: '',
              origin: 'LEGACY_IMPORT',
            },
            ...prev.students,
          ],
          departments: prev.departments.map((d) =>
            d.id === payload.departmentId ? { ...d, studentCount: d.studentCount + 1 } : d
          ),
        },
        'MOD-STD',
        'STUDENT_ADDED',
        roll,
        `Added custom student record ${payload.name} (${roll})`
      )
    );
    notify(`Student "${payload.name}" (${roll}) added.`, 'success');
    return { ok: true };
  };

  const bulkImportStudents: ErpContextValue['bulkImportStudents'] = (rows) => {
    let added = 0;
    let skipped = 0;
    setState((prev) => {
      const existingRolls = new Set(prev.students.map((s) => s.rollNo.toUpperCase()));
      const newStudents = [...prev.students];
      for (const r of rows) {
        const roll = r.rollNo.trim().toUpperCase();
        if (!roll || !r.name.trim() || existingRolls.has(roll)) {
          skipped += 1;
          continue;
        }
        existingRolls.add(roll);
        const dept = prev.departments.find((d) => d.code.toUpperCase() === r.departmentCode.trim().toUpperCase());
        newStudents.unshift({
          id: makeId('STU'),
          rollNo: roll,
          name: r.name.trim(),
          email: r.email.trim(),
          phone: r.phone.trim(),
          gender: 'Not Specified',
          dob: '',
          departmentId: dept?.id ?? prev.departments[0]?.id ?? 'DEPT-GENERAL',
          program: r.program.trim() || 'B.Tech',
          batch: r.batch.trim() || '2026-2030',
          semester: Number(r.semester) || 1,
          section: r.section.trim().toUpperCase() || 'A',
          category: r.category?.trim() || 'General',
          status: 'ACTIVE',
          cgpa: 0,
          activeBacklogs: 0,
          attendanceThreshold: prev.activeInstitution.attendanceThreshold,
          guardianNames: [],
          address: '',
          origin: 'LEGACY_IMPORT',
        });
        added += 1;
      }
      return appendAudit(
        { ...prev, students: newStudents },
        'MOD-STD',
        'STUDENTS_CSV_IMPORTED',
        `+${added} / skipped ${skipped}`,
        `Bulk CSV import added ${added} student(s), skipped ${skipped} duplicate/invalid row(s)`
      );
    });
    notify(`CSV Import done: ${added} added, ${skipped} skipped.`, added > 0 ? 'success' : 'info');
    return { added, skipped };
  };

  return (
    <ErpContext.Provider
      value={{
        state,
        currentUser,
        isAuthenticated,
        activeSessionId,
        activeWardId,
        activeNav,
        toasts,
        setActiveNav,
        setActiveSessionId,
        setActiveWardId,
        loginAsRole,
        logout,
        resetDemoData,
        notify,
        dismissToast,
        submitAttendance,
        requestAttendanceOverride,
        reviewAttendanceOverride,
        payInvoice,
        refundReceipt,
        reviewConcession,
        requestConcession,
        generateBatchInvoice,
        saveExamMark,
        lockOfferingMarks,
        publishResult,
        withholdResult,
        publishNotice,
        markNoticeRead,
        convertAdmission,
        toggleParentLinkStatus,
        addTimetableSlot,
        issueLibraryBook,
        returnLibraryBook,
        allocateHostelBed,
        checkoutHostelBed,
        addHostelComplaint,
        allocateTransportPass,
        applyPlacementDrive,
        updateApplicationStatus,
        registerActivity,
        submitLmsAssignment,
        updatePolicy,
        clearToEmptyDatabase,
        importJsonState,
        addDepartment,
        addAcademicSession,
        addHoliday,
        addFacultyMember,
        addCourseOffering,
        addStudentRecord,
        bulkImportStudents,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
};

export function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
