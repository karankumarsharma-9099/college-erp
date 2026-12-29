import React, { useState } from 'react';
import { Library, BedDouble, Bus, Briefcase, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { getVerifiedWards } from '../data/rbac';
import { Badge, Button, Card, PageHeader, formatINR } from '../components/ui';

export const LibraryPage: React.FC = () => {
  const { state, currentUser, activeWardId, issueLibraryBook, returnLibraryBook } = useErp();
  const isLib = currentUser.role === 'LIBRARIAN';
  const [stuId, setStuId] = useState('STU-104');

  const targetStuId = currentUser.role === 'STUDENT' ? currentUser.studentId : currentUser.role === 'PARENT' ? activeWardId : null;
  const loans = targetStuId ? state.libraryLoans.filter((l) => l.borrowerId === targetStuId) : state.libraryLoans;

  return (
    <div>
      <PageHeader
        title="Library Management"
        subtitle="Catalog OPAC, issue/return circulation & automatic overdue fine feed into MOD-FEE (WF-008)"
        badge="OBS-008 · Release 2 · MOD-LIB"
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Library className="h-4 w-4 text-cyan-600" /> Book Catalog
            </h2>
            {isLib && (
              <select value={stuId} onChange={(e) => setStuId(e.target.value)} className="rounded-xl border border-slate-300 px-2.5 py-1 text-xs">
                {state.students.map((s) => <option key={s.id} value={s.id}>Issue to: {s.name}</option>)}
              </select>
            )}
          </div>
          <div className="space-y-3">
            {state.libraryBooks.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div>
                  <p className="font-semibold text-slate-900">{b.title}</p>
                  <p className="text-xs text-slate-500">{b.author} · ISBN {b.isbn} · Shelf {b.shelf}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={b.availableCopies > 0 ? 'emerald' : 'rose'}>
                    {b.availableCopies}/{b.totalCopies} avail.
                  </Badge>
                  {isLib && (
                    <Button size="sm" disabled={b.availableCopies <= 0} onClick={() => issueLibraryBook(b.id, stuId)}>
                      Issue
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <h2 className="mb-3 text-base font-bold text-slate-900">Active &amp; Recent Loans</h2>
          <div className="space-y-3">
            {loans.map((l) => {
              const book = state.libraryBooks.find((b) => b.id === l.bookId);
              return (
                <div key={l.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{book?.title}</span>
                    <Badge tone={l.status === 'OVERDUE' ? 'rose' : l.status === 'RETURNED' ? 'emerald' : 'sky'}>{l.status}</Badge>
                  </div>
                  <p className="mt-1 text-slate-600">{l.borrowerName} · {l.accessionNo} · Due {l.dueDate}</p>
                  {l.fineAmount > 0 && <p className="mt-0.5 font-semibold text-rose-600">Fine: {formatINR(l.fineAmount)} (syncs to Fees on return)</p>}
                  {isLib && l.status !== 'RETURNED' && (
                    <Button size="sm" variant="emerald" className="mt-2" onClick={() => returnLibraryBook(l.id)}>
                      Accept Return
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};

export const HostelPage: React.FC = () => {
  const { state, currentUser, activeWardId, allocateHostelBed, checkoutHostelBed, addHostelComplaint } = useErp();
  const isHostel = currentUser.role === 'HOSTEL_ADMIN';
  const [stuId, setStuId] = useState('STU-104');
  const [complaint, setComplaint] = useState('');

  const targetStuId = currentUser.role === 'STUDENT' ? currentUser.studentId : currentUser.role === 'PARENT' ? activeWardId : null;
  const targetBeds = targetStuId ? state.hostelBeds.filter((b) => b.studentId === targetStuId) : state.hostelBeds;

  return (
    <div>
      <PageHeader
        title="Hostel Management"
        subtitle="Room/bed inventory, concurrency-safe allocation & hostel fee demand feed (WF-009)"
        badge="OBS-006 · Release 2 · MOD-HST"
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <BedDouble className="h-4 w-4 text-orange-600" /> {targetStuId ? 'Assigned Hostel Bed' : 'Block & Bed Matrix'}
            </h2>
            {isHostel && (
              <select value={stuId} onChange={(e) => setStuId(e.target.value)} className="rounded-xl border border-slate-300 px-2.5 py-1 text-xs">
                {state.students.map((s) => <option key={s.id} value={s.id}>Assign: {s.name}</option>)}
              </select>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {targetBeds.map((b) => {
              const occ = b.studentId ? state.students.find((s) => s.id === b.studentId) : null;
              return (
                <div key={b.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{b.block} · {b.roomNo} ({b.bedLabel})</span>
                    <Badge tone={b.status === 'AVAILABLE' ? 'emerald' : b.status === 'OCCUPIED' ? 'sky' : 'amber'}>{b.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{b.roomType} · {formatINR(b.feePerTerm)} / term</p>
                  {occ && <p className="mt-1 text-xs font-medium text-slate-700">Occupant: {occ.name}</p>}
                  {isHostel && b.status === 'AVAILABLE' && (
                    <Button size="sm" className="mt-2.5" onClick={() => allocateHostelBed(b.id, stuId)}>Allocate Bed</Button>
                  )}
                  {isHostel && b.status === 'OCCUPIED' && (
                    <Button size="sm" variant="secondary" className="mt-2.5" onClick={() => checkoutHostelBed(b.id)}>Checkout</Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <h2 className="mb-3 text-base font-bold text-slate-900">Maintenance Requests</h2>
          {currentUser.role === 'STUDENT' && (
            <div className="mb-3 flex gap-2">
              <input value={complaint} onChange={(e) => setComplaint(e.target.value)} placeholder="Describe room issue..." className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs" />
              <Button
                size="sm"
                onClick={() => {
                  if (!complaint.trim()) return;
                  addHostelComplaint(currentUser.studentId ?? 'STU-101', 'Block-A / R-204', complaint.trim());
                  setComplaint('');
                }}
              >
                Log
              </Button>
            </div>
          )}
          <div className="space-y-2.5">
            {state.hostelComplaints.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{c.roomNo}</span>
                  <Badge tone="amber">{c.status}</Badge>
                </div>
                <p className="mt-1 text-slate-600">{c.issue}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export const TransportPage: React.FC = () => {
  const { state, currentUser, allocateTransportPass } = useErp();
  const isTrn = currentUser.role === 'TRANSPORT_ADMIN';
  const [stuId, setStuId] = useState('STU-104');

  return (
    <div>
      <PageHeader
        title="Transportation Management"
        subtitle="Routes, ordered stops, vehicle capacity guard, compliance dates & fee feed (WF-010)"
        badge="OBS-007 · Release 2 · MOD-TRN"
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {state.transportRoutes.map((r) => {
          const full = r.allocated >= r.capacity;
          return (
            <Card key={r.id}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Bus className="h-4 w-4 text-lime-700" /> {r.routeNo} — {r.name}
                  </h2>
                  <p className="text-xs text-slate-500">{r.vehicleNo} · Driver: {r.driverName} ({r.driverPhone})</p>
                </div>
                <Badge tone={full ? 'rose' : 'emerald'}>{r.allocated}/{r.capacity} seats</Badge>
              </div>

              <div className="mt-3 space-y-2">
                {r.stops.map((st) => (
                  <div key={st.name} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{st.name}</span>
                      <span className="ml-2 text-slate-500">{st.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-700">{formatINR(st.feePerTerm)}/term</span>
                      {isTrn && (
                        <Button size="sm" disabled={full} onClick={() => allocateTransportPass(r.id, st.name, stuId)}>
                          Issue
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                <span>Insurance valid till: <strong>{r.insuranceExpiry}</strong></span>
                {full && <span className="flex items-center gap-1 font-semibold text-rose-600"><AlertTriangle className="h-3.5 w-3.5" /> Capacity Full</span>}
              </div>
            </Card>
          );
        })}
      </div>
      {isTrn && (
        <Card className="mt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-slate-700">Selected student for pass issue:</span>
            <select value={stuId} onChange={(e) => setStuId(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs">
              {state.students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.rollNo})</option>)}
            </select>
          </div>
        </Card>
      )}
    </div>
  );
};

export const PlacementsPage: React.FC = () => {
  const { state, currentUser, activeWardId, applyPlacementDrive, updateApplicationStatus } = useErp();
  const isTpo = currentUser.role === 'PLACEMENT_OFFICER';
  const wards = getVerifiedWards(state, currentUser);
  const stuId = currentUser.role === 'STUDENT' ? currentUser.studentId : currentUser.role === 'PARENT' && activeWardId && wards.includes(activeWardId) ? activeWardId : null;
  const student = stuId ? state.students.find((s) => s.id === stuId) : null;

  return (
    <div>
      <PageHeader
        title="Training & Placement Cell"
        subtitle="Company drives, verified CGPA/backlog eligibility engine (RLA-010) & applications (WF-007)"
        badge="OBS-005 · Release 2 · MOD-PLC"
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {state.placementDrives.map((d) => {
          const applied = student ? d.applications.find((a) => a.studentId === student.id) : null;
          const eligible = student
            ? d.allowedDepts.includes(student.departmentId) &&
              student.cgpa >= d.minCgpa &&
              student.activeBacklogs <= d.maxBacklogs
            : false;

          return (
            <Card key={d.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Briefcase className="h-4 w-4 text-fuchsia-600" /> {d.company}
                  </h2>
                  <p className="text-sm font-semibold text-brand-700">{d.roleTitle} · {d.packageLpa}</p>
                </div>
                <Badge tone="brand">{d.location}</Badge>
              </div>
              <p className="mt-2 text-xs text-slate-600">{d.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                <Badge tone="slate">Min CGPA {d.minCgpa}</Badge>
                <Badge tone="slate">Max BL {d.maxBacklogs}</Badge>
                <Badge tone="amber">Deadline {d.deadline}</Badge>
              </div>

              {student && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  {applied ? (
                    <Badge tone="emerald"><CheckCircle2 className="h-3.5 w-3.5" /> Status: {applied.status}</Badge>
                  ) : currentUser.role === 'STUDENT' ? (
                    <Button size="sm" disabled={!eligible} onClick={() => applyPlacementDrive(d.id, student.id)}>
                      {eligible ? 'Apply Now' : 'Not Eligible'}
                    </Button>
                  ) : (
                    <Badge tone={eligible ? 'emerald' : 'rose'}>
                      Ward {eligible ? 'Eligible' : 'Not Eligible'}
                    </Badge>
                  )}
                  <span className="text-[11px] text-slate-400">Drive Date: {d.driveDate}</span>
                </div>
              )}

              {isTpo && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="mb-2 text-xs font-semibold text-slate-700">Applicants ({d.applications.length})</p>
                  {d.applications.length === 0 ? (
                    <p className="text-xs text-slate-400">No applications yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {d.applications.map((a) => {
                        const cand = state.students.find((s) => s.id === a.studentId);
                        return (
                          <div key={a.studentId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                            <span className="font-semibold">{cand?.name} (CGPA {cand?.cgpa})</span>
                            <select
                              value={a.status}
                              onChange={(e) =>
                                updateApplicationStatus(
                                  d.id,
                                  a.studentId,
                                  e.target.value as 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'ACCEPTED' | 'REJECTED'
                                )
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                            >
                              {['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'ACCEPTED', 'REJECTED'].map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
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
