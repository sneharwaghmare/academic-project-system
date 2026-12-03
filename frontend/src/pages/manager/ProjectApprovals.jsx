import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { 
  CheckCircle2, XCircle, Edit3, Eye, Search, Filter, 
  AlertCircle, ShieldCheck, UserCheck, Calendar, IndianRupee 
} from 'lucide-react';

export default function ProjectApprovals() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionType, setActionType] = useState('approve'); // approve, reject, request_changes
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [modificationNotes, setModificationNotes] = useState('');
  const [totalFees, setTotalFees] = useState('');
  const [advanceRequired, setAdvanceRequired] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Pending');
  const [searchQuery, setSearchQuery] = useState('');

  const { showToast } = useNotification();

  useEffect(() => {
    fetchProjects();
  }, [filterStatus]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects', {
        params: { status: filterStatus === 'all' ? undefined : filterStatus }
      });
      if (res.data.success) {
        setProjects(res.data.projects);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openReviewModal = async (project, defaultAction = 'approve') => {
    try {
      const res = await api.get(`/projects/${project.id}`);
      if (res.data.success) {
        setSelectedProject(res.data.project);
        setActionType(defaultAction);
        setRemarks(res.data.project.manager_remarks || '');
        setRejectionReason(res.data.project.rejection_reason || '');
        setModificationNotes(res.data.project.modification_notes || '');
        setTotalFees(res.data.project.total_fees || 15000);
        setAdvanceRequired(res.data.project.advance_required || 5000);
        setIsModalOpen(true);
      }
    } catch (err) {
      showToast('Error loading project details.', 'error');
    }
  };

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProject) return;

    if (actionType === 'reject' && !rejectionReason.trim()) {
      showToast('Rejection reason is mandatory when rejecting a project.', 'error');
      return;
    }

    if (actionType === 'request_changes' && !modificationNotes.trim()) {
      showToast('Modification instructions are required for changes request.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/approvals/${selectedProject.id}/review`, {
        action: actionType,
        remarks: remarks.trim(),
        rejection_reason: rejectionReason.trim(),
        modification_notes: modificationNotes.trim(),
        total_fees: actionType === 'approve' ? totalFees : undefined,
        advance_required: actionType === 'approve' ? advanceRequired : undefined
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsModalOpen(false);
        fetchProjects();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error executing approval action.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = projects.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return p.project_code.toLowerCase().includes(q) ||
           p.project_name.toLowerCase().includes(q) ||
           p.college.toLowerCase().includes(q) ||
           (p.submitter_name && p.submitter_name.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Project Approval Management</h2>
          {/* <p className="text-xs text-slate-500">
            SRS v1.0 Section 3.3 - Manager dashboard project approval table and evaluation workflow
          </p> */}
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, title, college or student..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="Pending">Pending Review</option>
            <option value="Under Review">Under Review</option>
            <option value="Changes Requested">Changes Requested</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="all">All Projects</option>
          </select>
        </div>
      </div>

      {/* Project Approval Table (SRS Page 4 Table Format) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-4">Project ID</th>
                <th className="p-4">Project Name</th>
                <th className="p-4">College</th>
                <th className="p-4">Student Leader</th>
                <th className="p-4">Category / Domain</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400">Loading project records...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400">No project submissions match the current filter.</td>
                </tr>
              ) : (
                filtered.map((proj) => (
                  <tr key={proj.id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4 font-mono font-bold text-blue-700">{proj.project_code}</td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800 line-clamp-1">{proj.project_name}</div>
                      <div className="text-[10px] text-slate-400">Expected: {proj.expected_completion_date}</div>
                    </td>
                    <td className="p-4 text-slate-600 line-clamp-1">{proj.college}</td>
                    <td className="p-4">
                      <div className="font-medium text-slate-800">{proj.submitter_name || proj.team_leader_name}</div>
                      <div className="text-[10px] text-slate-400">{proj.submitter_email}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-medium">
                        {proj.category}
                      </span>
                    </td>
                    <td className="p-4">
                      <StatusBadge status={proj.approval_status} />
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      {proj.approval_status === 'Pending' || proj.approval_status === 'Under Review' ? (
                        <button
                          onClick={() => openReviewModal(proj, 'approve')}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                        >
                          Review & Decide
                        </button>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openReviewModal(proj, 'approve')}
                            className="px-2.5 py-1.5 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-medium transition"
                          >
                            Edit Decision
                          </button>
                          <Link
                            to={`/manager/projects/${proj.id}`}
                            className="p-1.5 text-slate-400 hover:text-blue-600 transition"
                            title="Full Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review & Approval Modal */}
      {selectedProject && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Evaluate Project: ${selectedProject.project_code} - ${selectedProject.project_name}`}
          maxWidth="max-w-3xl"
        >
          <form onSubmit={handleActionSubmit} className="space-y-5 text-xs">
            {/* Project Overview Card */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Category</span>
                  <span className="font-semibold text-slate-800">{selectedProject.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Technology Domain</span>
                  <span className="font-semibold text-slate-800">{selectedProject.technology}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">College</span>
                  <span className="font-semibold text-slate-800 truncate block">{selectedProject.college}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Team Size</span>
                  <span className="font-semibold text-slate-800">{selectedProject.member_count} Members</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200/60">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Synopsis / Description</span>
                <p className="text-slate-700 mt-0.5 leading-relaxed">{selectedProject.description}</p>
              </div>
            </div>

            {/* Team Members List (SRS 3.2 & 3.3) */}
            <div>
              <h4 className="font-semibold text-slate-800 mb-2 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-blue-600" />
                <span>Verified Team Members</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedProject.members && selectedProject.members.map((m) => (
                  <div key={m.id} className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800">{m.full_name}</span>
                        {m.is_team_leader === 1 && (
                          <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[9px] font-bold rounded">
                            Leader
                          </span>
                        )}
                      </div>
                      <div className="text-slate-500 text-[11px]">{m.email} • {m.phone}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Decision Action Tabs */}
            <div>
              <label className="block font-semibold text-slate-700 mb-2">Manager Approval Decision</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setActionType('approve')}
                  className={`p-3 rounded-xl border text-center font-bold flex flex-col items-center gap-1.5 transition ${
                    actionType === 'approve'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm ring-1 ring-emerald-500'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Approve Project</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActionType('request_changes')}
                  className={`p-3 rounded-xl border text-center font-bold flex flex-col items-center gap-1.5 transition ${
                    actionType === 'request_changes'
                      ? 'bg-orange-50 border-orange-500 text-orange-800 shadow-sm ring-1 ring-orange-500'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Edit3 className="w-5 h-5 text-orange-600" />
                  <span>Request Modifications</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActionType('reject')}
                  className={`p-3 rounded-xl border text-center font-bold flex flex-col items-center gap-1.5 transition ${
                    actionType === 'reject'
                      ? 'bg-rose-50 border-rose-500 text-rose-800 shadow-sm ring-1 ring-rose-500'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <XCircle className="w-5 h-5 text-rose-600" />
                  <span>Reject Submission</span>
                </button>
              </div>
            </div>

            {/* If Approving: Define Project Fees (SRS Section 2.1 & 3.5) */}
            {actionType === 'approve' && (
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
                <h5 className="font-semibold text-emerald-900 flex items-center gap-1.5">
                  <IndianRupee className="w-4 h-4 text-emerald-600" />
                  <span>Project Fees & Advance Payment Configuration</span>
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Total Project Fee (₹)
                    </label>
                    <input
                      type="number"
                      required
                      value={totalFees}
                      onChange={(e) => setTotalFees(e.target.value)}
                      placeholder="e.g. 15000"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Required Advance Amount (₹)
                    </label>
                    <input
                      type="number"
                      required
                      value={advanceRequired}
                      onChange={(e) => setAdvanceRequired(e.target.value)}
                      placeholder="e.g. 5000"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* If Requesting Changes: Mandatory Modification Notes */}
            {actionType === 'request_changes' && (
              <div>
                <label className="block font-semibold text-orange-800 mb-1">
                  Modification Notes for Student <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="3"
                  required
                  value={modificationNotes}
                  onChange={(e) => setModificationNotes(e.target.value)}
                  placeholder="Detail the exact modifications needed (e.g. Expand on system architecture diagrams, refine scope, update team contact info)..."
                  className="w-full p-3 bg-white border border-orange-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            )}

            {/* If Rejecting: Mandatory Rejection Reason */}
            {actionType === 'reject' && (
              <div>
                <label className="block font-semibold text-rose-800 mb-1">
                  Rejection Reason (Recorded in Audit Trail) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="3"
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Provide explicit reasons for rejection (e.g. Project scope duplicate with existing archive, non-viable hardware requirements)..."
                  className="w-full p-3 bg-white border border-rose-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            )}

            {/* Manager Remarks */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Official Manager Remarks
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Optional remarks visible to students and recorded in audit log"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            {/* Submission Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl font-medium transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`px-5 py-2 text-white rounded-xl font-bold shadow-md transition disabled:opacity-70 ${
                  actionType === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                    : actionType === 'request_changes'
                    ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-500/20'
                    : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20'
                }`}
              >
                {submitting ? 'Recording Decision...' : `Confirm ${actionType.replace('_', ' ').toUpperCase()}`}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
