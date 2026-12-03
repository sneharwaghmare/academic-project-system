import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { FolderKanban, PlusCircle, Eye, IndianRupee, Clock, CheckCircle2 } from 'lucide-react';

export default function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyProjects();
  }, []);

  const fetchMyProjects = async () => {
    try {
      const res = await api.get('/projects');
      if (res.data.success) {
        setProjects(res.data.projects);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">My Registered Projects</h2>
          {/* <p className="text-xs text-slate-500">
            SRS v1.0 Section 2.2 - View project approval status, manager remarks, and milestone development
          </p> */}
        </div>
        <Link
          to="/student/register-project"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Project</span>
        </Link>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading your project records...</div>
        ) : projects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400 space-y-3">
            <p>You have not registered any projects yet.</p>
            <Link
              to="/student/register-project"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register a Project Now</span>
            </Link>
          </div>
        ) : (
          projects.map((proj) => (
            <div key={proj.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                    {proj.project_code}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base">{proj.project_name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={proj.approval_status} />
                  <StatusBadge status={proj.payment_status} />
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                {proj.description}
              </p>

              {/* Progress Bar (SRS 3.4 Read-Only) */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <ProgressBar percentage={proj.progress_percentage} stage={proj.current_stage} />
              </div>

              {/* Remarks Notice */}
              {proj.manager_remarks && (
                <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
                  <span className="font-bold text-slate-900">Manager Remarks: </span>
                  <span>{proj.manager_remarks}</span>
                </div>
              )}

              {proj.rejection_reason && (
                <div className="mt-3 p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800">
                  <span className="font-bold">Declined Reason: </span>
                  <span>{proj.rejection_reason}</span>
                </div>
              )}

              {proj.modification_notes && (
                <div className="mt-3 p-3 bg-orange-50 rounded-xl border border-orange-200 text-xs text-orange-800">
                  <span className="font-bold">Modifications Requested: </span>
                  <span>{proj.modification_notes}</span>
                </div>
              )}

              {/* Footer Details & Navigation */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-4 text-slate-500">
                  <span>Fee: <strong className="text-slate-800">₹{parseFloat(proj.total_fees).toLocaleString('en-IN')}</strong></span>
                  <span>Paid: <strong className="text-emerald-700">₹{parseFloat(proj.verified_paid_amount).toLocaleString('en-IN')}</strong></span>
                  <span>Balance: <strong className="text-rose-600">₹{parseFloat(proj.remaining_amount).toLocaleString('en-IN')}</strong></span>
                </div>

                <div className="flex items-center gap-2">
                  {proj.remaining_amount > 0 && (
                    <Link
                      to="/student/payments"
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                    >
                      <IndianRupee className="w-3.5 h-3.5" />
                      <span>Make UPI Payment</span>
                    </Link>
                  )}
                  <Link
                    to={`/student/projects/${proj.id}`}
                    className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Project</span>
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
