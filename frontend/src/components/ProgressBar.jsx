import React from 'react';

export default function ProgressBar({ percentage = 0, stage = '', showLabel = true, height = 'h-2.5' }) {
  const percentNum = Math.min(100, Math.max(0, Math.round(Number(percentage) || 0)));

  // Progress gradient transitions
  let gradientClass = 'from-blue-600 to-indigo-600 shadow-blue-500/30';
  if (percentNum >= 100) {
    gradientClass = 'from-emerald-500 to-teal-500 shadow-emerald-500/30';
  } else if (percentNum >= 60) {
    gradientClass = 'from-blue-500 to-emerald-500 shadow-blue-500/30';
  } else if (percentNum >= 30) {
    gradientClass = 'from-indigo-600 to-blue-600 shadow-indigo-500/30';
  }

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5 text-xs">
          <span className="font-semibold text-slate-700 truncate mr-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block"></span>
            {stage ? `Stage: ${stage}` : 'Project Progress'}
          </span>
          <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md text-[11px] border border-slate-200">
            {percentNum}%
          </span>
        </div>
      )}
      <div className={`w-full bg-slate-100 border border-slate-200/80 rounded-full overflow-hidden p-0.5 ${height}`}>
        <div
          className={`h-full bg-gradient-to-r ${gradientClass} transition-all duration-700 ease-out rounded-full shadow-sm relative overflow-hidden`}
          style={{ width: `${percentNum}%` }}
        >
          {/* Subtle Shimmer Effect */}
          <div className="absolute inset-0 bg-white/20 -translate-x-full animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
