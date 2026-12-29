import React, { useState } from 'react';
import { UserPlus, Users, Building2, ShieldCheck, CheckCircle2, XCircle, Search } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { Badge, Button, Card, PageHeader } from '../components/ui';

export const AdmissionsPage: React.FC = () => {
  const { state, currentUser, convertAdmission } = useErp();
  const canConvert = currentUser.role === 'COLLEGE_ADMIN';

  return (
    <div>
      <PageHeader
        title="Admission Management"
        subtitle="Applicant intake, verification funnel & idempotent Applicant → Student conversion (WF-002)"
        badge="MOD-ADM"
      />
      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">App ID</th>
                <th className="py-2 pr-4">Applicant</th>
                <th className="py-2 pr-4">Program</th>
                <th className="py-2 pr-4">Score %</th>
                <th className="py-2 pr-4">Docs</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.admissions.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-mono text-xs text-brand-700">{a.id}</td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-slate-900">{a.applicantName}</p>
                    <p className="text-xs text-slate-500">{a.email}</p>
                  </td>
                  <td className="py-3 pr-4">{a.program}</td>
                  <td className="py-3 pr-4 font-semibold">{a.scorePercent}%</td>
                  <td className="py-3 pr-4"><Badge tone={a.docsVerified ? 'emerald' : 'amber'}>{a.docsVerified ? 'VERIFIED' : 'PENDING'}</Badge></td>
                  <td className="py-3 pr-4">
                    <Badge tone={a.status === 'CONVERTED' ? 'emerald' : a.status === 'OFFERED' ? 'brand' : 'slate'}>
                      {a.status}
                    </Badge>
                  </td>
                  <td className="py-3">
                    {canConvert && a.status === 'OFFERED' && (
                      <Button size="sm" variant="emerald" onClick={() => convertAdmission(a.id)}>
                        <UserPlus className="h-3.5 w-3.5" /> Convert to Student
                      </Button>
                    )}
                    {a.status === 'CONVERTED' && (
                      <span className="text-xs font-medium text-emerald-700">Converted ✓</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export const StudentsParentsPage: React.FC = () => {
  const { state, currentUser, toggleParentLinkStatus } = useErp();
  const [query, setQuery] = useState('');
  const canManageLinks = currentUser.role === 'COLLEGE_ADMIN';

  const students = state.students.filter((s) => {
    if (currentUser.role === 'HOD' && s.departmentId !== currentUser.departmentId) return false;
    const q = query.trim().toLowerCase();
    return !q || s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q) || s.program.toLowerCase().includes(q);
  });

  return (
    <div>
      <PageHeader
        title="Students & Parent Links"
        subtitle="Master student directory & verified guardian relationship lifecycle (RLA-003, WF-006)"
        badge="MOD-STD / MOD-PAR"
      />

      <div className="space-y-6">
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Users className="h-4 w-4 text-brand-600" /> Enrolled Students ({students.length})
            </h2>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, roll, program..."
                className="rounded-xl border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Roll No</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Program / Sem</th>
                  <th className="py-2 pr-4">CGPA / BL</th>
                  <th className="py-2 pr-4">Origin</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-4 font-mono text-xs text-brand-700">{s.rollNo}</td>
                    <td className="py-2.5 pr-4">
                      <p className="font-semibold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.email}</p>
                    </td>
                    <td className="py-2.5 pr-4">{s.program} · Sem {s.semester}{s.section}</td>
                    <td className="py-2.5 pr-4 font-medium">{s.cgpa.toFixed(2)} / {s.activeBacklogs}</td>
                    <td className="py-2.5 pr-4"><Badge tone="slate">{s.origin}</Badge></td>
                    <td className="py-2.5"><Badge tone="emerald">{s.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Parent–Student Verification Links
          </h2>
          <p className="mb-3 text-xs text-slate-500">Revoking a link immediately blocks Parent Desk access (fail-closed RLA-003).</p>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 uppercase text-slate-500">
                  <th className="py-2 pr-3">Guardian</th>
                  <th className="py-2 pr-3">Linked Ward</th>
                  <th className="py-2 pr-3">Relation</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.parentLinks.map((l) => {
                  const stu = state.students.find((s) => s.id === l.studentId);
                  return (
                    <tr key={l.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900">{l.parentName}</p>
                        <p className="text-slate-500">{l.parentEmail}</p>
                      </td>
                      <td className="py-2.5 pr-3 font-medium">{stu?.name} ({stu?.rollNo})</td>
                      <td className="py-2.5 pr-3">{l.relationship}</td>
                      <td className="py-2.5 pr-3">
                        <Badge tone={l.status === 'VERIFIED_ACTIVE' ? 'emerald' : l.status === 'REVOKED' ? 'rose' : 'amber'}>
                          {l.status}
                        </Badge>
                      </td>
                      <td className="py-2.5">
                        {canManageLinks && (
                          <div className="flex gap-1.5">
                            {l.status !== 'VERIFIED_ACTIVE' && (
                              <Button size="sm" variant="emerald" onClick={() => toggleParentLinkStatus(l.id, 'VERIFIED_ACTIVE')}>
                                <CheckCircle2 className="h-3 w-3" /> Verify
                              </Button>
                            )}
                            {l.status !== 'REVOKED' && (
                              <Button size="sm" variant="danger" onClick={() => toggleParentLinkStatus(l.id, 'REVOKED')}>
                                <XCircle className="h-3 w-3" /> Revoke
                              </Button>
                            )}
                          </div>
                        )}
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

export const FacultyDeptsPage: React.FC = () => {
  const { state } = useErp();

  return (
    <div>
      <PageHeader
        title="Departments & Faculty"
        subtitle="Department registry, effective HOD assignments & faculty specialization directory"
        badge="MOD-DEPT / MOD-FAC"
      />
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {state.departments.map((d) => (
          <Card key={d.id}>
            <div className="flex items-start justify-between">
              <Badge tone="brand">{d.code}</Badge>
              <Building2 className="h-5 w-5 text-slate-400" />
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900">{d.name}</h2>
            <p className="mt-1 text-xs text-slate-500">HOD: {d.hodName}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {d.programs.map((p) => <Badge key={p} tone="slate">{p}</Badge>)}
            </div>
            <div className="mt-4 flex justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
              <span>{d.studentCount} Students</span>
              <span>{d.facultyCount} Faculty</span>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-3 text-base font-bold text-slate-900">Faculty Directory</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Dept</th>
                <th className="py-2 pr-4">Designation</th>
                <th className="py-2 pr-4">Specialization</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.faculty.map((f) => {
                const dept = state.departments.find((d) => d.id === f.departmentId);
                return (
                  <tr key={f.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-brand-700">{f.employeeCode}</td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">{f.name}</td>
                    <td className="py-2.5 pr-4">{dept?.shortName}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{f.designation}</td>
                    <td className="py-2.5 pr-4 text-xs text-slate-500">{f.specialization}</td>
                    <td className="py-2.5"><Badge tone="emerald">{f.status}</Badge></td>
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

export const IamAuditPage: React.FC = () => {
  const { state, currentUser, updatePolicy } = useErp();
  const canEditPolicy = ['SUPER_ADMIN', 'COLLEGE_ADMIN'].includes(currentUser.role);

  return (
    <div>
      <PageHeader
        title="IAM, Policies & Immutable Audit Logs"
        subtitle="Institution-configurable policies (zero hard-coded college rules) & append-only audit trail"
        badge="MOD-IAM · NFR-AUD"
      />

      <Card className="mb-6">
        <h2 className="mb-3 text-base font-bold text-slate-900">Configurable Institutional Policies (OQ-002 / OQ-006 / OQ-007)</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-slate-600">Min Attendance Threshold (%)</label>
            <input
              type="number"
              disabled={!canEditPolicy}
              value={state.activeInstitution.attendanceThreshold}
              onChange={(e) => updatePolicy({ attendanceThreshold: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Faculty Edit Window (Hours)</label>
            <input
              type="number"
              disabled={!canEditPolicy}
              value={state.activeInstitution.editWindowHours}
              onChange={(e) => updatePolicy({ editWindowHours: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Exam Eligibility Mode</label>
            <select
              disabled={!canEditPolicy}
              value={state.activeInstitution.examEligibilityMode}
              onChange={(e) =>
                updatePolicy({
                  examEligibilityMode: e.target.value as typeof state.activeInstitution.examEligibilityMode,
                })
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            >
              <option value="ALLOW_WITH_OVERRIDE">ALLOW_WITH_OVERRIDE</option>
              <option value="HARD_BLOCK">HARD_BLOCK</option>
              <option value="WARN_ONLY">WARN_ONLY</option>
            </select>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
          <ShieldCheck className="h-4 w-4 text-brand-600" /> Append-Only Audit Trail ({state.auditLogs.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 uppercase text-slate-500">
                <th className="py-2 pr-3">Timestamp</th>
                <th className="py-2 pr-3">Actor / Role</th>
                <th className="py-2 pr-3">Module / Action</th>
                <th className="py-2 pr-3">Summary</th>
                <th className="py-2">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                  <td className="py-2.5 pr-3 font-medium text-slate-900">{log.actorName} ({log.actorRole})</td>
                  <td className="py-2.5 pr-3">
                    <span className="font-mono text-brand-700">{log.module}</span> · {log.action}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700">{log.summary}</td>
                  <td className="py-2.5">
                    <Badge tone={log.severity === 'SECURITY' ? 'rose' : log.severity === 'WARNING' ? 'amber' : 'slate'}>
                      {log.severity}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
