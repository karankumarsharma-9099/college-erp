import React from 'react';
import { ShieldCheck, ShieldAlert, Mail, Phone, MapPin, Users, Building2 } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { getVerifiedWards } from '../data/rbac';
import { Badge, Button, Card, PageHeader } from '../components/ui';

export const GeneralInfoPage: React.FC = () => {
  const { state, currentUser, activeWardId, setActiveWardId } = useErp();

  const verifiedWards = getVerifiedWards(state, currentUser);
  const stuId = currentUser.role === 'STUDENT' ? currentUser.studentId : activeWardId;
  const student = stuId ? state.students.find((s) => s.id === stuId) : null;
  const dept = student ? state.departments.find((d) => d.id === student.departmentId) : null;

  return (
    <div>
      <PageHeader
        title="General Info"
        subtitle="Profile, verified guardian links, institutional contacts & security guard demo"
        badge="OBS-004 · MOD-STD / MOD-PAR"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {student ? (
          <Card className="lg:col-span-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{student.name}</h2>
                <p className="text-sm text-slate-500">{student.rollNo} · {student.program} (Batch {student.batch})</p>
              </div>
              <Badge tone="emerald">{student.status}</Badge>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              {[
                ['Department', dept?.name ?? student.departmentId],
                ['Semester / Section', `Semester ${student.semester} · Section ${student.section}`],
                ['Category / Origin', `${student.category} · ${student.origin}`],
                ['Date of Birth', student.dob],
                ['Email', student.email],
                ['Phone', student.phone],
                ['Hostel Allocation', student.hostelBed ?? 'Day Scholar'],
                ['Transport Route', student.transportRoute ?? 'Self Commute'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{k}</p>
                  <p className="mt-0.5 font-medium text-slate-800">{v}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Address</p>
              <p className="mt-0.5 flex items-center gap-1.5 font-medium text-slate-800">
                <MapPin className="h-4 w-4 text-slate-400" /> {student.address}
              </p>
            </div>
          </Card>
        ) : (
          <Card className="lg:col-span-7">
            <h2 className="text-lg font-bold text-slate-900">{state.activeInstitution.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{state.activeInstitution.city}</p>
            <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Institution Code</p>
                <p className="font-semibold text-slate-900">{state.activeInstitution.code}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Currency / Mode</p>
                <p className="font-semibold text-slate-900">{state.activeInstitution.currency} · Single-College MVP</p>
              </div>
            </div>
          </Card>
        )}

        {/* Right column */}
        <div className="space-y-6 lg:col-span-5">
          {currentUser.role === 'PARENT' && (
            <Card>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Users className="h-4 w-4 text-emerald-600" /> Verified Linked Wards
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Server-side style check (RLA-003): Only VERIFIED_ACTIVE links are accessible.
              </p>
              <div className="mt-3 space-y-2">
                {verifiedWards.map((id) => {
                  const w = state.students.find((s) => s.id === id);
                  const active = activeWardId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveWardId(id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm transition ${
                        active ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{w?.name}</p>
                        <p className="text-xs text-slate-500">{w?.rollNo} · {w?.program}</p>
                      </div>
                      <Badge tone="emerald">VERIFIED</Badge>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                  <ShieldAlert className="h-4 w-4" /> Test Authorization Guard (IDOR Simulation)
                </p>
                <p className="mt-1 text-[11px] text-rose-700">
                  Try switching to an unlinked student (STU-103 Kabir Verma) — it will fail closed and log a security audit event.
                </p>
                <Button
                  size="sm"
                  variant="danger"
                  className="mt-2.5"
                  onClick={() => setActiveWardId('STU-103')}
                >
                  Attempt Unlinked Ward Access
                </Button>
              </div>
            </Card>
          )}

          <Card>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-brand-600" /> Institute Helpdesk
            </h3>
            <div className="mt-3 space-y-2 text-sm text-slate-700">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /> registrar@jnct.edu.example</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> +91-755-000-0100 (Fictional)</p>
              <p className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Profile corrections require Admin approval (no silent roll/name edits).</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
