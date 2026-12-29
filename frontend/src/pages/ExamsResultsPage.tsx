import React, { useState } from 'react';
import { Lock, Award, Printer, FileSpreadsheet, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { computeStudentAttendancePct, getVerifiedWards } from '../data/rbac';
import { ResultSnapshot } from '../types/erp';
import { Badge, Button, Card, EmptyState, PageHeader } from '../components/ui';

export const ExaminationsPage: React.FC = () => {
  const { state, currentUser, activeSessionId, activeWardId, saveExamMark, lockOfferingMarks } = useErp();
  const canEnterMarks = ['FACULTY', 'COLLEGE_ADMIN', 'HOD'].includes(currentUser.role);
  const [selectedOffId, setSelectedOffId] = useState('OFF-1');
  const offering = state.offerings.find((o) => o.id === selectedOffId);

  if (currentUser.role === 'STUDENT' || currentUser.role === 'PARENT') {
    const wards = getVerifiedWards(state, currentUser);
    const stuId = currentUser.role === 'STUDENT' ? currentUser.studentId : activeWardId && wards.includes(activeWardId) ? activeWardId : null;
    const stu = stuId ? state.students.find((s) => s.id === stuId) : null;
    if (!stu) return <PageHeader title="Examinations" subtitle="No verified student selected." />;

    const att = computeStudentAttendancePct(state, stu.id, activeSessionId);
    const dues = state.invoices
      .filter((i) => i.studentId === stu.id)
      .reduce((s, i) => s + Math.max(0, i.amount + i.lateFee - i.concession - i.paidAmount), 0);
    const eligible = att.pct >= stu.attendanceThreshold && dues === 0;

    return (
      <div>
        <PageHeader
          title="Examinations & Hall Ticket"
          subtitle={`${stu.name} (${stu.rollNo}) · Policy mode: ${state.activeInstitution.examEligibilityMode}`}
          badge="MOD-EXAM · WF-005"
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <h2 className="text-base font-bold text-slate-900">Eligibility Snapshot</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span>Attendance ({att.pct}%)</span>
                <Badge tone={att.pct >= stu.attendanceThreshold ? 'emerald' : 'rose'}>
                  {att.pct >= stu.attendanceThreshold ? 'CLEARED' : 'SHORTAGE'}
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <span>Fee Clearance (₹{dues.toLocaleString('en-IN')} due)</span>
                <Badge tone={dues === 0 ? 'emerald' : 'amber'}>{dues === 0 ? 'CLEARED' : 'PENDING'}</Badge>
              </div>
              <div className="rounded-xl border border-slate-200 p-3 text-xs text-slate-600">
                {eligible
                  ? 'All criteria cleared. Hall ticket is ready for download.'
                  : 'Conditional policy active: Clear pending dues or request HOD/Principal override if required (OQ-006/007).'}
              </div>
              <Button disabled={!eligible && state.activeInstitution.examEligibilityMode === 'HARD_BLOCK'} onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Print Provisional Hall Ticket
              </Button>
            </div>
          </Card>

          <Card className="lg:col-span-7">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <FileSpreadsheet className="h-4 w-4 text-brand-600" /> Exam Schedule (Tentative Demo)
            </h2>
            <div className="space-y-2.5 text-sm">
              {state.offerings
                .filter((o) => o.sessionId === activeSessionId && o.departmentId === stu.departmentId && o.semester === stu.semester)
                .map((o, idx) => (
                  <div key={o.id} className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 p-3">
                    <div>
                      <p className="font-semibold text-slate-900">{o.code} — {o.title}</p>
                      <p className="text-xs text-slate-500">10:00 AM – 01:00 PM · Main Exam Hall {idx + 1}</p>
                    </div>
                    <Badge tone="brand">2027-01-{String(18 + idx * 2).padStart(2, '0')}</Badge>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const marksForOff = state.examMarks.filter((m) => m.offeringId === selectedOffId);
  const allLocked = marksForOff.length > 0 && marksForOff.every((m) => m.locked);

  return (
    <div>
      <PageHeader
        title="Examination Marks & Lock"
        subtitle="Authorized marks entry, max-bounds check & immutable marks freeze (RLA-011)"
        badge="MOD-EXAM"
        actions={
          canEnterMarks && !allLocked ? (
            <Button variant="danger" size="sm" onClick={() => lockOfferingMarks(selectedOffId)}>
              <Lock className="h-4 w-4" /> Freeze / Lock Marks
            </Button>
          ) : (
            <Badge tone="emerald"><Lock className="h-3 w-3" /> LOCKED</Badge>
          )
        }
      />

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <select value={selectedOffId} onChange={(e) => setSelectedOffId(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {state.offerings.filter((o) => o.sessionId === activeSessionId).map((o) => (
              <option key={o.id} value={o.id}>{o.code} — {o.title} (Max {o.maxInternal}/{o.maxExternal})</option>
            ))}
          </select>
          <p className="text-xs text-slate-500">Once locked, editing is blocked for all roles (audit required).</p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Roll No</th>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Internal (/{offering?.maxInternal})</th>
                <th className="py-2 pr-4">External (/{offering?.maxExternal})</th>
                <th className="py-2 pr-4">Total</th>
                <th className="py-2">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {marksForOff.map((mk) => {
                const stu = state.students.find((s) => s.id === mk.studentId);
                return (
                  <tr key={mk.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs">{stu?.rollNo}</td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">{stu?.name}</td>
                    <td className="py-2.5 pr-4">
                      <input
                        type="number"
                        disabled={mk.locked || !canEnterMarks}
                        defaultValue={mk.internalMarks}
                        max={offering?.maxInternal}
                        min={0}
                        onBlur={(e) => saveExamMark(selectedOffId, mk.studentId, Number(e.target.value), mk.externalMarks, mk.absent, 'Entry edit')}
                        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs disabled:bg-slate-100"
                      />
                    </td>
                    <td className="py-2.5 pr-4">
                      <input
                        type="number"
                        disabled={mk.locked || !canEnterMarks}
                        defaultValue={mk.externalMarks}
                        max={offering?.maxExternal}
                        min={0}
                        onBlur={(e) => saveExamMark(selectedOffId, mk.studentId, mk.internalMarks, Number(e.target.value), mk.absent, 'Entry edit')}
                        className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs disabled:bg-slate-100"
                      />
                    </td>
                    <td className="py-2.5 pr-4 font-bold text-slate-900">{mk.absent ? 'ABS' : mk.internalMarks + mk.externalMarks}</td>
                    <td className="py-2.5"><Badge tone={mk.locked ? 'emerald' : 'amber'}>{mk.locked ? 'LOCKED' : 'EDITABLE'}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export const ResultsPage: React.FC = () => {
  const { state, currentUser, activeWardId, publishResult, withholdResult } = useErp();
  const [selectedPrint, setSelectedPrint] = useState<ResultSnapshot | null>(null);

  const isLearner = currentUser.role === 'STUDENT' || currentUser.role === 'PARENT';
  const canPublish = ['PRINCIPAL', 'COLLEGE_ADMIN', 'SUPER_ADMIN'].includes(currentUser.role);
  const wards = getVerifiedWards(state, currentUser);
  const stuId = currentUser.role === 'STUDENT' ? currentUser.studentId : activeWardId && wards.includes(activeWardId) ? activeWardId : null;

  // RLA-012: Student & Parent ONLY see PUBLISHED results!
  const visibleResults = state.results.filter((r) => {
    if (isLearner) {
      return r.studentId === stuId && r.status === 'PUBLISHED';
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        title="Results & Marksheets"
        subtitle={
          isLearner
            ? 'Showing officially published results only (draft & withheld records stay hidden per RLA-012)'
            : 'Draft result verification, withhold controls & Principal publication approval (WF-005)'
        }
        badge="MOD-RES · RLA-012"
      />

      {visibleResults.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No Published Results Yet"
          description="Results for this student are still in review / draft or withheld pending approval. Once published, they will appear here automatically."
        />
      ) : (
        <div className="space-y-4">
          {visibleResults.map((res) => {
            const stu = state.students.find((s) => s.id === res.studentId);
            const ses = state.sessions.find((s) => s.id === res.sessionId);
            return (
              <Card key={res.id}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {stu?.name} — Semester {res.semester}
                      </h2>
                      <Badge tone={res.status === 'PUBLISHED' ? 'emerald' : res.status === 'WITHHELD' ? 'rose' : 'amber'}>
                        {res.status}
                      </Badge>
                      <Badge tone="slate">v{res.version}</Badge>
                    </div>
                    <p className="text-xs text-slate-500">{stu?.rollNo} · {ses?.label} {res.publishedAt ? `· Published ${res.publishedAt}` : ''}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="rounded-xl bg-brand-50 px-3 py-1.5 text-center">
                      <p className="text-[10px] font-semibold uppercase text-brand-600">SGPA</p>
                      <p className="text-sm font-extrabold text-brand-900">{res.sgpa.toFixed(2)}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-center">
                      <p className="text-[10px] font-semibold uppercase text-emerald-600">CGPA</p>
                      <p className="text-sm font-extrabold text-emerald-900">{res.cgpa.toFixed(2)}</p>
                    </div>
                    {res.status === 'PUBLISHED' && (
                      <Button size="sm" variant="secondary" onClick={() => setSelectedPrint(res)}>
                        <Printer className="h-3.5 w-3.5" /> Marksheet
                      </Button>
                    )}
                    {canPublish && res.status !== 'PUBLISHED' && (
                      <Button size="sm" variant="emerald" onClick={() => publishResult(res.id)}>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Publish
                      </Button>
                    )}
                    {canPublish && res.status === 'DRAFT' && (
                      <Button size="sm" variant="danger" onClick={() => withholdResult(res.id, 'Pending review')}>
                        <ShieldAlert className="h-3.5 w-3.5" /> Withhold
                      </Button>
                    )}
                  </div>
                </div>

                {res.withholdReason && !isLearner && (
                  <p className="mt-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs text-rose-800">
                    Withhold Reason: {res.withholdReason}
                  </p>
                )}

                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 uppercase text-slate-500">
                        <th className="py-2 pr-3">Code</th>
                        <th className="py-2 pr-3">Subject</th>
                        <th className="py-2 pr-3">Credits</th>
                        <th className="py-2 pr-3">Int / Ext</th>
                        <th className="py-2 pr-3">Total</th>
                        <th className="py-2 pr-3">Grade</th>
                        <th className="py-2">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {res.subjects.map((sub) => (
                        <tr key={sub.code}>
                          <td className="py-2 pr-3 font-mono font-semibold text-brand-700">{sub.code}</td>
                          <td className="py-2 pr-3 font-medium text-slate-900">{sub.title}</td>
                          <td className="py-2 pr-3">{sub.credits}</td>
                          <td className="py-2 pr-3">{sub.internal} / {sub.external}</td>
                          <td className="py-2 pr-3 font-bold">{sub.total}</td>
                          <td className="py-2 pr-3 font-bold">{sub.grade} ({sub.gradePoints})</td>
                          <td className="py-2"><Badge tone={sub.status === 'PASS' ? 'emerald' : 'rose'}>{sub.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {selectedPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="border-b border-slate-200 pb-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Provisional Grade Card (Fictional Demo)</p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{state.activeInstitution.name}</h3>
              <p className="text-xs text-slate-500">
                {state.students.find((s) => s.id === selectedPrint.studentId)?.name} · Semester {selectedPrint.semester} · SGPA {selectedPrint.sgpa.toFixed(2)} · CGPA {selectedPrint.cgpa.toFixed(2)}
              </p>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-xs">
                <thead><tr className="border-b uppercase text-slate-500"><th className="py-1.5">Code</th><th className="py-1.5">Subject</th><th className="py-1.5">Total</th><th className="py-1.5">Grade</th><th className="py-1.5">Result</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedPrint.subjects.map((sub) => (
                    <tr key={sub.code}><td className="py-2 font-mono">{sub.code}</td><td className="py-2">{sub.title}</td><td className="py-2 font-bold">{sub.total}</td><td className="py-2 font-bold">{sub.grade}</td><td className="py-2">{sub.status}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="no-print mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedPrint(null)}>Close</Button>
              <Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / PDF</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
