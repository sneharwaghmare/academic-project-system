import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import DynamicQRCode from '../../components/DynamicQRCode';
import ReceiptModal from '../../components/ReceiptModal';
import {
  CreditCard, IndianRupee, QrCode, Upload, CheckCircle2,
  AlertCircle, ShieldCheck, Clock, ExternalLink, Printer
} from 'lucide-react';

export default function StudentPayments() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  // Submission Form States (SRS 3.5 Step 4)
  const [payAmount, setPayAmount] = useState('');
  const [upiTxnId, setUpiTxnId] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);

  const { showToast } = useNotification();

  useEffect(() => {
    fetchMyProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchPaymentInfo(selectedProjectId);
    }
  }, [selectedProjectId]);

  const fetchMyProjects = async () => {
    try {
      const res = await api.get('/projects');
      if (res.data.success && res.data.projects.length > 0) {
        setProjects(res.data.projects);
        setSelectedProjectId(res.data.projects[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentInfo = async (projId) => {
    setPaymentInfo(null);
    setPayAmount('');
    try {
      const res = await api.get(`/payments/project/${projId}`);
      if (res.data.success) {
        setPaymentInfo(res.data);
        setPayAmount(res.data.amountToPay || '');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const enteredAmount = Number(payAmount);
    const maximumAmount = Number(paymentInfo?.availableAmount) || 0;

    if (!Number.isFinite(enteredAmount) || enteredAmount <= 0) {
      showToast('Please enter a valid payment amount greater than zero.', 'error');
      return;
    }

    if (enteredAmount > maximumAmount) {
      showToast(`Amount cannot exceed the available balance of ₹${maximumAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`, 'error');
      return;
    }

    if (!upiTxnId.trim()) {
      showToast('UPI Transaction ID (UTR) is required.', 'error');
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append('project_id', selectedProjectId);
    formData.append('amount', enteredAmount.toFixed(2));
    formData.append('upi_transaction_id', upiTxnId.trim());
    formData.append('payment_method', 'UPI');
    if (screenshotFile) {
      formData.append('payment_screenshot', screenshotFile);
    }

    try {
      const res = await api.post('/payments/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast(res.data.message);
        setUpiTxnId('');
        setScreenshotFile(null);
        fetchPaymentInfo(selectedProjectId);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error submitting payment proof.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-400 space-y-3">
        <p>No registered projects available for payments.</p>
      </div>
    );
  }

  const { project, upi_settings, payments } = paymentInfo || {
    project: {}, upi_settings: {}, payments: []
  };
  const availableAmount = Number(paymentInfo?.availableAmount) || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">UPI Fee Payments & Verification Desk</h2>
        {/* <p className="text-xs text-slate-500">
          SRS v1.0 Section 3.5 - Dynamic UPI QR code generation, transaction proof submission and verification receipts
        </p> */}
      </div>

      {/* Project Selector Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="w-full sm:w-auto flex items-center gap-2">
          <span className="font-semibold text-slate-700 shrink-0">Select Project:</span>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full sm:w-80 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.project_code} - {p.project_name}
              </option>
            ))}
          </select>
        </div>

        {project && (
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Payment Status:</span>
            <StatusBadge status={project.payment_status} />
          </div>
        )}
      </div>

      {/* Student Payment Screen Table (SRS Page 6 Specification) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Project Fee</span>
          <p className="text-xl font-bold text-slate-900 mt-1">₹{parseFloat(project.total_fees || 0).toLocaleString('en-IN')}</p>
          <span className="text-[10px] text-slate-400">Total approved cost</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-sm bg-gradient-to-b from-blue-50/20 to-white">
          <span className="text-[10px] uppercase font-bold text-blue-700 block">Advance Required</span>
          <p className="text-xl font-bold text-blue-700 mt-1">₹{parseFloat(project.advance_required || 0).toLocaleString('en-IN')}</p>
          <span className="text-[10px] text-slate-400">Initial mandatory deposit</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm bg-gradient-to-b from-emerald-50/20 to-white">
          <span className="text-[10px] uppercase font-bold text-emerald-700 block">Verified Payment</span>
          <p className="text-xl font-bold text-emerald-800 mt-1">₹{parseFloat(project.verified_paid_amount || 0).toLocaleString('en-IN')}</p>
          <span className="text-[10px] text-emerald-600 font-semibold">Credited to project</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm bg-gradient-to-b from-rose-50/20 to-white">
          <span className="text-[10px] uppercase font-bold text-rose-700 block">Remaining Balance</span>
          <p className="text-xl font-bold text-rose-700 mt-1">₹{parseFloat(project.remaining_amount || 0).toLocaleString('en-IN')}</p>
          <span className="text-[10px] text-slate-400">Pending balance due</span>
        </div>
      </div>

      {/* Interactive Payment Section: Dynamic UPI QR + Submission Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dynamic UPI QR Code (SRS Section 3.5) */}
        <div className="lg:col-span-5">
          <DynamicQRCode
            upiId={upi_settings.upi_id || 'academicprojects@upi'}
            accountName={upi_settings.account_display_name || 'Academic Project Cell'}
            amount={payAmount}
            projectCode={project.project_code}
            note={`Fee for ${project.project_code}`}
          />
        </div>

        {/* Payment Submission Form (SRS Section 3.5 Step 4) */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5 text-xs">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Submit UPI Payment Proof (Workflow Step 4)</span>
              </h3>
              <p className="text-slate-500 text-[11px] mt-0.5">
                After transferring through your UPI app, submit the 12-digit UTR reference ID and attach the payment screenshot.
              </p>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Amount Transferred (₹) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="number"
                    min="0.01"
                    max={availableAmount}
                    step="0.01"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="Enter transferred amount in INR"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
                <span className="mt-1 block text-[10px] text-slate-500">
                  Partial payments are allowed. Available to pay now: ₹{availableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  12-Digit UPI Reference / UTR Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={upiTxnId}
                  onChange={(e) => setUpiTxnId(e.target.value)}
                  placeholder="e.g. 408912345678 or UPI/2026/..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  SRS Rule #5: Duplicate UPI transaction IDs are automatically flagged and blocked.
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Payment Screenshot Proof (PNG, JPG, JPEG) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required
                  onChange={(e) => setScreenshotFile(e.target.files[0])}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 text-[11px] space-y-1">
                <p className="font-bold">Critical Payment Rules:</p>
                <p>1. Only manager-verified transactions count towards the paid balance.</p>
                <p>2. The system does not consider scanning the QR code as proof of payment; manual manager verification of the bank transaction is strictly required.</p>
              </div>

              <button
                type="submit"
                disabled={submitting || availableAmount <= 0}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition disabled:opacity-70"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Submitting Payment Proof...' : 'Submit Payment for Manager Verification'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Payment History & Receipt Downloads (SRS Section 3.5 & 6a/6b) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 text-base mb-4">Payment Submission History & Receipts</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-3.5">Txn / UTR ID</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Submitted Date</th>
                <th className="p-3.5">Manager Feedback</th>
                <th className="p-3.5 text-right">Official Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {payments && payments.length > 0 ? (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition">
                    <td className="p-3.5 font-mono font-bold text-blue-700">{p.upi_transaction_id}</td>
                    <td className="p-3.5 font-bold text-slate-900">₹{parseFloat(p.amount).toLocaleString('en-IN')}</td>
                    <td className="p-3.5">
                      <StatusBadge status={p.payment_status} />
                    </td>
                    <td className="p-3.5 text-slate-400">{new Date(p.submitted_at).toLocaleDateString()}</td>
                    <td className="p-3.5 text-slate-600 italic">
                      {p.verification_remarks || 'Pending review by manager'}
                    </td>
                    <td className="p-3.5 text-right">
                      {p.payment_status === 'Verified' ? (
                        <button
                          onClick={() => setReceiptPayment(p)}
                          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ml-auto"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>View Receipt</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400">Available after verification</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400">
                    No payments submitted yet for this project.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official PDF Receipt Modal */}
      {receiptPayment && (
        <ReceiptModal
          isOpen={!!receiptPayment}
          onClose={() => setReceiptPayment(null)}
          payment={receiptPayment}
          project={project}
        />
      )}
    </div>
  );
}
