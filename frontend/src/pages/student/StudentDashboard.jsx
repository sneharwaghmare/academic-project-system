import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import {
  FolderKanban, CheckCircle2, Clock, IndianRupee,
  PlusCircle, BookOpen, FileText, ArrowRight, Bell,
  Calendar, ShieldCheck, ChevronRight, Sparkles, TrendingUp
} from 'lucide-react';

function StudentMetricCard({ title, value, subtitle, icon: Icon, tone = 'blue', to }) {
  const tones = {
    blue: 'border-blue-300 bg-gradient-to-br from-sky-50 via-white to-blue-100 text-blue-700',
    indigo: 'border-indigo-300 bg-gradient-to-br from-indigo-50 via-white to-violet-100 text-indigo-700',
    amber: 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-orange-50 text-amber-700',
    emerald: 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-teal-100 text-emerald-700',
    violet: 'border-violet-300 bg-gradient-to-br from-violet-50 via-white to-indigo-100 text-violet-700',
    teal: 'border-teal-300 bg-gradient-to-br from-teal-50 via-white to-cyan-100 text-teal-700',
    rose: 'border-rose-300 bg-gradient-to-br from-rose-50 via-white to-pink-100 text-rose-700'
  };
  const accentBars = {
    blue: 'from-blue-500 to-cyan-500',
    indigo: 'from-indigo-500 to-violet-500',
    amber: 'from-amber-400 to-orange-500',
    emerald: 'from-emerald-500 to-teal-500',
    violet: 'from-violet-500 to-indigo-500',
    teal: 'from-teal-500 to-cyan-500',
    rose: 'from-rose-500 to-pink-500'
  };
  const iconColors = {
    blue: 'text-blue-700',
    indigo: 'text-indigo-700',
    amber: 'text-amber-700',
    emerald: 'text-emerald-700',
    violet: 'text-violet-700',
    teal: 'text-teal-700',
    rose: 'text-rose-700'
  };
  const content = (
    <>
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accentBars[tone]}`} />
      <div className="absolute -right-8 -top-10 h-20 w-20 rounded-full bg-white/60 blur-xl" />
      <div className="relative z-10 flex items-start gap-3 antialiased">
        <div className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center border border-white/90 bg-white/95 shadow-[0_6px_14px_-8px_rgba(30,64,175,0.55)] ring-1 ring-slate-900/5 ${iconColors[tone]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0 pr-2">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] text-slate-600 whitespace-nowrap">{title}</p>
          <p className="mt-1 text-2xl leading-[1.05] font-extrabold tracking-[-0.02em] text-slate-900 truncate" title={String(value)}>{value}</p>
          <p className="mt-2 text-[11px] sm:text-xs leading-[1.35] font-medium text-slate-500 line-clamp-2">{subtitle}</p>
        </div>
        {to && <ChevronRight className="absolute right-0 top-0 w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition" />}
      </div>
    </>
  );
  const className = `group relative min-h-[112px] overflow-hidden rounded-2xl border-2 p-3.5 shadow-[0_10px_22px_-16px_rgba(30,64,175,0.48)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_28px_-16px_rgba(30,64,175,0.58)] ${tones[tone]}`;
  return to ? <Link to={to} className={className}>{content}</Link> : <div className={className}>{content}</div>;
}

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentStats();
  }, []);

  const fetchStudentStats = async () => {
    try {
      const res = await api.get('/reports/student-dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const { cards, myProjects, recentActivity, recentDocs, announcements } = data || {
    cards: {}, myProjects: [], recentActivity: [], recentDocs: [], announcements: []
  };

  return (
    <div className="space-y-6">
      {/* Top Executive Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-blue-950 text-white p-7 rounded-3xl shadow-xl border border-slate-800/80 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3 h-3 text-blue-400" />
            <span>Student Academic Workspace </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Academic Project Monitoring & Review Workspace
          </h2>
          {/* <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Register project proposals, track manager milestone vetting, settle UPI fees with instant receipts, and access university-accredited thesis templates.
          </p> */}
        </div>
        <div className="flex items-center gap-2.5 relative z-10 shrink-0">
          <Link
            to="/student/register-project"
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 hover:shadow-lg transition flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Project</span>
          </Link>
          <Link
            to="/student/resources"
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-md border border-white/10 transition flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4 text-blue-300" />
            <span>Templates</span>
          </Link>
        </div>
      </div>

      {/* 7 Student Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        <StudentMetricCard title="My Projects" value={cards.total_registered_projects || 0} subtitle="Total registered" icon={FolderKanban} tone="indigo" to="/student/my-projects" />
        <StudentMetricCard title="Approved" value={cards.approved_projects || 0} subtitle="Review Board vetted" icon={CheckCircle2} tone="emerald" to="/student/my-projects" />
        <StudentMetricCard title="Pending" value={cards.pending_projects || 0} subtitle="Awaiting evaluation" icon={Clock} tone="amber" to="/student/my-projects" />
        <StudentMetricCard title="Avg Progress" value={`${cards.current_project_progress || 0}%`} subtitle="Milestones completed" icon={TrendingUp} tone="blue" to="/student/my-projects" />
        <StudentMetricCard title="Project Fees" value={`₹${(cards.total_project_fees || 0).toLocaleString('en-IN')}`} subtitle="Board configured" icon={IndianRupee} tone="violet" to="/student/payments" />
        <StudentMetricCard title="Verified Paid" value={`₹${(cards.verified_payments || 0).toLocaleString('en-IN')}`} subtitle="Bank verified" icon={CheckCircle2} tone="teal" to="/student/payments" />
        <StudentMetricCard title="Remaining Due" value={`₹${(cards.remaining_balance || 0).toLocaleString('en-IN')}`} subtitle="Balance payable" icon={IndianRupee} tone="rose" to="/student/payments" />
      </div>

      {/* Main Grid: My Projects & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: My Projects List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-blue-600" />
              <span>My Registered Projects</span>
            </h3>
            <Link to="/student/my-projects" className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition">
              <span>View All Projects</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {myProjects.length === 0 ? (
              <div className="glass-card rounded-3xl border border-slate-200/90 p-10 text-center text-xs text-slate-500 space-y-3 shadow-2xs">
                <FolderKanban className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="font-medium">You have not registered any academic projects yet.</p>
                <Link
                  to="/student/register-project"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 hover:shadow-lg transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Register First Project</span>
                </Link>
              </div>
            ) : (
              myProjects.map((proj) => (
                <div key={proj.id} className="glass-card glass-card-hover rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200/80">
                        {proj.project_code}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm truncate max-w-sm sm:max-w-md">{proj.project_name}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={proj.approval_status} />
                      <StatusBadge status={proj.payment_status} />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-3 leading-relaxed">
                    {proj.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <ProgressBar percentage={proj.progress_percentage} stage={proj.current_stage} />
                  </div>

                  {/* Manager Remarks Notice */}
                  {proj.manager_remarks && (
                    <div className="mt-3.5 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-800">Review Board Remarks: </span>
                        <span>{proj.manager_remarks}</span>
                      </div>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="text-slate-500 font-medium">
                      Balance Due: <span className="font-bold text-rose-600">₹{parseFloat(proj.remaining_amount).toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {proj.remaining_amount > 0 && (
                        <Link
                          to="/student/payments"
                          className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-emerald-500/20 transition flex items-center gap-1"
                        >
                          <IndianRupee className="w-3.5 h-3.5" />
                          <span>Pay via UPI</span>
                        </Link>
                      )}
                      <Link
                        to={`/student/projects/${proj.id}`}
                        className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-bold rounded-xl text-xs transition"
                      >
                        Project Details &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: Announcements & Quick Resources */}
        <div className="space-y-5">
          {/* Manager Announcements (SRS 3.9) */}
          <div className="glass-card rounded-3xl border border-slate-200/90 p-5 shadow-2xs">
            <h3 className="font-bold text-slate-900 text-sm mb-3.5 flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600" />
              <span>Review Board Announcements</span>
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {announcements && announcements.length > 0 ? (
                announcements.map((ann, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0">
                    <h5 className="font-bold text-slate-800 text-xs">{ann.title}</h5>
                    <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">{ann.message}</p>
                    <span className="text-[10px] text-slate-400 mt-1.5 font-medium block">
                      {new Date(ann.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-slate-400 text-xs">No active announcements posted.</div>
              )}
            </div>
          </div>

          {/* Academic Resource Downloads Shortcut (SRS 3.7) */}
          <div className="bg-gradient-to-br from-indigo-50/80 via-blue-50/50 to-white rounded-3xl border border-indigo-200/80 p-5 shadow-2xs text-xs">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mb-3.5 shadow-md shadow-blue-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 text-sm tracking-tight">Thesis & Paper Template Center</h4>
            <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">
              Download approved DOCX and PDF formats for Project Reports, Certificates, Declarations, and IEEE Manuscripts.
            </p>
            <Link
              to="/student/resources"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              <span>Explore Resource Center</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
