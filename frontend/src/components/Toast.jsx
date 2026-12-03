import React from 'react';
import { useNotification } from '../context/NotificationContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function Toast() {
  const { toast } = useNotification();
  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200">
      <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold text-white ${
        isSuccess ? 'bg-emerald-600' : isError ? 'bg-rose-600' : 'bg-slate-800'
      }`}>
        {isSuccess && <CheckCircle2 className="w-4 h-4 shrink-0" />}
        {isError && <AlertCircle className="w-4 h-4 shrink-0" />}
        {!isSuccess && !isError && <Info className="w-4 h-4 shrink-0" />}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
