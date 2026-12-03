import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { downloadProjectDocument } from '../../services/downloadProjectDocument';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import {
  FolderKanban, Users, CheckCircle2, Download,
  IndianRupee, ArrowLeft, ShieldCheck, FileText, Calendar
} from 'lucide-react';

export default function StudentProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useNotification();

  useEffect(() => {
    fetchProjectDetail();
  }, [id]);

  const fetchProjectDetail = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      if (res.data.success) {
        setProject(res.data.project);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
    return <div className="p-8 text-center text-slate-500">Project not found.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Link
          to="/student/my-projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Projects</span>
        </Link>
        <div className="flex items-center gap-2">
          <StatusBadge status={project.approval_status} />
          <StatusBadge status={project.payment_status} />
        </div>
      </div>

      {/* Main Project Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="pb-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
              {project.project_code}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-semibold text-slate-600">{project.category}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
            {project.project_name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {project.college} • {project.department} • Academic Year: {project.academic_year}
          </p>
        </div>

        {/* Progress & Financial Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Official Progress</span>
            <ProgressBar
              percentage={project.progress_percentage}
              stage={project.current_stage}
              height="h-3.5"
            />
            <p className="text-[10px] text-slate-400">Manager-controlled official progress metric</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Fee Schedule</span>
            <p className="text-base font-bold text-slate-900">₹{parseFloat(project.total_fees).toLocaleString('en-IN')}</p>
            <p className="text-slate-500 text-[11px]">Advance Required: ₹{parseFloat(project.advance_required).toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-1">
            <span className="text-emerald-800 text-[10px] uppercase font-bold block">Paid & Remaining</span>
            <p className="text-base font-bold text-emerald-800">₹{parseFloat(project.verified_paid_amount).toLocaleString('en-IN')} Verified</p>
            <p className="text-rose-600 font-bold text-[11px]">Outstanding Due: ₹{parseFloat(project.remaining_amount).toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Description */}
        <div className="mt-5 pt-4 border-t border-slate-100 text-xs">
          <h4 className="font-bold text-slate-800 mb-1">Project Synopsis & Scope</h4>
          <p className="text-slate-600 leading-relaxed">{project.description}</p>
        </div>

        {/* Manager Remarks */}
        {project.manager_remarks && (
          <div className="mt-4 p-4 bg-blue-50/60 rounded-2xl border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block text-blue-950">Manager Remarks & Guidance:</span>
              <p className="mt-0.5 text-blue-800">{project.manager_remarks}</p>
            </div>
          </div>
        )}
      </div>

      {/* Milestones Timeline (SRS Section 3.4 Read-Only for Students) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Project Milestones & Timeline</h3>
            <p className="text-xs text-slate-500">Track current stage and completed developmental milestones</p>
          </div>
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Current Stage: {project.current_stage}
          </span>
        </div>

        <div className="relative pl-6 border-l-2 border-slate-200 space-y-6">
          {project.milestones && project.milestones.map((ms) => {
            const isDone = ms.status === 'Completed';
            const isInProg = ms.status === 'In Progress';
            return (
              <div key={ms.id} className="relative">
                {/* Circle Icon */}
                <div className={`absolute -left-[31px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDone ? 'bg-emerald-500 text-white shadow-sm' : isInProg ? 'bg-blue-600 text-white animate-pulse' : 'bg-slate-200 text-slate-500'
                }`}>
                  {isDone ? '✓' : ms.stage_number}
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">
                        Stage #{ms.stage_number}: {ms.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{ms.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500">Weight: {ms.weight}%</span>
                      <StatusBadge status={ms.status} />
                    </div>
                  </div>

                  {ms.manager_remarks && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/60 text-[11px] text-slate-600 italic">
                      Remarks: "{ms.manager_remarks}"
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Project Documents (SRS Section 3.6) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h3 className="font-bold text-slate-900 text-base mb-4">Official Project Documents</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {project.documents && project.documents.length > 0 ? (
            project.documents.map((doc) => (
              <div key={doc.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                    {doc.file_type}
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs">{doc.title}</h5>
                    <p className="text-[11px] text-slate-500">{doc.category} • v{doc.version}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDocumentDownload(doc)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-full p-6 text-center text-xs text-slate-400">
              No official documents released by manager yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
