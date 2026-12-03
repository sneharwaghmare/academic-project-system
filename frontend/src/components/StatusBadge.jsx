import React from 'react';

const statusConfig = {
  // Project Approvals & Lifecycle
  'Draft': { bg: 'bg-slate-100/90 text-slate-700 border-slate-200/90', dot: 'bg-slate-400' },
  'Pending': { bg: 'bg-amber-50/90 text-amber-800 border-amber-200/80', dot: 'bg-amber-500 ring-4 ring-amber-100' },
  'Under Review': { bg: 'bg-sky-50/90 text-sky-800 border-sky-200/80', dot: 'bg-sky-500 ring-4 ring-sky-100' },
  'Changes Requested': { bg: 'bg-orange-50/90 text-orange-800 border-orange-200/80', dot: 'bg-orange-500 ring-4 ring-orange-100' },
  'Approved': { bg: 'bg-emerald-50/90 text-emerald-800 border-emerald-200/80', dot: 'bg-emerald-500 ring-4 ring-emerald-100' },
  'Rejected': { bg: 'bg-rose-50/90 text-rose-800 border-rose-200/80', dot: 'bg-rose-500 ring-4 ring-rose-100' },
  'In Progress': { bg: 'bg-indigo-50/90 text-indigo-800 border-indigo-200/80', dot: 'bg-indigo-500 ring-4 ring-indigo-100' },
  'Completed': { bg: 'bg-teal-50/90 text-teal-800 border-teal-200/80', dot: 'bg-teal-500 ring-4 ring-teal-100' },

  // Payments
  'Not Paid': { bg: 'bg-slate-100/90 text-slate-700 border-slate-200/90', dot: 'bg-slate-400' },
  'Pending Verification': { bg: 'bg-amber-50/90 text-amber-800 border-amber-200/80', dot: 'bg-amber-500 ring-4 ring-amber-100' },
  'Verified': { bg: 'bg-emerald-50/90 text-emerald-800 border-emerald-200/80', dot: 'bg-emerald-500 ring-4 ring-emerald-100' },
  'Partially Paid': { bg: 'bg-blue-50/90 text-blue-800 border-blue-200/80', dot: 'bg-blue-500 ring-4 ring-blue-100' },
  'Fully Paid': { bg: 'bg-emerald-50/90 text-emerald-800 border-emerald-200/80', dot: 'bg-emerald-600 ring-4 ring-emerald-100' }
};

export default function StatusBadge({ status, className = '' }) {
  const conf = statusConfig[status] || { bg: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400' };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border shadow-2xs ${conf.bg} ${className}`}>
      {conf.dot && <span className={`w-1.5 h-1.5 rounded-full ${conf.dot} animate-pulse`} />}
      <span>{status}</span>
    </span>
  );
}
