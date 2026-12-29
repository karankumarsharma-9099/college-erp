import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ClipboardCheck,
  Wallet,
  Award,
  CalendarClock,
  Bell,
  Calendar,
  GraduationCap,
  Users,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { computeStudentAttendancePct, getVerifiedWards, ROLE_MAP } from '../data/rbac';
import { Badge, Button, Card, EmptyState, KpiCard, PageHeader, formatINR } from '../components/ui';

export const DashboardPage: React.FC = () => {
  const { state, currentUser, activeSessionId, activeWardId, setActiveNav } = useErp();

  const session = state.sessions.find((s) => s.id === activeSessionId);
  const roleMeta = ROLE_MAP[currentUser.role];
  const holidays = state.holidays.filter((h) => h.sessionId === activeSessionId);

  // Target student for STUDENT or PARENT view
  const verifiedWards = getVerifiedWards(state, currentUser);
  const scopedStudentId =
    currentUser.role === 'STUDENT'
      ? currentUser.studentId ?? null
      : currentUser.role === 'PARENT'
      ? activeWardId && verifiedWards.includes(activeWardId)
        ? activeWardId
        : null
      : null;
  const scopedStudent = scopedStudentId ? state.students.find((s) => s.id === scopedStudentId) : null;

  // Empty parent state if link revoked/pending
  if (currentUser.role === 'PARENT' && !scopedStudent) {
    return (
      <>
        <PageHeader title="Parent Desk" subtitle="Verified ward monitoring portal" badge="RLA-003 Active" />
        <EmptyState
          icon={ShieldCheck}
          title="No Verified Ward Linked"
          description="Your account currently has zero active verified parent-student links. Access is fail-closed until College Administration verifies your relationship evidence."
        />
      </>
    );
  }

  // Student / Parent Dashboard (aligned to AccSoft 2.0 observations OBS-012 to OBS-016)
  if (scopedStudent) {
    const att = computeStudentAttendancePct(state, scopedStudent.id, activeSessionId);
    const stuInvoices = state.invoices.filter((i) => i.studentId === scopedStudent.id);
    const totalDue = stuInvoices.reduce(
      (sum, i) => sum + Math.max(0, i.amount + i.lateFee - i.concession - i.paidAmount),
      0
    );
    const pubResults = state.results.filter((r) => r.studentId === scopedStudent.id && r.status === 'PUBLISHED');
    const todaySlots = state.timetable.filter(
      (t) =>
        t.sessionId === activeSessionId &&
        t.day === 'MON' &&
        t.departmentId === scopedStudent.departmentId &&
        t.semester === scopedStudent.semester &&
        t.section === scopedStudent.section
    );
    const subjectChart = state.offerings
      .filter(
        (o) =>
          o.sessionId === activeSessionId &&
          o.departmentId === scopedStudent.departmentId &&
          o.semester === scopedStudent.semester
      )
      .map((o) => ({
        name: o.code,
        attendance: computeStudentAttendancePct(state, scopedStudent.id, activeSessionId, o.id).pct,
      }));

    return (
      <div>
        <PageHeader
          title={
            currentUser.role === 'PARENT'
              ? `Parent Desk — ${scopedStudent.name}`
              : `Welcome back, ${scopedStudent.name.split(' ')[0]}`
          }
          subtitle={`${scopedStudent.rollNo} · ${scopedStudent.program} Sem ${scopedStudent.semester} Sec ${scopedStudent.section} · ${session?.label}`}
          badge={currentUser.role === 'PARENT' ? 'Verified Ward Scope' : roleMeta.label}
          actions={
            <Button variant="secondary" size="sm" onClick={() => setActiveNav('lms')}>
              <GraduationCap className="h-4 w-4 text-brand-600" /> Academic LMS
            </Button>
          }
        />

        {/* KPI row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Attendance"
            value={`${att.pct}%`}
            hint={`${att.attended}/${att.total} classes attended · Min ${scopedStudent.attendanceThreshold}%`}
            icon={ClipboardCheck}
            tone={att.pct < scopedStudent.attendanceThreshold ? 'rose' : 'emerald'}
            onClick={() => setActiveNav('attendance')}
          />
          <KpiCard
            label="Outstanding Fees"
            value={formatINR(totalDue)}
            hint={totalDue > 0 ? 'Click to inspect invoices & pay' : 'All dues cleared'}
            icon={Wallet}
            tone={totalDue > 0 ? 'amber' : 'emerald'}
            onClick={() => setActiveNav('fees')}
          />
          <KpiCard
            label="Current CGPA"
            value={scopedStudent.cgpa.toFixed(2)}
            hint={`${pubResults.length} published result(s) · ${scopedStudent.activeBacklogs} backlog(s)`}
            icon={Award}
            tone="brand"
            onClick={() => setActiveNav('results')}
          />
          <KpiCard
            label="Today's Classes"
            value={todaySlots.length}
            hint={todaySlots[0] ? `Next: ${todaySlots[0].subjectCode} @ ${todaySlots[0].startTime}` : 'No scheduled slots'}
            icon={CalendarClock}
            tone="sky"
            onClick={() => setActiveNav('timetable')}
          />
        </div>

        {/* Main grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Today's Timetable (OBS-012) */}
          <Card className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Today&apos;s Timetable</h2>
                <p className="text-xs text-slate-500">Scheduled classes for {scopedStudent.program} Sem {scopedStudent.semester}{scopedStudent.section} (Sample: Monday)</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setActiveNav('timetable')}>
                Full Week <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            {todaySlots.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                No timetable entries in selected academic session ({session?.label}).
              </p>
            ) : (
              <div className="space-y-2.5">
                {todaySlots.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-brand-600 px-2.5 py-1.5 text-center text-[11px] font-bold text-white">
                        <div>{slot.startTime}</div>
                        <div className="text-indigo-200">{slot.endTime}</div>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {slot.subjectCode} — {slot.subjectTitle}
                        </p>
                        <p className="text-xs text-slate-500">
                          {slot.facultyName} · Room {slot.room}
                        </p>
                      </div>
                    </div>
                    <Badge tone={slot.type === 'LAB' ? 'violet' : 'sky'}>{slot.type}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* News & Notices (OBS-015) */}
          <Card className="lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Bell className="h-4 w-4 text-brand-600" /> News &amp; Notices
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setActiveNav('communication')}>
                View All <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="space-y-3">
              {state.notices.slice(0, 3).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setActiveNav('communication')}
                  className="w-full rounded-xl border border-slate-200/70 bg-slate-50/50 p-3 text-left transition hover:border-brand-200 hover:bg-brand-50/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={n.category === 'EXAM' ? 'rose' : n.category === 'HOLIDAY' ? 'emerald' : 'brand'}>
                      {n.category}
                    </Badge>
                    <span className="text-[11px] text-slate-400">{n.postedAt.slice(0, 10)}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{n.body}</p>
                </button>
              ))}
            </div>
          </Card>

          {/* Attendance Chart */}
          <Card className="lg:col-span-7">
            <h2 className="mb-1 text-base font-bold text-slate-900">Subject-wise Attendance (%)</h2>
            <p className="mb-4 text-xs text-slate-500">Institutional minimum threshold: {scopedStudent.attendanceThreshold}%</p>
            <div className="h-60 w-full">
              {subjectChart.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val: number) => `${val}%`} />
                    <Bar dataKey="attendance" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No subject offerings found for selected session.
                </div>
              )}
            </div>
          </Card>

          {/* Holiday Chart (OBS-016) */}
          <Card className="lg:col-span-5">
            <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-slate-900">
              <Calendar className="h-4 w-4 text-emerald-600" /> Holiday Chart
            </h2>
            <p className="mb-4 text-xs text-slate-500">{session?.label} calendar</p>
            <div className="space-y-2.5">
              {holidays.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{h.name}</p>
                    <p className="text-xs text-slate-500">{h.date}</p>
                  </div>
                  <Badge tone={h.type === 'PUBLIC' ? 'brand' : h.type === 'FESTIVAL' ? 'amber' : 'emerald'}>
                    {h.type}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Staff / Executive / Operations Dashboard
  const totalFeeBilled = state.invoices.reduce((s, i) => s + i.amount + i.lateFee - i.concession, 0);
  const totalFeeCollected = state.invoices.reduce((s, i) => s + i.paidAmount, 0);
  const pendingOverrides = state.overrideRequests.filter((o) => o.status === 'PENDING').length;
  const pendingConcessions = state.concessions.filter((c) => c.status === 'PENDING_APPROVAL').length;
  const pendingParentLinks = state.parentLinks.filter((l) => l.status === 'PENDING_VERIFICATION').length;

  const deptChartData = state.departments.map((d) => ({
    name: d.shortName,
    students: d.studentCount,
    faculty: d.facultyCount,
  }));

  const staffSlots =
    currentUser.role === 'FACULTY'
      ? state.timetable.filter((t) => t.facultyId === currentUser.facultyId && t.day === 'MON')
      : state.timetable.slice(0, 4);

  return (
    <div>
      <PageHeader
        title={`${roleMeta.label} Dashboard`}
        subtitle={`${currentUser.name} · ${currentUser.codeLabel} · ${session?.label}`}
        badge={roleMeta.shortLabel}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Active Students"
          value={state.students.length}
          hint={`${state.admissions.filter((a) => a.status !== 'CONVERTED').length} admissions in funnel`}
          icon={Users}
          tone="brand"
          onClick={() => setActiveNav('students-parents')}
        />
        <KpiCard
          label="Fee Collection"
          value={formatINR(totalFeeCollected)}
          hint={`Out of ${formatINR(totalFeeBilled)} billed`}
          icon={Wallet}
          tone="emerald"
          onClick={() => setActiveNav('fees')}
        />
        <KpiCard
          label="Pending Approvals"
          value={pendingOverrides + pendingConcessions + pendingParentLinks}
          hint={`${pendingOverrides} att. override · ${pendingConcessions} waiver · ${pendingParentLinks} ward`}
          icon={AlertTriangle}
          tone="amber"
          onClick={() => setActiveNav(pendingOverrides ? 'attendance' : pendingConcessions ? 'fees' : 'students-parents')}
        />
        <KpiCard
          label="Departments & Audit"
          value={state.departments.length}
          hint={`${state.auditLogs.length} immutable audit records`}
          icon={Building2}
          tone="violet"
          onClick={() => setActiveNav('faculty-depts')}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <h2 className="mb-1 text-base font-bold text-slate-900">Enrollment by Department</h2>
          <p className="mb-4 text-xs text-slate-500">Fictional institution summary ({state.activeInstitution.shortName})</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="students" name="Students" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                <Bar dataKey="faculty" name="Faculty" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {currentUser.role === 'FACULTY' ? "Today's Teaching Timetable" : 'Scheduled Class Snapshot'}
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setActiveNav('timetable')}>
              Manage <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="space-y-2.5">
            {staffSlots.map((slot) => (
              <div key={slot.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/60 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {slot.subjectCode} · {slot.day} {slot.startTime}
                  </p>
                  <p className="text-xs text-slate-500">
                    Sem {slot.semester}{slot.section} · {slot.facultyName} · {slot.room}
                  </p>
                </div>
                <Badge tone="sky">{slot.type}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Notices + Holiday chart row */}
        <Card className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Bell className="h-4 w-4 text-brand-600" /> Latest News &amp; Notices
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setActiveNav('communication')}>
              Publish / View <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.notices.slice(0, 4).map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-3">
                <Badge tone="brand">{n.category}</Badge>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{n.audience} · {n.postedBy}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <BookOpen className="h-4 w-4 text-emerald-600" /> Upcoming Holiday Chart
          </h2>
          <div className="space-y-2">
            {holidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                <span className="font-semibold text-slate-800">{h.name}</span>
                <span className="text-slate-500">{h.date}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
