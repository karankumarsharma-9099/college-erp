import React, { useState } from 'react';
import {
  LayoutDashboard,
  UserCircle2,
  Bell,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  Award,
  Wallet,
  UserPlus,
  Users,
  Building2,
  ShieldCheck,
  Briefcase,
  Library,
  BedDouble,
  Bus,
  BarChart3,
  Sparkles,
  GraduationCap,
  Layers,
  Menu,
  X,
  LogOut,
  RotateCcw,
  Calendar,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Info,
  Database,
} from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { NAV_ITEMS, ROLES, ROLE_MAP, getVerifiedWards } from '../data/rbac';
import { NavSectionId, RoleCode } from '../types/erp';

const ICON_MAP: Record<NavSectionId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  'general-info': UserCircle2,
  communication: Bell,
  academics: BookOpen,
  timetable: CalendarClock,
  attendance: ClipboardCheck,
  examinations: FileSpreadsheet,
  results: Award,
  fees: Wallet,
  admissions: UserPlus,
  'students-parents': Users,
  'faculty-depts': Building2,
  'iam-audit': ShieldCheck,
  'data-setup': Database,
  placements: Briefcase,
  library: Library,
  hostel: BedDouble,
  transport: Bus,
  reports: BarChart3,
  'non-academic': Sparkles,
  lms: GraduationCap,
  'hr-payroll-inv': Layers,
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    currentUser,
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
    dismissToast,
  } = useErp();

  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((i) => i.allowedRoles.includes(currentUser.role));
  const groups = Array.from(new Set(visibleNav.map((i) => i.group)));
  const unreadNotices = state.notices.filter((n) => !n.readBy.includes(currentUser.id)).length;
  const verifiedWardIds = getVerifiedWards(state, currentUser);
  const roleMeta = ROLE_MAP[currentUser.role];

  const handleNav = (id: NavSectionId) => {
    setActiveNav(id);
    setMobileOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-xs font-bold leading-snug text-white">{state.activeInstitution.shortName}</p>
            <p className="text-[11px] text-slate-400">College ERP Portal</p>
          </div>
        </div>
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role chip */}
      <div className="border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500/25 text-xs font-bold text-indigo-200 ring-1 ring-indigo-400/30">
            {currentUser.avatarInitials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">{currentUser.name}</p>
            <p className="truncate text-[10px] text-indigo-300">{roleMeta.shortLabel}</p>
          </div>
        </div>
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group}>
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              {group}
            </p>
            <div className="space-y-0.5">
              {visibleNav
                .filter((i) => i.group === group)
                .map((item) => {
                  const Icon = ICON_MAP[item.id];
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition ${
                        isActive
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'communication' && unreadNotices > 0 ? (
                        <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {unreadNotices}
                        </span>
                      ) : item.badge ? (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[9px] font-semibold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : item.tier === 'R2'
                              ? 'bg-cyan-500/20 text-cyan-200'
                              : 'bg-violet-500/20 text-violet-200'
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer actions */}
      <div className="border-t border-white/10 p-3 space-y-1.5">
        <button
          type="button"
          onClick={resetDemoData}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" /> Switch / Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw]">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="no-print flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Academic Session Selector (OBS-013) */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
              <Calendar className="h-4 w-4 text-brand-600" />
              <select
                value={activeSessionId}
                onChange={(e) => setActiveSessionId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none sm:text-sm"
                aria-label="Academic session selector"
              >
                {state.sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.status})
                  </option>
                ))}
              </select>
            </div>

            {/* Parent Desk Multi-Child Ward Switcher (RLA-003 / RLA-004) */}
            {currentUser.role === 'PARENT' && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5">
                <Users className="h-4 w-4 text-emerald-700" />
                <span className="hidden text-xs font-medium text-emerald-800 sm:inline">Ward:</span>
                {verifiedWardIds.length > 0 ? (
                  <select
                    value={activeWardId ?? ''}
                    onChange={(e) => setActiveWardId(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-emerald-900 focus:outline-none"
                    aria-label="Linked ward selector"
                  >
                    {verifiedWardIds.map((id) => {
                      const stu = state.students.find((s) => s.id === id);
                      return (
                        <option key={id} value={id}>
                          {stu?.name} ({stu?.program} Sem {stu?.semester})
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <span className="text-xs font-semibold text-rose-700">No Verified Wards</span>
                )}
              </div>
            )}
          </div>

          {/* Right side: Quick 12-Role Switcher + Notifications */}
          <div className="flex items-center gap-2">
            <div className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs">
              <span className="hidden text-slate-500 sm:inline">Role:</span>
              <select
                value={currentUser.role}
                onChange={(e) => loginAsRole(e.target.value as RoleCode)}
                className="appearance-none bg-transparent pr-5 font-semibold text-slate-800 focus:outline-none"
                aria-label="Quick demo role switcher"
              >
                {ROLES.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.label} ({r.demoUser.name.split(' ')[0]})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-400" />
            </div>

            <button
              type="button"
              onClick={() => handleNav('communication')}
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
              aria-label="Open notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotices > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {unreadNotices}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Scrollable View */}
        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-8">
          <div className="mx-auto max-w-7xl animate-fade-in">{children}</div>
          <footer className="no-print mx-auto mt-10 max-w-7xl border-t border-slate-200/80 pt-4 text-center text-xs text-slate-400">
            {state.activeInstitution.name} · Fictional Demo Dataset · Aligned to Phase 0 Architecture (docs/) · No real student PII stored
          </footer>
        </main>
      </div>

      {/* Toast stack */}
      <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex max-w-sm items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium shadow-elevated backdrop-blur ${
              t.tone === 'success'
                ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900'
                : t.tone === 'error'
                ? 'border-rose-200 bg-rose-50/95 text-rose-900'
                : 'border-slate-200 bg-white/95 text-slate-800'
            }`}
          >
            {t.tone === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : t.tone === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            )}
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
