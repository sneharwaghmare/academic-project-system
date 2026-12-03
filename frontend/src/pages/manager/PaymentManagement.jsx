import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import {
  CreditCard, QrCode, CheckCircle2, XCircle, Search,
  IndianRupee, ShieldCheck, Settings, ExternalLink, Filter
} from 'lucide-react';

export default function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [upiSettings, setUpiSettings] = useState({
    upi_id: '',
    account_display_name: '',
    payment_instructions: ''
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('Pending Verification');
  const [searchQuery, setSearchQuery] = useState('');

  // Verification modal state
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [verificationRemarks, setVerificationRemarks] = useState('');
  const [paymentAction, setPaymentAction] = useState('verify');
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [savingUpi, setSavingUpi] = useState(false);

  const { user } = useAuth();
  const { showToast } = useNotification();

  useEffect(() => {
    fetchPayments();
    fetchUpiSettings();
  }, [statusFilter]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments/all', {
        params: { status: statusFilter === 'all' ? undefined : statusFilter }
      });
      if (res.data.success) {
        setPayments(res.data.payments);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUpiSettings = async () => {
    try {
      const res = await api.get('/payments/upi-settings');
      if (res.data.success) {
        setUpiSettings(res.data.upi_settings);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpiSubmit = async (e) => {
    e.preventDefault();
    setSavingUpi(true);
    try {
      const res = await api.put('/payments/upi-settings', upiSettings);
      if (res.data.success) {
        showToast(res.data.message);
        setIsUpiModalOpen(false);
      }
    } catch (err) {
      showToast('Error saving UPI settings.', 'error');
    } finally {
      setSavingUpi(false);
    }
  };

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;

    if (paymentAction === 'reject' && !verificationRemarks.trim()) {
      showToast('Rejection reason is mandatory when declining a payment.', 'error');
      return;
    }

    try {
      const res = await api.post(`/payments/${selectedPayment.id}/verify`, {
        action: paymentAction,
        verification_remarks: verificationRemarks.trim(),
        rejection_reason: verificationRemarks.trim()
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsDecisionModalOpen(false);
        fetchPayments();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error processing payment.', 'error');
    }
  };

  const filtered = payments.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return p.project_code.toLowerCase().includes(q) ||
           p.project_name.toLowerCase().includes(q) ||
           p.upi_transaction_id.toLowerCase().includes(q) ||
           p.student_name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Payment & UPI Management Desk</h2>
          <p className="text-xs text-slate-500">
            {/* SRS v1.0 Section 3.5 - Official UPI configuration, payment verification queue and audit records */}
          </p>
        </div>
        <button
          onClick={() => setIsUpiModalOpen(true)}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-2"
        >
          <Settings className="w-4 h-4" />
          <span>Configure Official UPI Account</span>
        </button>
      </div>

      {/* Active UPI Settings Summary Card */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold">
            <QrCode className="w-5 h-5 text-blue-300" />
          </div>
          <div>
            <span className="text-[10px] text-blue-300 uppercase tracking-wider font-semibold block">Logged-in Project Manager</span>
            <span className="font-bold text-base">{user?.full_name || user?.name || 'Manager'}</span>
            <span className="text-xs text-slate-300 block">{user?.email || 'Email not available'}</span>
          </div>
        </div>

        <div className="text-xs text-slate-300 max-w-md">
          {/* <span className="text-[10px] uppercase font-bold text-slate-400 block">Instructions shown to students</span> */}
          {/* <p className="line-clamp-2 mt-0.5">{upiSettings.payment_instructions}</p> */}
        </div>
      </div>

      {/* Controls & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by UTR, project code, or student..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="Pending Verification">Pending Verification</option>
            <option value="Verified">Verified Transactions</option>
            <option value="Rejected">Rejected</option>
            <option value="all">All Payment Submissions</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-4">Project ID</th>
                <th className="p-4">Student</th>
                <th className="p-4">Amount</th>
                <th className="p-4">UPI UTR / Reference ID</th>
                <th className="p-4">Screenshot Proof</th>
                <th className="p-4">Status</th>
                <th className="p-4">Submitted At</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">Loading payment records...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">No payment records found.</td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4 font-mono font-bold text-blue-700">{p.project_code}</td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{p.student_name}</div>
                      <div className="text-[10px] text-slate-400">{p.college}</div>
                    </td>
                    <td className="p-4 font-bold text-slate-900">₹{parseFloat(p.amount).toLocaleString('en-IN')}</td>
                    <td className="p-4 font-mono font-medium text-slate-700">{p.upi_transaction_id}</td>
                    <td className="p-4">
                      {p.payment_screenshot ? (
                        <a
                          href={p.payment_screenshot}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1"
                        >
                          <span>View Proof</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">No screenshot</span>
                      )}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={p.payment_status} />
                    </td>
                    <td className="p-4 text-slate-400">{new Date(p.submitted_at).toLocaleDateString()}</td>
                    <td className="p-4 text-right whitespace-nowrap">
                      {p.payment_status === 'Pending Verification' ? (
                        <button
                          onClick={() => {
                            setSelectedPayment(p);
                            setPaymentAction('verify');
                            setVerificationRemarks('');
                            setIsDecisionModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                        >
                          Verify Transaction
                        </button>
                      ) : (
                        <span className="text-slate-400 text-xs italic">{p.verification_remarks || 'Completed'}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Modal */}
      {selectedPayment && (
        <Modal
          isOpen={isDecisionModalOpen}
          onClose={() => setIsDecisionModalOpen(false)}
          title={`Verify Payment: ₹${parseFloat(selectedPayment.amount).toLocaleString('en-IN')} for ${selectedPayment.project_code}`}
        >
          <form onSubmit={handleDecisionSubmit} className="space-y-4 text-xs">
            {selectedPayment.payment_screenshot && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">Screenshot Submitted by Student</span>
                <img
                  src={selectedPayment.payment_screenshot}
                  alt="Proof"
                  className="max-h-64 mx-auto rounded-lg shadow-sm border border-slate-200"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentAction('verify')}
                className={`p-3 rounded-xl border font-bold text-center transition ${
                  paymentAction === 'verify'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Approve & Mark Verified
              </button>

              <button
                type="button"
                onClick={() => setPaymentAction('reject')}
                className={`p-3 rounded-xl border font-bold text-center transition ${
                  paymentAction === 'reject'
                    ? 'bg-rose-50 border-rose-500 text-rose-800 ring-1 ring-rose-500'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Reject Submission
              </button>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {paymentAction === 'verify' ? 'Verification Remarks' : 'Mandatory Rejection Reason'}
              </label>
              <textarea
                rows="3"
                required={paymentAction === 'reject'}
                value={verificationRemarks}
                onChange={(e) => setVerificationRemarks(e.target.value)}
                placeholder={paymentAction === 'verify' ? 'Transaction verified in official bank statement.' : 'Provide reason for decline...'}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDecisionModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-5 py-2 text-white rounded-xl font-bold transition ${
                  paymentAction === 'verify' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                Confirm {paymentAction.toUpperCase()}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Configure UPI Settings Modal (SRS 3.5) */}
      <Modal
        isOpen={isUpiModalOpen}
        onClose={() => setIsUpiModalOpen(false)}
        title="Official UPI Account Configuration"
      >
        <form onSubmit={handleUpiSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Official UPI ID <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={upiSettings.upi_id}
              onChange={(e) => setUpiSettings({ ...upiSettings, upi_id: e.target.value })}
              placeholder="e.g. academicprojects@upi"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Account Display Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={upiSettings.account_display_name}
              onChange={(e) => setUpiSettings({ ...upiSettings, account_display_name: e.target.value })}
              placeholder="e.g. Academic Project Monitoring Cell"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Payment Instructions for Students</label>
            <textarea
              rows="3"
              value={upiSettings.payment_instructions}
              onChange={(e) => setUpiSettings({ ...upiSettings, payment_instructions: e.target.value })}
              placeholder="Enter payment instructions shown above the QR code on student screens..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsUpiModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingUpi}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition disabled:opacity-70"
            >
              {savingUpi ? 'Saving...' : 'Save UPI Settings'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
