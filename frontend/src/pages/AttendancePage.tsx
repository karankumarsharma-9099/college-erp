import React, { useState } from 'react';
import { ClipboardCheck, AlertTriangle, CheckCircle2, Lock, Send } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { computeStudentAttendancePct, getVerifiedWards } from '../data/rbac';
import { AttendanceStatus } from '../types/erp';
import { Badge, Button, Card, PageHeader } from '../components/ui';

const STATUS_OPTS: AttendanceStatus[] = ['PRESENT', 'ABSENT', 'LATE', 'ON_DUTY', 'MEDICAL'];

export const AttendancePage: React.FC = () => {
  const {
    state,
    currentUser,
    activeSessionId,
    activeWardId,
    submitAttendance,
    requestAttendanceOverride,
    reviewAttendanceOverride,
  } = useErp();

  const canMark = ['FACULTY', 'COLLEGE_ADMIN'].includes(currentUser.role);
  const canApproveOverride = ['HOD', 'COLLEGE_ADMIN', 'PRINCIPAL'].includes(currentUser.role);

  const availableOfferings = state.offerings.filter((o) => {
    if (o.sessionId !== activeSessionId) return false;
    if (currentUser.role === 'FACULTY') return (currentUser.assignedOfferingIds ?? []).includes(o.id);
    if (currentUser.role === 'HOD') return o.departmentId === currentUser.departmentId;
    return true;
  });

  const [selectedOffering, setSelectedOffering] = useState(availableOfferings[0]?.id ?? 'OFF-1');
  const [date, setDate] = useState('2026-12-28');
  const [slotLabel, setSlotLabel] = useState('09:30–10:30');
  const [topic, setTopic] = useState('');
  const [formErr, setFormErr] = useState('');

  const offering = state.offerings.find((o) => o.id === selectedOffering);
  const classRoster = state.students.filter(
    (s) =>
      offering &&
      s.departmentId === offering.departmentId &&
      s.semester === offering.semester &&
      s.section === offering.section
  );

  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(classRoster.map((s) => [s.id, 'PRESENT']))
  );

  // Student / Parent view
  if (currentUser.role === 'STUDENT' || currentUser.role === 'PARENT') {
    const wards = getVerifiedWards(state, currentUser);
    const stuId = currentUser.role === 'STUDENT' ? currentUser.studentId : activeWardId && wards.includes(activeWardId) ? activeWardId : null;
    const stu = stuId ? state.students.find((s) => s.id === stuId) : null;
    if (!stu) return <PageHeader title="Attendance" subtitle="No verified student selected." />;

    const overall = computeStudentAttendancePct(state, stu.id, activeSessionId);
    const stuOfferings = state.offerings.filter(
      (o) => o.sessionId === activeSessionId && o.departmentId === stu.departmentId && o.semester === stu.semester
    );
    const history = state.attendanceRecords.filter((r) => r.sessionId === activeSessionId && r.entries[stu.id]);

    return (
      <div>
        <PageHeader
          title="Attendance Summary"
          subtitle={`${stu.name} (${stu.rollNo}) · Minimum required: ${stu.attendanceThreshold}%`}
          badge="MOD-ATT · Read-Only"
        />

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <p className="text-xs font-semibold uppercase text-slate-500">Overall Attendance</p>
            <p className={`mt-2 text-3xl font-extrabold ${overall.pct < stu.attendanceThreshold ? 'text-rose-600' : 'text-emerald-600'}`}>
              {overall.pct}%
            </p>
            <p className="mt-1 text-xs text-slate-500">{overall.attended} attended / {overall.total} sessions</p>
          </Card>
          <Card className="md:col-span-2">
            <p className="text-xs font-semibold uppercase text-slate-500">Subject Breakdown</p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {stuOfferings.map((o) => {
                const sub = computeStudentAttendancePct(state, stu.id, activeSessionId, o.id);
                const low = sub.pct < stu.attendanceThreshold;
                return (
                  <div key={o.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{o.code}</span>
                      <Badge tone={low ? 'rose' : 'emerald'}>{sub.pct}%</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{o.title}</p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div className={`h-full rounded-full ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${sub.pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card>
          <h2 className="mb-3 text-base font-bold text-slate-900">Lecture-by-Lecture Log</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Slot</th>
                  <th className="py-2 pr-4">Subject</th>
                  <th className="py-2 pr-4">Topic Delivered</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((rec) => {
                  const off = state.offerings.find((o) => o.id === rec.offeringId);
                  const st = rec.entries[stu.id];
                  return (
                    <tr key={rec.id}>
                      <td className="py-2.5 pr-4 font-mono text-xs text-slate-700">{rec.date}</td>
                      <td className="py-2.5 pr-4 text-xs text-slate-600">{rec.slotLabel}</td>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">{off?.code} — {off?.title}</td>
                      <td className="py-2.5 pr-4 text-xs text-slate-500">{rec.topic}</td>
                      <td className="py-2.5">
                        <Badge tone={st === 'ABSENT' ? 'rose' : st === 'PRESENT' ? 'emerald' : 'amber'}>{st}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  const handleMarkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr('');
    const entries: Record<string, AttendanceStatus> = {};
    for (const s of classRoster) {
      entries[s.id] = marks[s.id] ?? 'PRESENT';
    }
    const res = submitAttendance({ offeringId: selectedOffering, date, slotLabel, topic, entries });
    if (!res.ok) setFormErr(res.error ?? 'Submission failed.');
    else setTopic('');
  };

  return (
    <div>
      <PageHeader
        title="Attendance Management"
        subtitle="Assigned-offering lecture marking, duplicate guard, edit window & HOD override workflow (WF-003)"
        badge="MOD-ATT"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Mark Attendance Form */}
        {canMark && (
          <Card className="lg:col-span-7">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <ClipboardCheck className="h-4 w-4 text-brand-600" /> Mark Class Attendance (RLA-005)
            </h2>
            <form onSubmit={handleMarkSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select value={selectedOffering} onChange={(e) => setSelectedOffering(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                  {availableOfferings.map((o) => (
                    <option key={o.id} value={o.id}>{o.code} (Sem {o.semester}{o.section})</option>
                  ))}
                </select>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <select value={slotLabel} onChange={(e) => setSlotLabel(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                  <option value="09:30–10:30">09:30–10:30</option>
                  <option value="10:30–11:30">10:30–11:30</option>
                  <option value="11:45–12:45">11:45–12:45</option>
                  <option value="14:00–16:00">14:00–16:00 (Lab)</option>
                </select>
              </div>
              <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic delivered (optional note)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-slate-50 uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Roll No</th>
                      <th className="px-3 py-2">Student</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classRoster.map((stu) => (
                      <tr key={stu.id}>
                        <td className="px-3 py-2 font-mono text-slate-600">{stu.rollNo}</td>
                        <td className="px-3 py-2 font-semibold text-slate-900">{stu.name}</td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            {STATUS_OPTS.slice(0, 4).map((opt) => {
                              const active = (marks[stu.id] ?? 'PRESENT') === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setMarks((p) => ({ ...p, [stu.id]: opt }))}
                                  className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${
                                    active
                                      ? opt === 'ABSENT'
                                        ? 'border-rose-600 bg-rose-600 text-white'
                                        : opt === 'PRESENT'
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : 'border-amber-500 bg-amber-500 text-white'
                                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  {opt.replace('_', ' ')}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {formErr && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4" /> {formErr}
                </div>
              )}

              <Button type="submit"><Send className="h-4 w-4" /> Submit Attendance</Button>
            </form>
          </Card>
        )}

        {/* Override Queue */}
        <Card className={canMark ? 'lg:col-span-5' : 'lg:col-span-12'}>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Lock className="h-4 w-4 text-amber-600" /> Post-Lock Override Requests
          </h2>
          <div className="space-y-3">
            {state.overrideRequests.map((req) => {
              const stu = state.students.find((s) => s.id === req.studentId);
              const off = state.offerings.find((o) => o.id === req.offeringId);
              return (
                <div key={req.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{stu?.name} · {off?.code}</span>
                    <Badge tone={req.status === 'APPROVED' ? 'emerald' : req.status === 'REJECTED' ? 'rose' : 'amber'}>
                      {req.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-slate-600">
                    Change: <strong>{req.currentStatus}</strong> → <strong>{req.requestedStatus}</strong>
                  </p>
                  <p className="mt-1 text-slate-500">Reason: {req.reason}</p>
                  {req.status === 'PENDING' && canApproveOverride && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="emerald" onClick={() => reviewAttendanceOverride(req.id, 'APPROVED', 'Verified supporting doc')}>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => reviewAttendanceOverride(req.id, 'REJECTED', 'Insufficient proof')}>
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
            {currentUser.role === 'FACULTY' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  requestAttendanceOverride({
                    recordId: 'ATT-2',
                    offeringId: 'OFF-1',
                    departmentId: 'DEPT-CSE',
                    studentId: 'STU-105',
                    currentStatus: 'LATE',
                    requestedStatus: 'PRESENT',
                    reason: 'College shuttle delay verified by transport desk',
                  })
                }
              >
                + Demo Post-Lock Override Request
              </Button>
            )}
          </div>
        </Card>

        {/* Shortage List */}
        <Card className="lg:col-span-12">
          <h2 className="mb-3 text-base font-bold text-slate-900">Student Attendance &amp; Shortage Monitor</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Roll No</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Program</th>
                  <th className="py-2 pr-4">Attendance</th>
                  <th className="py-2">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.students.map((s) => {
                  const pct = computeStudentAttendancePct(state, s.id, activeSessionId);
                  const low = pct.pct < s.attendanceThreshold;
                  return (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-4 font-mono text-xs">{s.rollNo}</td>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">{s.name}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{s.program} Sem {s.semester}{s.section}</td>
                      <td className="py-2.5 pr-4 font-semibold">{pct.pct}% ({pct.attended}/{pct.total})</td>
                      <td className="py-2.5">
                        <Badge tone={low ? 'rose' : 'emerald'}>{low ? 'SHORTAGE ALERT' : 'COMPLIANT'}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
