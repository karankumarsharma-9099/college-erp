import React, { useState } from 'react';
import { Wallet, Receipt, Printer, Plus, ShieldCheck, RotateCcw, CreditCard } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { getVerifiedWards } from '../data/rbac';
import { FeeInvoice, PaymentReceipt } from '../types/erp';
import { Badge, Button, Card, KpiCard, PageHeader, formatINR } from '../components/ui';

export const FeesPaymentsPage: React.FC = () => {
  const {
    state,
    currentUser,
    activeSessionId,
    activeWardId,
    payInvoice,
    refundReceipt,
    requestConcession,
    reviewConcession,
    generateBatchInvoice,
  } = useErp();

  const [payingInvoice, setPayingInvoice] = useState<FeeInvoice | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<PaymentReceipt['mode']>('ONLINE_GATEWAY');
  const [payRef, setPayRef] = useState('');
  const [receiptModal, setReceiptModal] = useState<PaymentReceipt | null>(null);
  const [batchTitle, setBatchTitle] = useState('Tech Lab Maintenance Fee');
  const [batchAmount, setBatchAmount] = useState('1500');

  const isLearner = currentUser.role === 'STUDENT' || currentUser.role === 'PARENT';
  const wards = getVerifiedWards(state, currentUser);
  const scopedStuId =
    currentUser.role === 'STUDENT'
      ? currentUser.studentId
      : currentUser.role === 'PARENT' && activeWardId && wards.includes(activeWardId)
      ? activeWardId
      : null;

  const invoices = isLearner
    ? state.invoices.filter((i) => i.studentId === scopedStuId)
    : state.invoices;
  const receipts = isLearner
    ? state.receipts.filter((r) => r.studentId === scopedStuId)
    : state.receipts;

  const totalBilled = invoices.reduce((s, i) => s + i.amount + i.lateFee - i.concession, 0);
  const totalPaid = invoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalDue = Math.max(0, totalBilled - totalPaid);

  const canPay = ['STUDENT', 'PARENT', 'ACCOUNTANT'].includes(currentUser.role);
  const canManage = currentUser.role === 'ACCOUNTANT';
  const canApproveWaiver = ['PRINCIPAL', 'COLLEGE_ADMIN'].includes(currentUser.role);

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;
    const res = payInvoice({
      invoiceId: payingInvoice.id,
      amount: Number(payAmount),
      mode: payMode,
      referenceNo: payRef,
    });
    if (res.ok) {
      setPayingInvoice(null);
      setPayAmount('');
      setPayRef('');
    }
  };

  return (
    <div>
      <PageHeader
        title="Fees & Payments"
        subtitle="Immutable fee ledger, idempotent batch billing, receipts, concessions & refund audit trail (WF-004)"
        badge="OBS-003 · MOD-FEE / MOD-PAY"
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Billed (Net)" value={formatINR(totalBilled)} icon={Wallet} tone="brand" />
        <KpiCard label="Total Paid" value={formatINR(totalPaid)} icon={CreditCard} tone="emerald" />
        <KpiCard label="Outstanding Balance" value={formatINR(totalDue)} icon={Receipt} tone={totalDue > 0 ? 'rose' : 'emerald'} />
      </div>

      {/* Accountant Batch Billing */}
      {canManage && (
        <Card className="mb-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Plus className="h-4 w-4 text-brand-600" /> Batch Invoice Generator (Idempotent — Never Double-Bills)
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input value={batchTitle} onChange={(e) => setBatchTitle(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2" placeholder="Invoice title" />
            <input type="number" value={batchAmount} onChange={(e) => setBatchAmount(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="Amount INR" />
            <Button onClick={() => generateBatchInvoice(activeSessionId, 'DEPT-CSE', Number(batchAmount) || 0, batchTitle)}>
              Generate CSE Batch
            </Button>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">Try clicking twice — the second run detects identical source reference IDs and refuses duplicate billing.</p>
        </Card>
      )}

      {/* Invoices Table */}
      <Card className="mb-6">
        <h2 className="mb-3 text-base font-bold text-slate-900">Student Fee Invoices</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Invoice No</th>
                {!isLearner && <th className="py-2 pr-4">Student</th>}
                <th className="py-2 pr-4">Description &amp; Source</th>
                <th className="py-2 pr-4">Net Payable</th>
                <th className="py-2 pr-4">Paid</th>
                <th className="py-2 pr-4">Due</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => {
                const stu = state.students.find((s) => s.id === inv.studentId);
                const net = Math.max(0, inv.amount + inv.lateFee - inv.concession);
                const due = Math.max(0, net - inv.paidAmount);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-brand-700">{inv.invoiceNo}</td>
                    {!isLearner && <td className="py-3 pr-4 text-xs font-medium text-slate-800">{stu?.name}</td>}
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-900">{inv.title}</p>
                      <p className="text-[11px] text-slate-500">Source: {inv.sourceModule} · Due {inv.dueDate}{inv.concession > 0 ? ` · Waiver ${formatINR(inv.concession)}` : ''}{inv.lateFee > 0 ? ` · Late ${formatINR(inv.lateFee)}` : ''}</p>
                    </td>
                    <td className="py-3 pr-4 font-semibold">{formatINR(net)}</td>
                    <td className="py-3 pr-4 text-emerald-700">{formatINR(inv.paidAmount)}</td>
                    <td className="py-3 pr-4 font-semibold text-rose-600">{formatINR(due)}</td>
                    <td className="py-3 pr-4">
                      <Badge tone={inv.status === 'PAID' ? 'emerald' : inv.status === 'OVERDUE' ? 'rose' : 'amber'}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {canPay && due > 0 && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setPayingInvoice(inv);
                              setPayAmount(String(due));
                            }}
                          >
                            Pay
                          </Button>
                        )}
                        {canManage && due > 0 && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => requestConcession(inv.studentId, inv.id, Math.min(2000, due), 'Financial hardship review')}
                          >
                            Waiver
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Receipts */}
        <Card className="lg:col-span-8">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Receipt className="h-4 w-4 text-emerald-600" /> Immutable Payment Receipts
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 uppercase text-slate-500">
                  <th className="py-2 pr-3">Receipt No</th>
                  <th className="py-2 pr-3">Paid By</th>
                  <th className="py-2 pr-3">Mode / Ref</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receipts.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-slate-800">{r.receiptNo}</td>
                    <td className="py-2.5 pr-3 text-slate-700">{r.paidByName} ({r.paidByRole})</td>
                    <td className="py-2.5 pr-3 text-slate-500">{r.mode}<br />{r.referenceNo}</td>
                    <td className="py-2.5 pr-3 font-bold text-slate-900">{formatINR(r.amount)}</td>
                    <td className="py-2.5 pr-3">
                      <Badge tone={r.status === 'SETTLED' ? 'emerald' : 'rose'}>{r.status}</Badge>
                    </td>
                    <td className="py-2.5">
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="secondary" onClick={() => setReceiptModal(r)}>
                          <Printer className="h-3.5 w-3.5" /> View
                        </Button>
                        {canManage && r.status === 'SETTLED' && (
                          <Button size="sm" variant="danger" onClick={() => refundReceipt(r.id, 'Duplicate payment / refund request')}>
                            <RotateCcw className="h-3 w-3" /> Reverse
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Concessions / Maker-Checker */}
        <Card className="lg:col-span-4">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-amber-600" /> Concession Approvals (SoD)
          </h2>
          <div className="space-y-3">
            {state.concessions.map((c) => {
              const stu = state.students.find((s) => s.id === c.studentId);
              return (
                <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{stu?.name} · {formatINR(c.amount)}</span>
                    <Badge tone={c.status === 'APPROVED' ? 'emerald' : c.status === 'REJECTED' ? 'rose' : 'amber'}>{c.status}</Badge>
                  </div>
                  <p className="mt-1 text-slate-600">{c.reason}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Maker: {c.requestedBy}</p>
                  {c.status === 'PENDING_APPROVAL' && (canApproveWaiver || canManage) && (
                    <div className="mt-2.5 flex gap-2">
                      <Button size="sm" variant="emerald" onClick={() => reviewConcession(c.id, 'APPROVED')}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => reviewConcession(c.id, 'REJECTED')}>Reject</Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Payment Modal */}
      {payingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Record / Simulate Fee Payment</h3>
            <p className="mt-1 text-xs text-slate-500">{payingInvoice.invoiceNo} · {payingInvoice.title}</p>
            <form onSubmit={handlePaySubmit} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Amount (INR)</label>
                <input type="number" required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Payment Mode</label>
                <select value={payMode} onChange={(e) => setPayMode(e.target.value as PaymentReceipt['mode'])} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                  <option value="ONLINE_GATEWAY">Online Gateway (Demo Verified Webhook)</option>
                  <option value="UPI_REF">UPI Reference</option>
                  <option value="NEFT_RTGS">NEFT / RTGS</option>
                  <option value="DD_CHEQUE">DD / Cheque</option>
                  {canManage && <option value="CASH">Cash Counter</option>}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Transaction Reference (optional)</label>
                <input value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Auto-generated if blank" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setPayingInvoice(null)}>Cancel</Button>
                <Button type="submit" variant="emerald">Confirm Payment</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="border-b border-slate-200 pb-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Official Fee Receipt (Fictional Demo)</p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{state.activeInstitution.name}</h3>
              <p className="font-mono text-xs text-slate-500">Receipt No: {receiptModal.receiptNo}</p>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Student</span><span className="font-semibold">{state.students.find((s) => s.id === receiptModal.studentId)?.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Paid By</span><span className="font-semibold">{receiptModal.paidByName} ({receiptModal.paidByRole})</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Mode / Ref</span><span>{receiptModal.mode} · {receiptModal.referenceNo}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Timestamp</span><span>{receiptModal.paidAt}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span><Badge tone={receiptModal.status === 'SETTLED' ? 'emerald' : 'rose'}>{receiptModal.status}</Badge></div>
              <div className="mt-3 flex justify-between rounded-xl bg-slate-100 p-3 text-base font-bold">
                <span>Amount Received</span><span>{formatINR(receiptModal.amount)}</span>
              </div>
              {receiptModal.refundReason && (
                <p className="rounded-lg bg-rose-50 p-2 text-xs text-rose-700">Reversal Note: {receiptModal.refundReason}</p>
              )}
            </div>
            <div className="no-print mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReceiptModal(null)}>Close</Button>
              <Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / PDF</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
