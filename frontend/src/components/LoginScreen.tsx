import React, { useState } from 'react';
import {
  ShieldCheck,
  GraduationCap,
  Lock,
  ArrowRight,
  Users,
  BookOpen,
  CreditCard,
  Award,
} from 'lucide-react';
import { ROLES } from '../data/rbac';
import { useErp } from '../context/ErpContext';
import { RoleCode } from '../types/erp';
import { Badge, Button } from './ui';

export const LoginScreen: React.FC = () => {
  const { loginAsRole, state } = useErp();
  const [selectedRole, setSelectedRole] = useState<RoleCode>('STUDENT');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-brand-900 to-slate-900 text-white">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-10 px-6 py-10 lg:grid-cols-12">
        {/* Left Hero */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-indigo-100 backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <span>Enterprise College ERP · Phase 1 Interactive Web Portal</span>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 shadow-lg ring-1 ring-white/20">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {state.activeInstitution.shortName} ERP
              </h1>
              <p className="text-sm text-indigo-200">{state.activeInstitution.name}</p>
            </div>
          </div>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
            Centralized platform uniting Admissions, Student &amp; Parent Desk, Academics,
            Timetable, Attendance, Fees &amp; Receipts, Examinations, Results, Library, Hostel,
            Transport, Placements, Communication &amp; LMS — built with strict RBAC and
            resource-level authorization.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-2">
            {[
              { icon: Users, title: '12 Roles & RBAC', desc: 'Strict ward, dept & offering isolation' },
              { icon: BookOpen, title: '26 ERP Modules', desc: 'MVP core + Campus R2 + Future suite' },
              { icon: CreditCard, title: 'Ledger & Receipts', desc: 'Idempotent payments & audit trail' },
              { icon: Award, title: 'Exams & Results', desc: 'Marks lock, SGPA & publication flow' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
              >
                <item.icon className="h-5 w-5 text-indigo-300" />
                <p className="mt-2 text-sm font-semibold text-white">{item.title}</p>
                <p className="mt-0.5 text-xs text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-slate-400">
            All student, parent, fee, and institutional records shown in this interactive portal are{' '}
            <strong className="text-slate-200">100% fictional demo data</strong> persisted locally
            in your browser.
          </p>
        </div>

        {/* Right Role Selector Card */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-white/10 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Sign in to Portal</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose any of the 12 target ERP roles to explore live permissions
                </p>
              </div>
              <Badge tone="emerald">
                <Lock className="h-3 w-3" /> Demo Auth
              </Badge>
            </div>

            <div className="mt-5 grid max-h-[340px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {ROLES.map((r) => {
                const active = selectedRole === r.code;
                return (
                  <button
                    key={r.code}
                    type="button"
                    onClick={() => setSelectedRole(r.code)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{r.label}</span>
                      <span className={`h-2.5 w-2.5 rounded-full ${active ? 'bg-brand-600' : 'bg-slate-300'}`} />
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-600">{r.demoUser.name}</p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">{r.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-slate-500">
                Ready to enter as{' '}
                <strong className="text-slate-800">
                  {ROLES.find((r) => r.code === selectedRole)?.demoUser.name}
                </strong>
              </div>
              <Button onClick={() => loginAsRole(selectedRole)} className="w-full sm:w-auto">
                Enter ERP Portal <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
