import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { BarChart3, Sparkles, GraduationCap, Layers, CheckCircle2 } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { Badge, Button, Card, PageHeader, formatINR } from '../components/ui';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'];

export const ReportsPage: React.FC = () => {
  const { state } = useErp();
  const feeData = [
    { name: 'Paid', value: state.invoices.reduce((s, i) => s + i.paidAmount, 0) },
    {
      name: 'Outstanding',
      value: state.invoices.reduce((s, i) => s + Math.max(0, i.amount + i.lateFee - i.concession - i.paidAmount), 0),
    },
  ];
  const deptData = state.departments.map((d) => ({
    name: d.shortName,
    students: d.studentCount,
    faculty: d.facultyCount,
  }));

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Cross-module read-only executive dashboards & accreditation export readiness"
        badge="Release 2 · MOD-RPT"
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-900">
            <BarChart3 className="h-4 w-4 text-brand-600" /> Fee Collection vs Outstanding
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={feeData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>
                  {feeData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(val: number) => formatINR(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex justify-center gap-6 text-xs font-semibold">
            <span className="text-brand-700">Paid: {formatINR(feeData[0].value)}</span>
            <span className="text-emerald-700">Due: {formatINR(feeData[1].value)}</span>
          </div>
        </Card>

        <Card>
          <h2 className="mb-2 text-base font-bold text-slate-900">Department Capacity Overview</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="students" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

export const NonAcademicPage: React.FC = () => {
  const { state, currentUser, registerActivity } = useErp();
  const stuId = currentUser.studentId;

  return (
    <div>
      <PageHeader
        title="Non-Academic & Enrichment"
        subtitle="Clubs, events, sports, NSS/NCC & enrichment workshops (Future native module preview)"
        badge="OBS-009 / 010 · MOD-NAA"
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {state.activities.map((a) => {
          const registered = stuId ? a.registeredIds.includes(stuId) : false;
          return (
            <Card key={a.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <Badge tone={a.category === 'ENRICHMENT' ? 'violet' : a.category === 'CLUB' ? 'brand' : 'emerald'}>
                    {a.category}
                  </Badge>
                  <Sparkles className="h-4 w-4 text-violet-500" />
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-900">{a.title}</h2>
                <p className="mt-1 text-xs text-slate-500">{a.date} · {a.venue} · Mentor: {a.mentor}</p>
                <p className="mt-2 text-xs text-slate-600">{a.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">{a.registeredIds.length}/{a.seats} joined</span>
                {stuId && (
                  registered ? (
                    <Badge tone="emerald"><CheckCircle2 className="h-3 w-3" /> Registered</Badge>
                  ) : (
                    <Button size="sm" onClick={() => registerActivity(a.id, stuId)}>Register</Button>
                  )
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export const LmsPage: React.FC = () => {
  const { state, currentUser, submitLmsAssignment } = useErp();
  const stuId = currentUser.studentId;

  return (
    <div>
      <PageHeader
        title="Academic LMS"
        subtitle="Study materials, lecture slides & assignment submissions linked to course offerings (preview)"
        badge="OBS-014 · Future · MOD-LMS"
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {state.lmsResources.map((r) => {
          const off = state.offerings.find((o) => o.id === r.offeringId);
          const submitted = stuId ? (r.submittedByIds ?? []).includes(stuId) : false;
          return (
            <Card key={r.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <Badge tone={r.kind === 'ASSIGNMENT' ? 'amber' : 'sky'}>{r.kind}</Badge>
                  <GraduationCap className="h-4 w-4 text-brand-600" />
                </div>
                <p className="mt-2 font-mono text-xs font-semibold text-brand-700">{off?.code} — {off?.title}</p>
                <h2 className="mt-1 text-base font-bold text-slate-900">{r.title}</h2>
                <p className="mt-1.5 text-xs text-slate-600">{r.description}</p>
                {r.dueDate && <p className="mt-2 text-xs font-semibold text-rose-600">Due: {r.dueDate} · Max {r.maxMarks} marks</p>}
              </div>
              {r.kind === 'ASSIGNMENT' && stuId && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  {submitted ? (
                    <Badge tone="emerald"><CheckCircle2 className="h-3.5 w-3.5" /> Submitted</Badge>
                  ) : (
                    <Button size="sm" onClick={() => submitLmsAssignment(r.id, stuId)}>Submit Assignment</Button>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export const HrPayrollInvPage: React.FC = () => (
  <div>
    <PageHeader
      title="HR, Payroll & Inventory Suite"
      subtitle="Extended enterprise modules deliberately phased to Future Scope per Phase 0 roadmap"
      badge="Future Scope · MOD-HR / PRL / INV"
    />
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {[
        { code: 'MOD-HR', title: 'HR Management', desc: 'Employee master, recruitment, onboarding, leave accrual/approval, staff attendance & service book.' },
        { code: 'MOD-PRL', title: 'Payroll Management', desc: 'Salary structures, monthly locked runs, maker-checker approval, confidential payslips & bank exports.' },
        { code: 'MOD-INV', title: 'Inventory & Assets', desc: 'Lab equipment, consumables, purchase requests/orders, immutable stock ledger & AMC warranty alerts.' },
      ].map((m) => (
        <Card key={m.code}>
          <div className="flex items-center justify-between">
            <Badge tone="violet">{m.code}</Badge>
            <Layers className="h-5 w-5 text-slate-400" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">{m.title}</h2>
          <p className="mt-1.5 text-sm text-slate-600">{m.desc}</p>
          <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Status: Planned in Phase 0 roadmap (docs/product/product-roadmap.md).
          </p>
        </Card>
      ))}
    </div>
  </div>
);
