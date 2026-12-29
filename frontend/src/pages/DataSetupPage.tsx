import React, { useState } from 'react';
import {
  Database,
  Upload,
  Download,
  Trash2,
  RotateCcw,
  Plus,
  Building2,
  Users,
  BookOpen,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { Badge, Button, Card, PageHeader } from '../components/ui';

type CsvStudentPreview = {
  rollNo: string;
  name: string;
  email: string;
  phone: string;
  departmentCode: string;
  program: string;
  batch: string;
  semester: number;
  section: string;
  category: string;
};

function parseStudentCsv(text: string): CsvStudentPreview[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const rows: CsvStudentPreview[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 2) continue;
    rows.push({
      rollNo: cols[0] ?? '',
      name: cols[1] ?? '',
      email: cols[2] ?? '',
      phone: cols[3] ?? '',
      departmentCode: cols[4] ?? 'CSE',
      program: cols[5] ?? 'B.Tech',
      batch: cols[6] ?? '2026-2030',
      semester: Number(cols[7] ?? 1) || 1,
      section: cols[8] ?? 'A',
      category: cols[9] ?? 'General',
    });
  }
  return rows;
}

export const DataSetupPage: React.FC = () => {
  const {
    state,
    updatePolicy,
    clearToEmptyDatabase,
    resetDemoData,
    importJsonState,
    addDepartment,
    addAcademicSession,
    addHoliday,
    addFacultyMember,
    addCourseOffering,
    addStudentRecord,
    bulkImportStudents,
  } = useErp();

  const [tab, setTab] = useState<'overview' | 'structure' | 'people' | 'csv'>('overview');
  const [confirmClear, setConfirmClear] = useState(false);

  // Forms
  const [instName, setInstName] = useState(state.activeInstitution.name);
  const [instShort, setInstShort] = useState(state.activeInstitution.shortName);
  const [instCity, setInstCity] = useState(state.activeInstitution.city);

  const [deptForm, setDeptForm] = useState({ code: '', name: '', shortName: '', hodName: '', program: '' });
  const [sesForm, setSesForm] = useState({ label: '', startDate: '2026-07-15', endDate: '2026-12-20', status: 'ACTIVE' as 'ACTIVE' | 'PLANNED' | 'ARCHIVED' });
  const [holForm, setHolForm] = useState({ date: '2027-01-26', name: '', type: 'PUBLIC' as 'PUBLIC' | 'ACADEMIC' | 'FESTIVAL' });
  const [facForm, setFacForm] = useState({ employeeCode: '', name: '', email: '', phone: '', departmentId: state.departments[0]?.id ?? '', designation: 'Assistant Professor', specialization: '' });
  const [offForm, setOffForm] = useState({ code: '', title: '', departmentId: state.departments[0]?.id ?? '', semester: 1, section: 'A', credits: 4, type: 'THEORY' as 'THEORY' | 'LAB' | 'ELECTIVE', facultyId: state.faculty[0]?.id ?? '' });
  const [stuForm, setStuForm] = useState({ rollNo: '', name: '', email: '', phone: '', departmentId: state.departments[0]?.id ?? '', program: 'B.Tech CSE', batch: '2026-2030', semester: 1, section: 'A', category: 'General' });

  const [csvPreview, setCsvPreview] = useState<CsvStudentPreview[]>([]);
  const [formMsg, setFormMsg] = useState('');

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jnct-erp-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsvTemplate = () => {
    const sample = [
      'rollNo,name,email,phone,departmentCode,program,batch,semester,section,category',
      '0103CS261001,Example Student,student1@jnct.edu.example,+91-90000-00001,CSE,B.Tech CSE,2026-2030,1,A,General',
    ].join('\n');
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jnct-students-template.private.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvPreview(parseStudentCsv(text));
    e.target.value = '';
  };

  const handleJsonRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importJsonState(text);
    setFormMsg(res.ok ? '' : res.error ?? 'Import failed.');
    e.target.value = '';
  };

  return (
    <div>
      <PageHeader
        title="Data Setup & Own Data Import"
        subtitle="Clear demo fixtures, configure JNCT College of Technology branding, add real master data via forms or CSV bulk import (dry-run preview)"
        badge="PostgreSQL Ready · database/migrations/"
      />

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'overview', label: '1. Reset / Backup / Branding', icon: Database },
          { id: 'structure', label: '2. Depts, Sessions & Subjects', icon: Building2 },
          { id: 'people', label: '3. Add Faculty & Students', icon: Users },
          { id: 'csv', label: '4. CSV Bulk Import', icon: FileSpreadsheet },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id as typeof tab);
              setFormMsg('');
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {formMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          <AlertTriangle className="h-4 w-4 shrink-0" /> {formMsg}
        </div>
      )}

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <h2 className="text-base font-bold text-slate-900">College Branding Settings</h2>
            <p className="mt-1 text-xs text-slate-500">Updates portal header, receipts &amp; marksheets immediately.</p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600">Full College Name</label>
                <input value={instName} onChange={(e) => setInstName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Short Name</label>
                <input value={instShort} onChange={(e) => setInstShort(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">City / Campus Location</label>
                <input value={instCity} onChange={(e) => setInstCity(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <Button className="mt-4" onClick={() => updatePolicy({ name: instName, shortName: instShort, city: instCity })}>
              Save Branding
            </Button>
          </Card>

          <Card className="lg:col-span-5">
            <h2 className="text-base font-bold text-slate-900">Workspace Data Mode</h2>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-slate-50 p-2.5"><p className="font-bold text-slate-900">{state.departments.length}</p><p className="text-slate-500">Depts</p></div>
              <div className="rounded-xl bg-slate-50 p-2.5"><p className="font-bold text-slate-900">{state.faculty.length}</p><p className="text-slate-500">Faculty</p></div>
              <div className="rounded-xl bg-slate-50 p-2.5"><p className="font-bold text-slate-900">{state.students.length}</p><p className="text-slate-500">Students</p></div>
            </div>

            <div className="mt-4 space-y-2.5">
              <Button variant="secondary" className="w-full" onClick={handleExportJson}>
                <Download className="h-4 w-4" /> Export JSON Backup
              </Button>
              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-4 w-4" /> Restore JSON Backup
                <input type="file" accept="application/json" onChange={handleJsonRestore} className="hidden" />
              </label>
              <Button variant="secondary" className="w-full" onClick={resetDemoData}>
                <RotateCcw className="h-4 w-4" /> Reload Demo Sample Data
              </Button>
              {!confirmClear ? (
                <Button variant="danger" className="w-full" onClick={() => setConfirmClear(true)}>
                  <Trash2 className="h-4 w-4" /> Start Fresh (Clear Demo Data)
                </Button>
              ) : (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs">
                  <p className="font-semibold text-rose-800">Confirm clearing all browser records?</p>
                  <p className="mt-0.5 text-rose-700">Export backup first if needed. You can always reload demo data later.</p>
                  <div className="mt-2.5 flex gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        clearToEmptyDatabase();
                        setConfirmClear(false);
                      }}
                    >
                      Yes, Clear Now
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setConfirmClear(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="lg:col-span-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Production PostgreSQL Migration Order</h3>
              <Badge tone="emerald">database/migrations/V1 → V6</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Jab aap PostgreSQL + Spring Boot setup karein, real data dalne ke liye exactly yeh sequence follow karein:
              <strong> 1. Institution → 2. Departments → 3. Sessions &amp; Holidays → 4. Faculty &amp; Subjects → 5. Students (CSV/Form) → 6. Verified Parent Links → 7. Fee Structures</strong>.
              Complete guide repository ke <strong>database/README.md</strong> mein ready hai.
            </p>
          </Card>
        </div>
      )}

      {tab === 'structure' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-brand-600" /> Add Department
            </h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setFormMsg('');
                const res = addDepartment(deptForm);
                if (!res.ok) setFormMsg(res.error ?? 'Error');
                else setDeptForm({ code: '', name: '', shortName: '', hodName: '', program: '' });
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Code (e.g. ME)" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Short Name (e.g. Mech)" value={deptForm.shortName} onChange={(e) => setDeptForm({ ...deptForm, shortName: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <input required placeholder="Full Name (e.g. Mechanical Engineering)" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="HOD Name (optional)" value={deptForm.hodName} onChange={(e) => setDeptForm({ ...deptForm, hodName: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Programs (comma-separated, e.g. B.Tech ME, M.Tech Thermal)" value={deptForm.program} onChange={(e) => setDeptForm({ ...deptForm, program: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <Button type="submit"><Plus className="h-4 w-4" /> Add Department</Button>
            </form>
          </Card>

          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <Calendar className="h-4 w-4 text-emerald-600" /> Add Academic Session &amp; Holiday
            </h2>
            <form
              className="space-y-3 border-b border-slate-100 pb-4"
              onSubmit={(e) => {
                e.preventDefault();
                addAcademicSession(sesForm);
                setSesForm({ label: '', startDate: '2026-07-15', endDate: '2026-12-20', status: 'ACTIVE' });
              }}
            >
              <input required placeholder="Session label (e.g. 2027-28 Odd Semester)" value={sesForm.label} onChange={(e) => setSesForm({ ...sesForm, label: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-3 gap-2">
                <input type="date" value={sesForm.startDate} onChange={(e) => setSesForm({ ...sesForm, startDate: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                <input type="date" value={sesForm.endDate} onChange={(e) => setSesForm({ ...sesForm, endDate: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                <select value={sesForm.status} onChange={(e) => setSesForm({ ...sesForm, status: e.target.value as 'ACTIVE' | 'PLANNED' | 'ARCHIVED' })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs">
                  <option value="ACTIVE">ACTIVE</option><option value="PLANNED">PLANNED</option><option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
              <Button type="submit" size="sm" variant="emerald"><Plus className="h-3.5 w-3.5" /> Add Session</Button>
            </form>

            <form
              className="mt-4 space-y-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                addHoliday(holForm);
                setHolForm({ date: '2027-01-26', name: '', type: 'PUBLIC' });
              }}
            >
              <div className="grid grid-cols-3 gap-2">
                <input type="date" value={holForm.date} onChange={(e) => setHolForm({ ...holForm, date: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                <input required placeholder="Holiday name" value={holForm.name} onChange={(e) => setHolForm({ ...holForm, name: e.target.value })} className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              </div>
              <Button type="submit" size="sm" variant="secondary"><Plus className="h-3.5 w-3.5" /> Add Holiday</Button>
            </form>
          </Card>

          <Card className="lg:col-span-2">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-violet-600" /> Add Course / Subject Offering
            </h2>
            <form
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
              onSubmit={(e) => {
                e.preventDefault();
                setFormMsg('');
                const res = addCourseOffering({
                  ...offForm,
                  departmentId: offForm.departmentId || state.departments[0]?.id || '',
                  facultyId: offForm.facultyId || state.faculty[0]?.id || '',
                });
                if (!res.ok) setFormMsg(res.error ?? 'Error');
                else setOffForm({ ...offForm, code: '', title: '' });
              }}
            >
              <input required placeholder="Code (e.g. CS-401)" value={offForm.code} onChange={(e) => setOffForm({ ...offForm, code: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="Subject Title" value={offForm.title} onChange={(e) => setOffForm({ ...offForm, title: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <select value={offForm.departmentId} onChange={(e) => setOffForm({ ...offForm, departmentId: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                {state.departments.map((d) => <option key={d.id} value={d.id}>{d.shortName}</option>)}
              </select>
              <select value={offForm.facultyId} onChange={(e) => setOffForm({ ...offForm, facultyId: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                {state.faculty.length === 0 ? <option value="">Add faculty first</option> : state.faculty.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <input type="number" min={1} max={10} placeholder="Sem" value={offForm.semester} onChange={(e) => setOffForm({ ...offForm, semester: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="Section (A/B)" value={offForm.section} onChange={(e) => setOffForm({ ...offForm, section: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <select value={offForm.type} onChange={(e) => setOffForm({ ...offForm, type: e.target.value as 'THEORY' | 'LAB' | 'ELECTIVE' })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                <option value="THEORY">THEORY</option><option value="LAB">LAB</option><option value="ELECTIVE">ELECTIVE</option>
              </select>
              <Button type="submit"><Plus className="h-4 w-4" /> Add Subject</Button>
            </form>
          </Card>
        </div>
      )}

      {tab === 'people' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 text-base font-bold text-slate-900">Add Faculty Member</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setFormMsg('');
                const res = addFacultyMember({ ...facForm, departmentId: facForm.departmentId || state.departments[0]?.id || '' });
                if (!res.ok) setFormMsg(res.error ?? 'Error');
                else setFacForm({ employeeCode: '', name: '', email: '', phone: '', departmentId: state.departments[0]?.id ?? '', designation: 'Assistant Professor', specialization: '' });
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Employee Code" value={facForm.employeeCode} onChange={(e) => setFacForm({ ...facForm, employeeCode: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <input required placeholder="Full Name" value={facForm.name} onChange={(e) => setFacForm({ ...facForm, name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="email" placeholder="Email" value={facForm.email} onChange={(e) => setFacForm({ ...facForm, email: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Phone" value={facForm.phone} onChange={(e) => setFacForm({ ...facForm, phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={facForm.departmentId} onChange={(e) => setFacForm({ ...facForm, departmentId: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
                  {state.departments.map((d) => <option key={d.id} value={d.id}>{d.shortName}</option>)}
                </select>
                <input placeholder="Designation" value={facForm.designation} onChange={(e) => setFacForm({ ...facForm, designation: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <input placeholder="Specialization (e.g. Networks, AI)" value={facForm.specialization} onChange={(e) => setFacForm({ ...facForm, specialization: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <Button type="submit"><Plus className="h-4 w-4" /> Add Faculty</Button>
            </form>
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-bold text-slate-900">Add Student Record</h2>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setFormMsg('');
                const res = addStudentRecord({ ...stuForm, departmentId: stuForm.departmentId || state.departments[0]?.id || '' });
                if (!res.ok) setFormMsg(res.error ?? 'Error');
                else setStuForm({ ...stuForm, rollNo: '', name: '', email: '', phone: '' });
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Enrollment / Roll No" value={stuForm.rollNo} onChange={(e) => setStuForm({ ...stuForm, rollNo: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <input required placeholder="Full Name" value={stuForm.name} onChange={(e) => setStuForm({ ...stuForm, name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="email" placeholder="Email" value={stuForm.email} onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="Phone" value={stuForm.phone} onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select value={stuForm.departmentId} onChange={(e) => setStuForm({ ...stuForm, departmentId: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs">
                  {state.departments.map((d) => <option key={d.id} value={d.id}>{d.shortName}</option>)}
                </select>
                <input placeholder="Program" value={stuForm.program} onChange={(e) => setStuForm({ ...stuForm, program: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                <input placeholder="Batch" value={stuForm.batch} onChange={(e) => setStuForm({ ...stuForm, batch: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" min={1} max={10} placeholder="Sem" value={stuForm.semester} onChange={(e) => setStuForm({ ...stuForm, semester: Number(e.target.value) })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                <input placeholder="Section" value={stuForm.section} onChange={(e) => setStuForm({ ...stuForm, section: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                <input placeholder="Category" value={stuForm.category} onChange={(e) => setStuForm({ ...stuForm, category: e.target.value })} className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
              </div>
              <Button type="submit" variant="emerald"><Plus className="h-4 w-4" /> Add Student</Button>
            </form>
          </Card>
        </div>
      )}

      {tab === 'csv' && (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Bulk Import Students via CSV (Dry-Run Preview)</h2>
              <p className="mt-1 text-xs text-slate-500">
                Upload an Excel-exported CSV locally (never committed to Git). Preview parses rows and blocks duplicate roll numbers automatically.
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={handleDownloadCsvTemplate}>
                <Download className="h-3.5 w-3.5" /> Download CSV Template
              </Button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700">
                <Upload className="h-3.5 w-3.5" /> Choose CSV File
                <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
              </label>
            </div>
          </div>

          {csvPreview.length > 0 && (
            <div className="mt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <Badge tone="brand">{csvPreview.length} row(s) ready in preview</Badge>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setCsvPreview([])}>Discard Preview</Button>
                  <Button
                    size="sm"
                    variant="emerald"
                    onClick={() => {
                      bulkImportStudents(csvPreview);
                      setCsvPreview([]);
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Import Into Portal
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-slate-50 uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Roll No</th>
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Dept</th>
                      <th className="px-3 py-2">Program / Batch</th>
                      <th className="px-3 py-2">Sem / Sec</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {csvPreview.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-mono">{row.rollNo}</td>
                        <td className="px-3 py-2 font-semibold">{row.name}</td>
                        <td className="px-3 py-2">{row.departmentCode}</td>
                        <td className="px-3 py-2">{row.program} · {row.batch}</td>
                        <td className="px-3 py-2">Sem {row.semester}{row.section}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
