import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Users, FolderKanban, Clock, CheckCircle2, AlertCircle,
  IndianRupee, CreditCard, ArrowUpRight, TrendingUp, BarChart2,
  ShieldCheck, Activity, Sparkles, RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area
} from 'recharts';
import StatusBadge from '../../components/StatusBadge';

const STATUS_COLORS = {
  'Approved': '#10b981',
  'Pending': '#f59e0b',
  'Under Review': '#0ea5e9',
  'Changes Requested': '#f97316',
  'In Progress': '#6366f1',
  'Completed': '#14b8a6',
  'Rejected': '#ef4444'
};

function MetricCard({ title, value, subtitle, icon: Icon, tone = 'blue', to }) {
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
  const content = (
    <div className="relative z-10 flex items-start gap-3 antialiased">
      <div className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center border border-white/90 bg-white/95 shadow-[0_6px_14px_-8px_rgba(30,64,175,0.55)] ring-1 ring-slate-900/5 ${tone === 'emerald' ? 'text-emerald-700' : tone === 'amber' ? 'text-amber-700' : tone === 'rose' ? 'text-rose-700' : tone === 'violet' ? 'text-violet-700' : tone === 'teal' ? 'text-teal-700' : tone === 'indigo' ? 'text-indigo-700' : 'text-blue-700'}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0 pr-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-600 whitespace-nowrap">{title}</p>
        <p className="mt-1 text-[22px] leading-[1.05] font-extrabold tracking-[-0.02em] text-slate-900 truncate" title={String(value)}>{value}</p>
        <p className="mt-2 text-[10px] leading-[1.35] font-medium text-slate-500 line-clamp-2">{subtitle}</p>
      </div>
      {to && <ArrowUpRight className="absolute right-0 top-0 w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition" />}
    </div>
  );

  const className = `group relative min-h-[112px] overflow-hidden rounded-2xl border-2 p-3.5 shadow-[0_10px_22px_-16px_rgba(30,64,175,0.48)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_28px_-16px_rgba(30,64,175,0.58)] ${tones[tone]}`;
  const wrappedContent = (
    <>
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accentBars[tone]}`} />
      <div className="absolute -right-8 -top-10 h-20 w-20 rounded-full bg-white/60 blur-xl" />
      {content}
    </>
  );
  return to ? <Link to={to} className={className}>{wrappedContent}</Link> : <div className={className}>{wrappedContent}</div>;
}

export default function ManagerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
    const interval = window.setInterval(() => {
      if (!document.hidden) fetchDashboardStats(true);
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  const fetchDashboardStats = async (background = false) => {
    if (background) setRefreshing(true);
    try {
      const res = await api.get('/reports/manager-dashboard');
      if (res.data.success) {
        setData(res.data);
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const { cards, charts, recentActivities } = data || { cards: {}, charts: {}, recentActivities: [] };

  return (
    <div className="space-y-6">
      {/* Top Executive Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white p-7 rounded-3xl shadow-xl border border-slate-800/80 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Review Board Administrative Console</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Academic Project Review & Monitoring Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            {/* Real-time project submission vetting, milestone progressions, NPCI UPI reconciliation, and institutional audit tracking. */}
          </p>
          {/* {lastUpdated && (
            <p className="mt-2 text-[10px] font-medium text-blue-200">
              Live data updated {lastUpdated.toLocaleTimeString('en-IN')} • Next refresh in 30 seconds
            </p>
          )} */}
        </div>
        <div className="flex items-center gap-2.5 relative z-10 shrink-0">
          <Link
            to="/manager/approvals"
            className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 hover:shadow-lg transition flex items-center gap-1.5"
          >
            <span>Review Approvals ({cards.pending_approvals || 0})</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link
            to="/manager/payments"
            className="px-4 py-2.5 bg-slate-800/90 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold backdrop-blur-md border border-slate-700 transition"
          >
            Verify UPI ({cards.pending_payment_verification || 0})
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">Executive Overview</p>
          {/* <p className="mt-0.5 text-[10px] font-medium text-slate-400">Live operational metrics • Updated every 30 seconds</p> */}
        </div>
        <button
          type="button"
          onClick={() => fetchDashboardStats(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-600 shadow-sm hover:border-blue-200 hover:text-blue-700 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing' : 'Refresh'}
        </button>
      </div>

      {/* Real-time executive metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <MetricCard title="Registered Students" value={cards.total_students || 0} subtitle="Active student accounts" icon={Users} tone="blue" to="/manager/students" />
        <MetricCard title="Total Projects" value={cards.total_projects || 0} subtitle="All registered submissions" icon={FolderKanban} tone="indigo" to="/manager/projects" />
        <MetricCard title="Pending Approvals" value={cards.pending_approvals || 0} subtitle="Submitted projects requiring action" icon={Clock} tone="amber" to="/manager/approvals" />
        <MetricCard title="Approved Projects" value={cards.approved_projects || 0} subtitle="Formal approvals granted" icon={CheckCircle2} tone="emerald" to="/manager/projects" />
        <MetricCard title="In Progress" value={cards.in_progress_projects || 0} subtitle="Currently in development" icon={TrendingUp} tone="violet" to="/manager/projects" />
        <MetricCard title="Completed" value={cards.completed_projects || 0} subtitle="Finished project submissions" icon={CheckCircle2} tone="teal" to="/manager/projects" />
        <MetricCard title="Verified Revenue" value={`₹${(cards.total_verified_revenue || 0).toLocaleString('en-IN')}`} subtitle="Verified UPI receipts" icon={IndianRupee} tone="emerald" to="/manager/payments" />
        <MetricCard title="Pending UPI" value={cards.pending_payment_verification || 0} subtitle={`₹${(cards.pending_verification_amount || 0).toLocaleString('en-IN')} awaiting verification`} icon={CreditCard} tone="amber" to="/manager/payments" />
        <MetricCard title="Outstanding Balances" value={`₹${(cards.total_outstanding_balances || 0).toLocaleString('en-IN')}`} subtitle="Remaining amount payable" icon={AlertCircle} tone="rose" to="/manager/payments" />
      </div>

      {/* Visual Analytics Charts (SRS Section 3.9) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Projects by Approval Status */}
        <div className="glass-card rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Projects by Approval Status</h3>
              <p className="text-[11px] text-slate-400">Status Distribution</p>
            </div>
          </div>
          <div className="h-64">
            {charts.statusDistribution && charts.statusDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={45}
                    paddingAngle={3}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                  >
                    {charts.statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No project data available
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Projects by College */}
        <div className="glass-card rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Projects by College Institution</h3>
              <p className="text-[11px] text-slate-400">Participating engineering colleges</p>
            </div>
          </div>
          <div className="h-64">
            {charts.collegeDistribution && charts.collegeDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.collegeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No college data available
              </div>
            )}
          </div>
        </div>

        {/* Chart 3: Monthly Verified Revenue */}
        <div className="glass-card rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Monthly Verified Fee Collections</h3>
              <p className="text-[11px] text-slate-400">Reconciled UPI receipts (₹)</p>
            </div>
          </div>
          <div className="h-64">
            {charts.monthlyPayments && charts.monthlyPayments.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyPayments}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No monthly collection records yet
              </div>
            )}
          </div>
        </div>

        {/* Chart 4: Projects by Technical Category */}
        <div className="glass-card rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Domain / Technology Distribution</h3>
              <p className="text-[11px] text-slate-400">Project technology streams</p>
            </div>
          </div>
          <div className="h-64">
            {charts.categoryDistribution && charts.categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.categoryDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No category data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent System Activity Logs (SRS Section 3.4 & 5.1 Audit History) */}
      <div className="glass-card rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-5 bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>Immutable Audit & Activity Trail</span>
            </h3>
            <p className="text-[11px] text-slate-500">Live non-repudiation audit trail of approvals, status updates and payment decisions</p>
          </div>
          <Link to="/manager/activity-logs" className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition">
            View All Logs &rarr;
          </Link>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {recentActivities && recentActivities.length > 0 ? (
            recentActivities.map((log) => (
              <div key={log.id} className="p-4 sm:px-6 flex items-start justify-between gap-4 hover:bg-slate-50/80 transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-slate-800">{log.action}</span>
                    {log.project_code && (
                      <Link to={`/manager/projects/${log.project_id}`} className="font-mono text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded text-[11px] hover:bg-blue-100 transition">
                        [{log.project_code}]
                      </Link>
                    )}
                    <span className="text-[10px] text-slate-400 capitalize bg-slate-100 px-2 py-0.5 rounded-full font-medium">by {log.actor_role}</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{log.description}</p>
                </div>
                <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap bg-slate-50 px-2 py-1 rounded-lg border border-slate-200/60">
                  {new Date(log.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-400">No activity recorded yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
