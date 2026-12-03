import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { downloadProjectDocument } from '../../services/downloadProjectDocument';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import Modal from '../../components/Modal';
import ReceiptModal from '../../components/ReceiptModal';
import {
  FolderKanban, Users, CheckCircle2, XCircle, Clock,
  Upload, FileText, Download, IndianRupee, ShieldCheck,
  Calendar, Edit3, Trash2, ArrowLeft, History, AlertTriangle
} from 'lucide-react';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('progress'); // progress, payments, documents, team, logs

  // Milestone edit state
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [milestoneStatus, setMilestoneStatus] = useState('Pending');
  const [milestoneWeight, setMilestoneWeight] = useState(10);
  const [milestoneRemarks, setMilestoneRemarks] = useState('');
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);

  // Manual Progress Override state (SRS 3.4)
  const [overridePercentage, setOverridePercentage] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);

  // Fees config state (SRS 3.5)
  const [totalFees, setTotalFees] = useState('');
  const [advanceRequired, setAdvanceRequired] = useState('');
  const [feeRemarks, setFeeRemarks] = useState('');
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);

  // Payment verification modal state
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [verificationRemarks, setVerificationRemarks] = useState('');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentAction, setPaymentAction] = useState('verify'); // verify or reject
  const [receiptPayment, setReceiptPayment] = useState(null);

  // Document upload state (SRS 3.6)
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('SRS Document');
  const [docDescription, setDocDescription] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);

  const { showToast } = useNotification();

  useEffect(() => {
    fetchProjectDetail();
  }, [id]);

  const fetchProjectDetail = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      if (res.data.success) {
        setProject(res.data.project);
        setTotalFees(res.data.project.total_fees);
        setAdvanceRequired(res.data.project.advance_required);
      }
    } catch (err) {
      console.error(err);
      showToast('Error loading project details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const refreshProjectDocuments = async () => {
    try {
      const res = await api.get(`/documents/project/${id}`);
      if (res.data.success) {
        setProject((currentProject) => currentProject
          ? { ...currentProject, documents: res.data.documents }
          : currentProject);
      }
    } catch (err) {
      console.error('Error refreshing project documents:', err);
      showToast(err.response?.data?.message || 'Error refreshing project documents.', 'error');
    }
  };

  // 1. Update Milestone Status & Recalculate Progress (SRS 3.4)
  const handleMilestoneUpdate = async (e) => {
    e.preventDefault();
    if (!selectedMilestone) return;

    try {
      const res = await api.put(`/milestones/${selectedMilestone.id}`, {
        status: milestoneStatus,
        weight: parseFloat(milestoneWeight),
        manager_remarks: milestoneRemarks.trim()
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsMilestoneModalOpen(false);
        fetchProjectDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating milestone.', 'error');
    }
  };

  // 2. Manual Progress Override (SRS 3.4)
  const handleProgressOverride = async (e) => {
    e.preventDefault();
    if (!overrideReason.trim()) {
      showToast('Justification reason is required for manual progress override.', 'error');
      return;
    }

    try {
      const res = await api.post(`/milestones/project/${id}/override`, {
        progress_percentage: overridePercentage,
        reason: overrideReason.trim()
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsOverrideModalOpen(false);
        setOverridePercentage('');
        setOverrideReason('');
        fetchProjectDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating manual progress.', 'error');
    }
  };

  // 3. Update Fees (SRS 3.5)
  const handleFeeUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/approvals/${id}/fees`, {
        total_fees: parseFloat(totalFees),
        advance_required: parseFloat(advanceRequired),
        remarks: feeRemarks.trim()
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsFeeModalOpen(false);
        fetchProjectDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving project fees.', 'error');
    }
  };

  // 4. Verify / Reject Payment (SRS 3.5)
  const handlePaymentDecision = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;

    if (paymentAction === 'reject' && !verificationRemarks.trim()) {
      showToast('Rejection reason is mandatory when declining payment.', 'error');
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
        setIsPaymentModalOpen(false);
        fetchProjectDetail();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error executing payment decision.', 'error');
    }
  };

  // 5. Upload Project Document (SRS 3.6)
  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    if (!docFile) {
      showToast('Please select a file to upload.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('project_id', id);
    formData.append('title', docTitle.trim());
    formData.append('category', docCategory);
    formData.append('description', docDescription.trim());
    formData.append('file', docFile);

    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsDocModalOpen(false);
        setDocTitle('');
        setDocDescription('');
        setDocFile(null);
        await refreshProjectDocuments();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error uploading document.', 'error');
    }
  };

  // 6. Delete Document (SRS 3.6)
  const handleDocDelete = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      const res = await api.delete(`/documents/${docId}`);
      if (res.data.success) {
        showToast('Document deleted.');
        await refreshProjectDocuments();
      }
    } catch (err) {
      showToast('Error deleting document.', 'error');
    }
  };

  const handleDocumentDownload = async (doc) => {
    try {
      await downloadProjectDocument(doc.id, `${doc.title}.${doc.file_type.toLowerCase()}`);
    } catch (err) {
      console.error('Project document download error:', err);
      showToast(err.message || 'Error downloading project document.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!project) {
    return <div className="p-8 text-center text-slate-500">Project record not found.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Top Header with Back Button */}
      <div className="flex items-center justify-between">
        <Link
          to="/manager/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Projects</span>
        </Link>
        <div className="flex items-center gap-2">
          <StatusBadge status={project.approval_status} />
          <StatusBadge status={project.payment_status} />
        </div>
      </div>

      {/* Main Project Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                {project.project_code}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-semibold text-slate-600">{project.category}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              {project.project_name}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {project.college} • Department of {project.department} • Academic Year: {project.academic_year}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFeeModalOpen(true)}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
            >
              <IndianRupee className="w-3.5 h-3.5" /> Configure Fees
            </button>
            <button
              onClick={() => {
                setOverridePercentage(project.progress_percentage);
                setIsOverrideModalOpen(true);
              }}
              className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" /> Override Progress
            </button>
          </div>
        </div>

        {/* Progress & Financial Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-5 text-xs">
          <div className="md:col-span-2">
            <ProgressBar
              percentage={project.progress_percentage}
              stage={project.current_stage}
              height="h-3.5"
            />
            {project.manual_progress_override === 1 && (
              <p className="text-[10px] text-amber-600 font-medium mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Manually adjusted progress percentage
              </p>
            )}
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
            <span className="text-slate-400 text-[10px] uppercase font-semibold">Total Fee & Advance</span>
            <div className="mt-1">
              <span className="text-base font-bold text-slate-900">₹{parseFloat(project.total_fees).toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-slate-500 block">Advance Req: ₹{parseFloat(project.advance_required).toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 flex flex-col justify-between">
            <span className="text-emerald-700 text-[10px] uppercase font-semibold">Verified Paid / Due</span>
            <div className="mt-1">
              <span className="text-base font-bold text-emerald-800">₹{parseFloat(project.verified_paid_amount).toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-rose-600 font-semibold block">Remaining: ₹{parseFloat(project.remaining_amount).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 space-x-1 sm:space-x-4 text-xs font-semibold">
        {[
          { id: 'progress', label: 'Milestones & Progress', icon: CheckCircle2 },
          { id: 'payments', label: `Payments (${project.payments ? project.payments.length : 0})`, icon: IndianRupee },
          { id: 'documents', label: `Documents (${project.documents ? project.documents.length : 0})`, icon: FileText },
          { id: 'team', label: `Team (${project.members ? project.members.length : 0})`, icon: Users },
          { id: 'logs', label: 'Audit History', icon: History }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-3 sm:px-4 border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Milestones & Progress Management (SRS Section 3.4) */}
      {activeTab === 'progress' && (
        <div className="space-y-4">
          <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-100 text-xs text-blue-900 flex items-start justify-between">
            <div>
              <h4 className="font-bold"> Manager-Only Progress Control</h4>
              {/* <p className="mt-0.5 text-blue-700">
                Progress (%) is automatically computed as: <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">(Sum of Completed Milestone Weights ÷ Total Weights) × 100</code>.
                Updating a milestone automatically updates the project's official progress percentage.
              </p> */}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Stage #</th>
                  <th className="p-4">Milestone Title</th>
                  <th className="p-4">Weight (%)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Manager Remarks</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {project.milestones && project.milestones.map((ms) => (
                  <tr key={ms.id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4 font-bold text-slate-400">#{ms.stage_number}</td>
                    <td className="p-4">
                      <span className="font-semibold text-slate-800">{ms.title}</span>
                      {ms.description && <p className="text-[11px] text-slate-400 mt-0.5">{ms.description}</p>}
                    </td>
                    <td className="p-4 font-bold text-slate-800">{ms.weight}%</td>
                    <td className="p-4">
                      <StatusBadge status={ms.status} />
                    </td>
                    <td className="p-4 text-slate-500 italic max-w-xs truncate">
                      {ms.manager_remarks || '—'}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedMilestone(ms);
                          setMilestoneStatus(ms.status);
                          setMilestoneWeight(ms.weight);
                          setMilestoneRemarks(ms.manager_remarks || '');
                          setIsMilestoneModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 rounded-lg text-xs font-semibold transition"
                      >
                        Update Stage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Payments & Verification (SRS Section 3.5) */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Payment Verification Queue & History</h3>
            <span className="text-xs text-slate-500">
              Only verified payments reduce the outstanding balance (SRS Rule #2 & #3)
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Txn / UTR ID</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Screenshot Proof</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submitted At</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {project.payments && project.payments.length > 0 ? (
                  project.payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition">
                      <td className="p-4 font-mono font-bold text-blue-700">{p.upi_transaction_id}</td>
                      <td className="p-4 font-bold text-slate-900">₹{parseFloat(p.amount).toLocaleString('en-IN')}</td>
                      <td className="p-4">{p.payment_method}</td>
                      <td className="p-4">
                        {p.payment_screenshot ? (
                          <a
                            href={p.payment_screenshot}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline inline-flex items-center gap-1 font-medium"
                          >
                            <span>View Image</span>
                          </a>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="p-4">
                        <StatusBadge status={p.payment_status} />
                      </td>
                      <td className="p-4 text-slate-400">
                        {new Date(p.submitted_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        {p.payment_status === 'Pending Verification' ? (
                          <button
                            onClick={() => {
                              setSelectedPayment(p);
                              setPaymentAction('verify');
                              setVerificationRemarks('');
                              setIsPaymentModalOpen(true);
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                          >
                            Verify / Reject
                          </button>
                        ) : p.payment_status === 'Verified' ? (
                          <button
                            onClick={() => setReceiptPayment(p)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
                          >
                            Receipt
                          </button>
                        ) : (
                          <span className="text-rose-500 font-medium">Declined</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-400">
                      No payments submitted for this project yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Project Documents (SRS Section 3.6) */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Project-Specific Documents</h3>
              <p className="text-xs text-slate-500">Upload synopsis, design diagrams, test reports, and bound manuscripts</p>
            </div>
            <button
              onClick={() => setIsDocModalOpen(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Document</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.documents && project.documents.length > 0 ? (
              project.documents.map((doc) => (
                <div key={doc.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                      {doc.file_type}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">{doc.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{doc.category} • v{doc.version}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDocumentDownload(doc)}
                      className="p-2 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-xl text-slate-600 transition"
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDocDelete(doc.id)}
                      className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full p-8 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
                No documents uploaded for this project yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Team Members (SRS Section 3.2) */}
      {activeTab === 'team' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
          <h3 className="font-bold text-slate-800 text-sm mb-4">Project Team Members & Contact Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {project.members && project.members.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">{m.full_name}</span>
                  {m.is_team_leader === 1 && (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full">
                      Leader
                    </span>
                  )}
                </div>
                <p className="text-slate-600 font-mono text-[11px]">{m.email}</p>
                <p className="text-slate-600">{m.phone}</p>
                <p className="text-slate-400 text-[11px]">{m.college} • {m.department}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Audit History (SRS Section 5.1 & 5.3) */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50/80 border-b border-slate-200 font-bold text-xs text-slate-800">
            Immutable Audit Trail for {project.project_code}
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {project.activityLogs && project.activityLogs.length > 0 ? (
              project.activityLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{log.action}</span>
                      <span className="text-[10px] text-slate-400 uppercase">Actor: {log.actor_role}</span>
                    </div>
                    <p className="text-slate-600 mt-0.5">{log.description}</p>
                    {log.previous_value && log.new_value && (
                      <div className="text-[11px] text-slate-400 mt-1">
                        Changed from <span className="font-semibold">{log.previous_value}</span> to <span className="font-semibold text-blue-600">{log.new_value}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400">No audit logs recorded for this project.</div>
            )}
          </div>
        </div>
      )}

      {/* Milestone Edit Modal (SRS 3.4) */}
      {selectedMilestone && (
        <Modal
          isOpen={isMilestoneModalOpen}
          onClose={() => setIsMilestoneModalOpen(false)}
          title={`Update Milestone: Stage #${selectedMilestone.stage_number} - ${selectedMilestone.title}`}
        >
          <form onSubmit={handleMilestoneUpdate} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Stage Status</label>
              <select
                value={milestoneStatus}
                onChange={(e) => setMilestoneStatus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Stage Weight (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                required
                value={milestoneWeight}
                onChange={(e) => setMilestoneWeight(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Manager Remarks / Feedback</label>
              <textarea
                rows="3"
                value={milestoneRemarks}
                onChange={(e) => setMilestoneRemarks(e.target.value)}
                placeholder="Feedback or milestone remarks visible to student..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsMilestoneModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition"
              >
                Save & Recalculate Progress
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Manual Progress Override Modal (SRS 3.4) */}
      <Modal
        isOpen={isOverrideModalOpen}
        onClose={() => setIsOverrideModalOpen(false)}
        title="Manual Progress Percentage Override"
      >
        <form onSubmit={handleProgressOverride} className="space-y-4 text-xs">
          {/* <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800">
            Per SRS 3.4: "The manager may also enter a manual progress percentage when necessary, with a reason recorded in the activity history."
            Milestones follow their weight and stage order: completed stages are marked Completed, the stage where progress stops is In Progress, and later stages remain Pending. At 100%, all milestones and the project are marked Completed.
          </div> */}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Official Progress Percentage (0 - 100) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              max="100"
              required
              value={overridePercentage}
              onChange={(e) => setOverridePercentage(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold text-base"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Override Justification Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows="3"
              required
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="State clear reasons for manual adjustment (e.g. Prototype demo verified ahead of schedule)..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsOverrideModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold transition"
            >
              Apply Manual Override
            </button>
          </div>
        </form>
      </Modal>

      {/* Fee Settings Modal (SRS 3.5) */}
      <Modal
        isOpen={isFeeModalOpen}
        onClose={() => setIsFeeModalOpen(false)}
        title="Project Fee & Advance Settings"
      >
        <form onSubmit={handleFeeUpdate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Total Project Fees (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              value={totalFees}
              onChange={(e) => setTotalFees(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold text-base"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Required Advance Amount (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              value={advanceRequired}
              onChange={(e) => setAdvanceRequired(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold text-base"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Remarks</label>
            <input
              type="text"
              value={feeRemarks}
              onChange={(e) => setFeeRemarks(e.target.value)}
              placeholder="Fee payment schedule remarks..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsFeeModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition"
            >
              Update Project Fees
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment Verification Modal (SRS 3.5) */}
      {selectedPayment && (
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          title={`Verify Payment: ₹${parseFloat(selectedPayment.amount).toLocaleString('en-IN')} (UTR: ${selectedPayment.upi_transaction_id})`}
        >
          <form onSubmit={handlePaymentDecision} className="space-y-4 text-xs">
            {selectedPayment.payment_screenshot && (
              <div className="text-center p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">Submitted Screenshot Proof</span>
                <img
                  src={selectedPayment.payment_screenshot}
                  alt="Proof"
                  className="max-h-60 mx-auto rounded-lg shadow-sm border border-slate-200"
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
                Reject Payment Submission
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
                placeholder={paymentAction === 'verify' ? 'e.g. Transaction verified in bank statement' : 'State reason for decline (e.g. UTR mismatch, bank statement not credited)...'}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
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

      {/* Document Upload Modal (SRS 3.6) */}
      <Modal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
        title="Upload Project Document"
      >
        <form onSubmit={handleDocumentUpload} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Document Title <span className="text-rose-500">*</span></label>
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. Architecture & System Design Document"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Category <span className="text-rose-500">*</span></label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium"
            >
              <option value="Synopsis">Synopsis / Proposal</option>
              <option value="SRS Document">SRS Document</option>
              <option value="Design Diagrams">Design Diagrams & Wireframes</option>
              <option value="Source Code">Source Code Archive</option>
              <option value="Test Report">Test & Verification Report</option>
              <option value="Final Report">Final Bound Project Report</option>
              <option value="Presentation">Review PPT / Presentation</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description / Instructions</label>
            <textarea
              rows="2"
              value={docDescription}
              onChange={(e) => setDocDescription(e.target.value)}
              placeholder="Optional notes or instructions for project students..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Attachment (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, ZIP, PNG, JPG, JPEG, WEBP) <span className="text-rose-500">*</span>
            </label>
            <input
              type="file"
              required
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              onChange={(e) => setDocFile(e.target.files[0])}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsDocModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition"
            >
              Upload Document
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment Receipt Modal */}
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
