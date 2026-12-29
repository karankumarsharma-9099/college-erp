export type RoleCode =
  | 'SUPER_ADMIN'
  | 'COLLEGE_ADMIN'
  | 'PRINCIPAL'
  | 'HOD'
  | 'FACULTY'
  | 'STUDENT'
  | 'PARENT'
  | 'ACCOUNTANT'
  | 'LIBRARIAN'
  | 'PLACEMENT_OFFICER'
  | 'HOSTEL_ADMIN'
  | 'TRANSPORT_ADMIN';

export type NavSectionId =
  | 'dashboard'
  | 'general-info'
  | 'academics'
  | 'timetable'
  | 'attendance'
  | 'fees'
  | 'examinations'
  | 'results'
  | 'admissions'
  | 'students-parents'
  | 'faculty-depts'
  | 'communication'
  | 'library'
  | 'hostel'
  | 'transport'
  | 'placements'
  | 'reports'
  | 'non-academic'
  | 'lms'
  | 'hr-payroll-inv'
  | 'iam-audit'
  | 'data-setup';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'ON_DUTY' | 'MEDICAL';

export interface RoleDefinition {
  code: RoleCode;
  label: string;
  shortLabel: string;
  badgeColor: string;
  description: string;
  demoUser: DemoUser;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: RoleCode;
  codeLabel: string;
  departmentId?: string;
  studentId?: string;
  facultyId?: string;
  linkedWardIds?: string[]; // Parent verified links
  assignedOfferingIds?: string[]; // Faculty scope
  avatarInitials: string;
}

export interface AcademicSession {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'PLANNED';
}

export interface Department {
  id: string;
  code: string;
  name: string;
  shortName: string;
  hodName: string;
  hodUserId: string;
  programs: string[];
  facultyCount: number;
  studentCount: number;
}

export interface CourseOffering {
  id: string;
  code: string;
  title: string;
  departmentId: string;
  sessionId: string;
  semester: number;
  section: string;
  credits: number;
  type: 'THEORY' | 'LAB' | 'ELECTIVE';
  facultyId: string;
  facultyName: string;
  maxInternal: number;
  maxExternal: number;
}

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
  departmentId: string;
  program: string;
  batch: string;
  semester: number;
  section: string;
  category: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'DETAINED' | 'GRADUATED' | 'WITHDRAWN';
  cgpa: number;
  activeBacklogs: number;
  attendanceThreshold: number;
  guardianNames: string[];
  address: string;
  origin: 'ADMISSION' | 'LEGACY_IMPORT';
  hostelBed?: string;
  transportRoute?: string;
}

export interface ParentLink {
  id: string;
  parentUserId: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  studentId: string;
  relationship: 'FATHER' | 'MOTHER' | 'GUARDIAN';
  status: 'VERIFIED_ACTIVE' | 'PENDING_VERIFICATION' | 'REVOKED';
  verifiedBy?: string;
  verifiedAt?: string;
  primaryContact: boolean;
}

export interface Faculty {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  designation: string;
  qualification: string;
  specialization: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'VISITING' | 'RESIGNED';
  joiningDate: string;
}

export interface AdmissionApplication {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  program: string;
  departmentId: string;
  scorePercent: number;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'VERIFIED' | 'OFFERED' | 'CONVERTED' | 'REJECTED';
  docsVerified: boolean;
  submittedDate: string;
  convertedStudentId?: string;
}

export interface TimetableSlot {
  id: string;
  sessionId: string;
  day: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT';
  startTime: string;
  endTime: string;
  offeringId: string;
  subjectCode: string;
  subjectTitle: string;
  facultyId: string;
  facultyName: string;
  departmentId: string;
  semester: number;
  section: string;
  room: string;
  type: 'THEORY' | 'LAB' | 'ELECTIVE';
  substituteNote?: string;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  offeringId: string;
  date: string;
  slotLabel: string;
  facultyId: string;
  topic: string;
  locked: boolean;
  submittedAt: string;
  entries: Record<string, AttendanceStatus>; // studentId -> status
}

export interface AttendanceOverrideRequest {
  id: string;
  recordId: string;
  offeringId: string;
  departmentId: string;
  studentId: string;
  currentStatus: AttendanceStatus;
  requestedStatus: AttendanceStatus;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewRemarks?: string;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  sessionId: string;
  title: string;
  sourceModule: 'MOD-FEE' | 'MOD-LIB' | 'MOD-HST' | 'MOD-TRN';
  sourceRefId: string;
  amount: number;
  concession: number;
  lateFee: number;
  paidAmount: number;
  dueDate: string;
  status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE';
  lineItems: { head: string; amount: number }[];
}

export interface PaymentReceipt {
  id: string;
  receiptNo: string;
  invoiceId: string;
  studentId: string;
  amount: number;
  mode: 'ONLINE_GATEWAY' | 'NEFT_RTGS' | 'UPI_REF' | 'DD_CHEQUE' | 'CASH';
  referenceNo: string;
  paidByName: string;
  paidByRole: RoleCode;
  paidAt: string;
  status: 'SETTLED' | 'PENDING_RECONCILIATION' | 'REVERSED';
  refundReason?: string;
}

export interface ConcessionRequest {
  id: string;
  studentId: string;
  invoiceId: string;
  amount: number;
  reason: string;
  requestedBy: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
}

export interface ExamMark {
  id: string;
  sessionId: string;
  offeringId: string;
  studentId: string;
  internalMarks: number;
  externalMarks: number;
  absent: boolean;
  malpractice: boolean;
  locked: boolean;
  updatedBy: string;
  moderationReason?: string;
}

export interface ResultSnapshot {
  id: string;
  sessionId: string;
  studentId: string;
  semester: number;
  status: 'DRAFT' | 'APPROVED' | 'PUBLISHED' | 'WITHHELD';
  withholdReason?: string;
  sgpa: number;
  cgpa: number;
  creditsEarned: number;
  backlogs: number;
  version: number;
  publishedAt?: string;
  subjects: {
    code: string;
    title: string;
    credits: number;
    internal: number;
    external: number;
    total: number;
    grade: string;
    gradePoints: number;
    status: 'PASS' | 'FAIL' | 'ABSENT';
  }[];
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  category: 'NEWS' | 'NOTICE' | 'CIRCULAR' | 'HOLIDAY' | 'EXAM' | 'PLACEMENT' | 'FEE';
  audience: string;
  departmentId?: string;
  offeringId?: string;
  postedBy: string;
  postedByRole: RoleCode;
  postedAt: string;
  pinned?: boolean;
  readBy: string[];
}

export interface HolidayItem {
  id: string;
  date: string;
  name: string;
  type: 'PUBLIC' | 'ACADEMIC' | 'FESTIVAL';
  sessionId: string;
}

export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  shelf: string;
  totalCopies: number;
  availableCopies: number;
}

export interface LibraryLoan {
  id: string;
  bookId: string;
  accessionNo: string;
  borrowerId: string;
  borrowerName: string;
  borrowerType: 'STUDENT' | 'FACULTY';
  issueDate: string;
  dueDate: string;
  returnedDate?: string;
  fineAmount: number;
  status: 'ISSUED' | 'RETURNED' | 'OVERDUE';
}

export interface HostelBed {
  id: string;
  block: string;
  roomNo: string;
  bedLabel: string;
  roomType: '2-SHARING' | '3-SHARING' | 'SINGLE';
  feePerTerm: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
  studentId?: string;
}

export interface HostelComplaint {
  id: string;
  studentId: string;
  roomNo: string;
  issue: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
}

export interface TransportRoute {
  id: string;
  routeNo: string;
  name: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  capacity: number;
  allocated: number;
  insuranceExpiry: string;
  stops: { name: string; time: string; feePerTerm: number }[];
}

export interface TransportPass {
  id: string;
  routeId: string;
  stopName: string;
  holderId: string;
  holderName: string;
  holderType: 'STUDENT' | 'FACULTY';
  status: 'ACTIVE' | 'CANCELLED';
}

export interface PlacementDrive {
  id: string;
  company: string;
  roleTitle: string;
  packageLpa: string;
  location: string;
  driveDate: string;
  deadline: string;
  minCgpa: number;
  maxBacklogs: number;
  allowedDepts: string[];
  description: string;
  applications: {
    studentId: string;
    status: 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'ACCEPTED' | 'REJECTED';
    appliedAt: string;
  }[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: RoleCode;
  module: string;
  action: string;
  entityRef: string;
  summary: string;
  severity: 'INFO' | 'WARNING' | 'SECURITY';
  correlationId: string;
}

export interface ActivityEvent {
  id: string;
  title: string;
  category: 'CLUB' | 'SPORTS' | 'NSS_NCC' | 'ENRICHMENT';
  mentor: string;
  date: string;
  venue: string;
  seats: number;
  registeredIds: string[];
  description: string;
}

export interface LmsResource {
  id: string;
  offeringId: string;
  title: string;
  kind: 'NOTES' | 'SLIDES' | 'ASSIGNMENT' | 'QUIZ' | 'VIDEO_LINK';
  dueDate?: string;
  postedAt: string;
  maxMarks?: number;
  submittedByIds?: string[];
  description: string;
}

export interface ErpState {
  activeInstitution: {
    name: string;
    shortName: string;
    code: string;
    city: string;
    tagline: string;
    currency: string;
    attendanceThreshold: number;
    editWindowHours: number;
    examEligibilityMode: 'HARD_BLOCK' | 'WARN_ONLY' | 'ALLOW_WITH_OVERRIDE';
  };
  sessions: AcademicSession[];
  departments: Department[];
  offerings: CourseOffering[];
  students: Student[];
  parentLinks: ParentLink[];
  faculty: Faculty[];
  admissions: AdmissionApplication[];
  timetable: TimetableSlot[];
  attendanceRecords: AttendanceRecord[];
  overrideRequests: AttendanceOverrideRequest[];
  invoices: FeeInvoice[];
  receipts: PaymentReceipt[];
  concessions: ConcessionRequest[];
  examMarks: ExamMark[];
  results: ResultSnapshot[];
  notices: Notice[];
  holidays: HolidayItem[];
  libraryBooks: LibraryBook[];
  libraryLoans: LibraryLoan[];
  hostelBeds: HostelBed[];
  hostelComplaints: HostelComplaint[];
  transportRoutes: TransportRoute[];
  transportPasses: TransportPass[];
  placementDrives: PlacementDrive[];
  activities: ActivityEvent[];
  lmsResources: LmsResource[];
  auditLogs: AuditLog[];
}
