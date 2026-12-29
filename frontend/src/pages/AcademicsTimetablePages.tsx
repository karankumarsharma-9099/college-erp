import React, { useState } from 'react';
import { Calendar, Plus, BookOpen, AlertTriangle, Clock } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { Badge, Button, Card, PageHeader } from '../components/ui';
import { TimetableSlot } from '../types/erp';

const DAYS: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const AcademicsPage: React.FC = () => {
  const { state, activeSessionId, setActiveSessionId } = useErp();
  const session = state.sessions.find((s) => s.id === activeSessionId);
  const offerings = state.offerings.filter((o) => o.sessionId === activeSessionId);
  const holidays = state.holidays.filter((h) => h.sessionId === activeSessionId);

  return (
    <div>
      <PageHeader
        title="Academics & Curriculum"
        subtitle={`Academic sessions, programs, course offerings & holiday chart · ${session?.label}`}
        badge="OBS-001 / 002 Consolidated"
      />

      {/* Sessions */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {state.sessions.map((s) => {
          const active = s.id === activeSessionId;
          return (
            <Card
              key={s.id}
              className={`cursor-pointer transition ${active ? 'border-brand-400 ring-2 ring-brand-500/15' : 'hover:border-slate-300'}`}
            >
              <button
                type="button"
                onClick={() => setActiveSessionId(s.id)}
                className="flex w-full items-start justify-between text-left"
              >
                <div>
                  <p className="text-base font-bold text-slate-900">{s.label}</p>
                  <p className="mt-1 text-xs text-slate-500">{s.startDate} to {s.endDate}</p>
                </div>
                <Badge tone={s.status === 'ACTIVE' ? 'emerald' : 'slate'}>{s.status}</Badge>
              </button>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-brand-600" />
                {active ? 'Currently selected in global session switcher' : 'Click to switch portal view to this session'}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Course Offerings */}
        <Card className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-brand-600" /> Course Offerings ({offerings.length})
            </h2>
            <Badge tone="brand">MOD-CRS / MOD-SEM</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Subject Title</th>
                  <th className="py-2.5 pr-4">Sem / Sec</th>
                  <th className="py-2.5 pr-4">Faculty</th>
                  <th className="py-2.5 pr-4">Credits</th>
                  <th className="py-2.5">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {offerings.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-brand-700">{o.code}</td>
                    <td className="py-3 pr-4 font-medium text-slate-900">{o.title}</td>
                    <td className="py-3 pr-4 text-slate-600">Sem {o.semester}{o.section}</td>
                    <td className="py-3 pr-4 text-slate-600">{o.facultyName}</td>
                    <td className="py-3 pr-4 text-slate-600">{o.credits}</td>
                    <td className="py-3"><Badge tone={o.type === 'LAB' ? 'violet' : 'sky'}>{o.type}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Holiday Chart */}
        <Card className="lg:col-span-4">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Calendar className="h-4 w-4 text-emerald-600" /> Holiday Chart (OBS-016)
          </h2>
          <div className="space-y-2.5">
            {holidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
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
};

export const TimetablePage: React.FC = () => {
  const { state, currentUser, activeSessionId, activeWardId, addTimetableSlot } = useErp();
  const canAuthor = ['COLLEGE_ADMIN', 'HOD'].includes(currentUser.role);

  const [day, setDay] = useState<TimetableSlot['day']>('TUE');
  const [startTime, setStartTime] = useState('10:30');
  const [room, setRoom] = useState('B-204');
  const [offeringId, setOfferingId] = useState(state.offerings[0]?.id ?? '');
  const [clashError, setClashError] = useState('');

  const targetStuId = currentUser.role === 'STUDENT' ? currentUser.studentId : currentUser.role === 'PARENT' ? activeWardId : null;
  const targetStu = targetStuId ? state.students.find((s) => s.id === targetStuId) : null;

  const slots = state.timetable.filter((t) => {
    if (t.sessionId !== activeSessionId) return false;
    if (targetStu) {
      return t.departmentId === targetStu.departmentId && t.semester === targetStu.semester && t.section === targetStu.section;
    }
    if (currentUser.role === 'FACULTY') return t.facultyId === currentUser.facultyId;
    if (currentUser.role === 'HOD') return t.departmentId === currentUser.departmentId;
    return true;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setClashError('');
    const off = state.offerings.find((o) => o.id === offeringId);
    if (!off) return;
    const endHour = String(Number(startTime.split(':')[0]) + 1).padStart(2, '0');
    const res = addTimetableSlot({
      sessionId: activeSessionId,
      day,
      startTime,
      endTime: `${endHour}:${startTime.split(':')[1]}`,
      offeringId: off.id,
      subjectCode: off.code,
      subjectTitle: off.title,
      facultyId: off.facultyId,
      facultyName: off.facultyName,
      departmentId: off.departmentId,
      semester: off.semester,
      section: off.section,
      room,
      type: off.type,
    });
    if (!res.ok) setClashError(res.error ?? 'Clash detected.');
  };

  return (
    <div>
      <PageHeader
        title="Weekly Timetable"
        subtitle={
          targetStu
            ? `Schedule for ${targetStu.name} (${targetStu.program} Sem ${targetStu.semester}${targetStu.section})`
            : 'Conflict-free weekly timetable with live faculty, room & section clash detection'
        }
        badge="MOD-TT · OBS-012"
      />

      {canAuthor && (
        <Card className="mb-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Plus className="h-4 w-4 text-brand-600" /> Add Timetable Slot (Clash Guard Active)
          </h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select value={day} onChange={(e) => setDay(e.target.value as TimetableSlot['day'])} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={startTime} onChange={(e) => setStartTime(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
              {['09:30', '10:30', '11:45', '14:00', '15:00'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={offeringId} onChange={(e) => setOfferingId(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
              {state.offerings.filter((o) => o.sessionId === activeSessionId).map((o) => (
                <option key={o.id} value={o.id}>{o.code} ({o.facultyName.split(' ').slice(-1)[0]})</option>
              ))}
            </select>
            <input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="Room (e.g. B-204)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <Button type="submit"><Plus className="h-4 w-4" /> Save Slot</Button>
          </form>
          {clashError && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {clashError}
            </div>
          )}
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DAYS.map((d) => {
          const daySlots = slots.filter((s) => s.day === d).sort((a, b) => a.startTime.localeCompare(b.startTime));
          return (
            <Card key={d}>
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">{d}</h3>
                <span className="text-xs text-slate-400">{daySlots.length} slot(s)</span>
              </div>
              {daySlots.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">No classes scheduled</p>
              ) : (
                <div className="space-y-2.5">
                  {daySlots.map((s) => (
                    <div key={s.id} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 text-xs font-bold text-brand-700">
                          <Clock className="h-3.5 w-3.5" /> {s.startTime}–{s.endTime}
                        </span>
                        <Badge tone={s.type === 'LAB' ? 'violet' : 'sky'}>{s.room}</Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{s.subjectCode} · {s.subjectTitle}</p>
                      <p className="text-xs text-slate-500">{s.facultyName} · Sem {s.semester}{s.section}</p>
                      {s.substituteNote && (
                        <p className="mt-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">{s.substituteNote}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
