import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  History, 
  Search, 
  Filter, 
  Clock, 
  ShieldCheck, 
  User, 
  AlertCircle,
  FileCheck,
  CreditCard,
  Layers,
  ArrowRight
} from 'lucide-react';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/activity-logs');
      if (res.data.success) {
        setLogs(res.data.logs || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch activity logs.');
    } finally {
      setLoading(false);
    }
  };

  const actionTypes = Array.from(new Set(logs.map(l => l.action).filter(Boolean)));

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actor_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAction = !actionFilter || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action) => {
    if (action.includes('APPROVED')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (action.includes('REJECTED')) return 'bg-rose-50 text-rose-700 border-rose-200';
    if (action.includes('PAYMENT')) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (action.includes('MILESTONE')) return 'bg-purple-50 text-purple-700 border-purple-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-blue-600" />
            System Audit Trail & Activity History
          </h1>
          {/* <p className="text-xs text-slate-500 mt-1">
            SRS Section 15 & Table 11 · Complete non-repudiation log for project, milestone, and payment decisions
          </p> */}
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg self-start sm:self-auto">
          {logs.length} Audit Events Recorded
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit descriptions, action names, or actors..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
          <option value="">All Action Types</option>
          {actionTypes.map((act) => (
            <option key={act} value={act}>
              {act}
            </option>
          ))}
        </select>
      </div>

      {/* Activity Logs Timeline / Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            <div className="w-8 h-8 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
            Loading system audit logs...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            No audit records found matching your filter criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-4 sm:p-5 hover:bg-slate-50/80 transition flex items-start gap-4 text-xs">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                  log.actor_role === 'manager' 
                    ? 'bg-blue-50 text-blue-700 border-blue-200' 
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {log.actor_role === 'manager' ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase tracking-wider border ${getActionBadge(log.action)}`}>
                      {log.action}
                    </span>
                    {log.project_code && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                        {log.project_code}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" />
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-slate-800 text-xs font-medium leading-relaxed mb-2">
                    {log.description}
                  </p>

                  {(log.previous_value || log.new_value) && (
                    <div className="flex items-center gap-2 text-[11px] font-mono bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 w-fit">
                      {log.previous_value && (
                        <span className="text-rose-600 line-through">
                          {log.previous_value}
                        </span>
                      )}
                      {log.previous_value && log.new_value && (
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                      )}
                      {log.new_value && (
                        <span className="text-emerald-700 font-bold">
                          {log.new_value}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-2 text-[11px] text-slate-500">
                    Actor: <span className="font-semibold text-slate-700 capitalize">{log.actor_role}</span> {log.actor_name ? `(${log.actor_name})` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
