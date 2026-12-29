import { NavSectionId, RoleCode, RoleDefinition, ErpState, DemoUser } from '../types/erp';

export const ROLES: RoleDefinition[] = [
  {
    code: 'STUDENT',
    label: 'Student',
    shortLabel: 'Student',
    badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    description: 'Self-scoped academic dashboard, timetable, attendance, fees, results, library, hostel, transport, placements & LMS.',
    demoUser: {
      id: 'USR-STU-101',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@jnct.edu.example',
      role: 'STUDENT',
      codeLabel: 'STD-2026-0142 · B.Tech CSE Sem 3A',
      departmentId: 'DEPT-CSE',
      studentId: 'STU-101',
      avatarInitials: 'AS',
    },
  },
  {
    code: 'PARENT',
    label: 'Parent / Guardian',
    shortLabel: 'Parent Desk',
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    description: 'Verified linked-child portal (multi-child switcher) for attendance, fees, notices, holiday chart & published results.',
    demoUser: {
      id: 'USR-PAR-201',
      name: 'Sunita Sharma',
      email: 'sunita.sharma@family.example',
      role: 'PARENT',
      codeLabel: 'Parent Desk · 2 Verified Wards',
      linkedWardIds: ['STU-101', 'STU-102'],
      avatarInitials: 'SS',
    },
  },
  {
    code: 'FACULTY',
    label: 'Faculty',
    shortLabel: 'Faculty',
    badgeColor: 'bg-sky-100 text-sky-700 border-sky-200',
    description: 'Assigned teaching timetable, lecture attendance marking, edit window / override request, internal marks & LMS.',
    demoUser: {
      id: 'USR-FAC-301',
      name: 'Prof. Neha Joshi',
      email: 'neha.joshi@jnct.edu.example',
      role: 'FACULTY',
      codeLabel: 'FAC-104 · Asst. Professor, CSE',
      departmentId: 'DEPT-CSE',
      facultyId: 'FAC-1',
      assignedOfferingIds: ['OFF-1', 'OFF-2'],
      avatarInitials: 'NJ',
    },
  },
  {
    code: 'HOD',
    label: 'Head of Department',
    shortLabel: 'HOD (CSE)',
    badgeColor: 'bg-violet-100 text-violet-700 border-violet-200',
    description: 'Department-scoped offerings, timetable oversight, attendance override approvals, internal marks review & dept notices.',
    demoUser: {
      id: 'USR-HOD-401',
      name: 'Dr. Vikram Nair',
      email: 'vikram.nair@jnct.edu.example',
      role: 'HOD',
      codeLabel: 'HOD · Computer Science & Engg.',
      departmentId: 'DEPT-CSE',
      facultyId: 'FAC-2',
      assignedOfferingIds: ['OFF-3'],
      avatarInitials: 'VN',
    },
  },
  {
    code: 'COLLEGE_ADMIN',
    label: 'College Administrator',
    shortLabel: 'College Admin',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'Institution-wide master data, admissions conversion, student/parent link verification, timetable, notices & exams.',
    demoUser: {
      id: 'USR-ADM-501',
      name: 'Anita Deshmukh',
      email: 'anita.admin@jnct.edu.example',
      role: 'COLLEGE_ADMIN',
      codeLabel: 'Registrar · Institution Admin',
      avatarInitials: 'AD',
    },
  },
  {
    code: 'PRINCIPAL',
    label: 'Principal',
    shortLabel: 'Principal',
    badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
    description: 'Executive institutional analytics, result publication approvals, concession/refund checker approvals & circulars.',
    demoUser: {
      id: 'USR-PRI-601',
      name: 'Dr. Meera Kulkarni',
      email: 'principal@jnct.edu.example',
      role: 'PRINCIPAL',
      codeLabel: 'Principal · Executive Oversight',
      avatarInitials: 'MK',
    },
  },
  {
    code: 'SUPER_ADMIN',
    label: 'Super Admin',
    shortLabel: 'Super Admin',
    badgeColor: 'bg-slate-200 text-slate-800 border-slate-300',
    description: 'Platform governance, institution policy config, RBAC management & audited security logs (read-only academic/finance).',
    demoUser: {
      id: 'USR-SUP-001',
      name: 'Rohan Verma',
      email: 'rohan.platform@jnct.edu.example',
      role: 'SUPER_ADMIN',
      codeLabel: 'Platform Owner · IAM & Audit',
      avatarInitials: 'RV',
    },
  },
  {
    code: 'ACCOUNTANT',
    label: 'Accountant',
    shortLabel: 'Accountant',
    badgeColor: 'bg-teal-100 text-teal-700 border-teal-200',
    description: 'Fee structures, batch invoice generation, offline/online payment tracking, immutable receipts, concessions & refunds.',
    demoUser: {
      id: 'USR-ACC-701',
      name: 'Suresh Patel',
      email: 'accounts@jnct.edu.example',
      role: 'ACCOUNTANT',
      codeLabel: 'Senior Fee Accountant',
      avatarInitials: 'SP',
    },
  },
  {
    code: 'LIBRARIAN',
    label: 'Librarian',
    shortLabel: 'Librarian',
    badgeColor: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    description: 'Library catalog, accession copies, issue/return/renewal & overdue fine feed posted straight into student ledger.',
    demoUser: {
      id: 'USR-LIB-801',
      name: 'Kavita Rao',
      email: 'library@jnct.edu.example',
      role: 'LIBRARIAN',
      codeLabel: 'Chief Librarian (R2)',
      avatarInitials: 'KR',
    },
  },
  {
    code: 'PLACEMENT_OFFICER',
    label: 'Placement Officer',
    shortLabel: 'Placement Officer',
    badgeColor: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
    description: 'Recruiting companies, placement drives, CGPA/backlog eligibility screening, applications & offer statistics.',
    demoUser: {
      id: 'USR-PLC-901',
      name: 'Rajesh Menon',
      email: 'tpo@jnct.edu.example',
      role: 'PLACEMENT_OFFICER',
      codeLabel: 'Training & Placement Officer (R2)',
      avatarInitials: 'RM',
    },
  },
  {
    code: 'HOSTEL_ADMIN',
    label: 'Hostel Administrator',
    shortLabel: 'Hostel Admin',
    badgeColor: 'bg-orange-100 text-orange-700 border-orange-200',
    description: 'Hostel blocks, rooms, beds, concurrency-safe allocation, transfers, complaints & hostel fee feed.',
    demoUser: {
      id: 'USR-HST-1001',
      name: 'Mahesh Tiwari',
      email: 'hostel@jnct.edu.example',
      role: 'HOSTEL_ADMIN',
      codeLabel: 'Chief Warden / Hostel Admin (R2)',
      avatarInitials: 'MT',
    },
  },
  {
    code: 'TRANSPORT_ADMIN',
    label: 'Transport Administrator',
    shortLabel: 'Transport Admin',
    badgeColor: 'bg-lime-100 text-lime-800 border-lime-200',
    description: 'Bus routes, ordered stops, vehicles, driver compliance, seat capacity pass allocation & route alerts.',
    demoUser: {
      id: 'USR-TRN-1101',
      name: 'Deepak Singh',
      email: 'transport@jnct.edu.example',
      role: 'TRANSPORT_ADMIN',
      codeLabel: 'Transport Officer (R2)',
      avatarInitials: 'DS',
    },
  },
];

export const ROLE_MAP: Record<RoleCode, RoleDefinition> = Object.fromEntries(
  ROLES.map((r) => [r.code, r])
) as Record<RoleCode, RoleDefinition>;

export interface NavItem {
  id: NavSectionId;
  label: string;
  group: 'Core Portal' | 'Academic Ops' | 'Finance & Admin' | 'Campus & Career (R2)' | 'Extended Suite (Future)';
  badge?: string;
  allowedRoles: RoleCode[];
  tier: 'MVP' | 'R2' | 'FUTURE';
}

const ALL_ROLES: RoleCode[] = ROLES.map((r) => r.code);

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'Core Portal', allowedRoles: ALL_ROLES, tier: 'MVP' },
  { id: 'general-info', label: 'General Info', group: 'Core Portal', allowedRoles: ['STUDENT', 'PARENT', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'communication', label: 'Communication', group: 'Core Portal', allowedRoles: ALL_ROLES, tier: 'MVP' },

  { id: 'academics', label: 'Academics', group: 'Academic Ops', allowedRoles: ALL_ROLES, tier: 'MVP' },
  { id: 'timetable', label: 'Timetable', group: 'Academic Ops', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'attendance', label: 'Attendance', group: 'Academic Ops', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'examinations', label: 'Examinations', group: 'Academic Ops', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'results', label: 'Results', group: 'Academic Ops', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN', 'PLACEMENT_OFFICER'], tier: 'MVP' },

  { id: 'fees', label: 'Fees & Payments', group: 'Finance & Admin', allowedRoles: ['STUDENT', 'PARENT', 'ACCOUNTANT', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'admissions', label: 'Admissions', group: 'Finance & Admin', allowedRoles: ['COLLEGE_ADMIN', 'PRINCIPAL', 'HOD', 'ACCOUNTANT', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'students-parents', label: 'Students & Parents', group: 'Finance & Admin', allowedRoles: ['COLLEGE_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'ACCOUNTANT', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'faculty-depts', label: 'Faculty & Depts', group: 'Finance & Admin', allowedRoles: ['COLLEGE_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'SUPER_ADMIN'], tier: 'MVP' },
  { id: 'iam-audit', label: 'IAM & Audit Logs', group: 'Finance & Admin', allowedRoles: ['SUPER_ADMIN', 'COLLEGE_ADMIN', 'PRINCIPAL'], tier: 'MVP' },
  { id: 'data-setup', label: 'Data Setup & Import', group: 'Finance & Admin', badge: 'Data', allowedRoles: ['SUPER_ADMIN', 'COLLEGE_ADMIN'], tier: 'MVP' },

  { id: 'placements', label: 'Placements', group: 'Campus & Career (R2)', badge: 'R2', allowedRoles: ['STUDENT', 'PARENT', 'PLACEMENT_OFFICER', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'R2' },
  { id: 'library', label: 'Library', group: 'Campus & Career (R2)', badge: 'R2', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'LIBRARIAN', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'R2' },
  { id: 'hostel', label: 'Hostel', group: 'Campus & Career (R2)', badge: 'R2', allowedRoles: ['STUDENT', 'PARENT', 'HOSTEL_ADMIN', 'ACCOUNTANT', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'R2' },
  { id: 'transport', label: 'Transportation', group: 'Campus & Career (R2)', badge: 'R2', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'TRANSPORT_ADMIN', 'ACCOUNTANT', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'R2' },
  { id: 'reports', label: 'Reports & Analytics', group: 'Campus & Career (R2)', badge: 'R2', allowedRoles: ['SUPER_ADMIN', 'COLLEGE_ADMIN', 'PRINCIPAL', 'HOD', 'ACCOUNTANT', 'LIBRARIAN', 'PLACEMENT_OFFICER', 'HOSTEL_ADMIN', 'TRANSPORT_ADMIN'], tier: 'R2' },

  { id: 'non-academic', label: 'Non-Academic & Enrichment', group: 'Extended Suite (Future)', badge: 'New', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'FUTURE' },
  { id: 'lms', label: 'Academic LMS', group: 'Extended Suite (Future)', badge: 'LMS', allowedRoles: ['STUDENT', 'PARENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'PRINCIPAL', 'SUPER_ADMIN'], tier: 'FUTURE' },
  { id: 'hr-payroll-inv', label: 'HR, Payroll & Inventory', group: 'Extended Suite (Future)', badge: 'Ext', allowedRoles: ['SUPER_ADMIN', 'COLLEGE_ADMIN', 'PRINCIPAL', 'ACCOUNTANT', 'HOD'], tier: 'FUTURE' },
];

/**
 * Resource-Level Authorization Helpers (Mirroring Phase 0 RLA-001 through RLA-012)
 */
export function getVerifiedWards(state: ErpState, user: DemoUser): string[] {
  if (user.role !== 'PARENT') return [];
  return state.parentLinks
    .filter((l) => l.parentUserId === user.id && l.status === 'VERIFIED_ACTIVE')
    .map((l) => l.studentId);
}

export function canAccessStudent(state: ErpState, user: DemoUser, studentId: string): boolean {
  if (['SUPER_ADMIN', 'COLLEGE_ADMIN', 'PRINCIPAL', 'ACCOUNTANT'].includes(user.role)) return true;
  if (user.role === 'STUDENT') return user.studentId === studentId; // RLA-002
  if (user.role === 'PARENT') {
    return getVerifiedWards(state, user).includes(studentId); // RLA-003
  }
  if (user.role === 'HOD') {
    const stu = state.students.find((s) => s.id === studentId);
    return !!stu && stu.departmentId === user.departmentId; // RLA-007
  }
  if (user.role === 'FACULTY') {
    const stu = state.students.find((s) => s.id === studentId);
    return !!stu && stu.departmentId === user.departmentId;
  }
  return ['LIBRARIAN', 'PLACEMENT_OFFICER', 'HOSTEL_ADMIN', 'TRANSPORT_ADMIN'].includes(user.role);
}

export function canEditOffering(user: DemoUser, offeringId: string, offeringDeptId: string): boolean {
  if (user.role === 'FACULTY') return (user.assignedOfferingIds ?? []).includes(offeringId); // RLA-005
  if (user.role === 'HOD') return user.departmentId === offeringDeptId; // RLA-007
  return user.role === 'COLLEGE_ADMIN';
}

export function computeStudentAttendancePct(
  state: ErpState,
  studentId: string,
  sessionId?: string,
  offeringId?: string
): { attended: number; total: number; pct: number } {
  const relevant = state.attendanceRecords.filter((rec) => {
    if (sessionId && rec.sessionId !== sessionId) return false;
    if (offeringId && rec.offeringId !== offeringId) return false;
    return rec.entries[studentId] !== undefined;
  });
  let attended = 0;
  for (const r of relevant) {
    const st = r.entries[studentId];
    if (st === 'PRESENT' || st === 'LATE' || st === 'ON_DUTY' || st === 'MEDICAL') {
      attended += 1;
    }
  }
  const total = relevant.length;
  const pct = total === 0 ? 100 : Math.round((attended / total) * 1000) / 10;
  return { attended, total, pct };
}
