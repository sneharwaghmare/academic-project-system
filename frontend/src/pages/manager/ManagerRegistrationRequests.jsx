import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, RefreshCw, ShieldCheck, UserRound, XCircle } from 'lucide-react';
import api from '../../services/api';
import { useNotification } from '../../context/NotificationContext';

export default function ManagerRegistrationRequests() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [savingCode, setSavingCode] = useState(false);
  const [registrationCodeConfigured, setRegistrationCodeConfigured] = useState(false);
  const [registrationCode, setRegistrationCode] = useState('');
  const [confirmRegistrationCode, setConfirmRegistrationCode] = useState('');
  const [error, setError] = useState('');
  const { showToast } = useNotification();

  const fetchRegistrations = async () => {
    setError('');
    try {
      const [requestsResponse, codeResponse] = await Promise.all([
        api.get('/managers/registrations'),
        api.get('/managers/registration-code')
      ]);
      setRegistrations(requestsResponse.data.registrations || []);
      setRegistrationCodeConfigured(codeResponse.data.configured);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load manager registration settings and requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleSaveRegistrationCode = async (event) => {
    event.preventDefault();
    setError('');

    if (registrationCode.trim().length < 12) {
      setError('Use a manager registration code with at least 12 characters.');
      return;
    }

    if (registrationCode !== confirmRegistrationCode) {
      setError('The manager registration codes do not match.');
      return;
    }

    setSavingCode(true);
    try {
      const response = await api.put('/managers/registration-code', {
        registration_code: registrationCode.trim()
      });
      setRegistrationCode('');
      setConfirmRegistrationCode('');
      setRegistrationCodeConfigured(true);
      showToast(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save the manager registration code.');
    } finally {
      setSavingCode(false);
    }
  };

  const reviewRegistration = async (id, decision) => {
    setProcessingId(id);
    setError('');
    try {
      const response = await api.post(`/managers/registrations/${id}/${decision}`);
      setRegistrations((current) => current.filter((registration) => registration.id !== id));
      showToast(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update this registration request.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-blue-700">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Manager Access</span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-black text-slate-900">Registration Requests</h1>
          <p className="mt-1 text-xs text-slate-500">Review requests before granting manager access.</p>
        </div>
        <button
          type="button"
          onClick={fetchRegistrations}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700">
          {error}
        </div>
      )}

      <section className="glass-card rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Manager Registration Code</h2>
            <p className="mt-1 text-xs text-slate-500">
              Set or rotate the code applicants need to submit a manager request.
            </p>
          </div>
          <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${
            registrationCodeConfigured
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            {registrationCodeConfigured ? 'Configured' : 'Not configured'}
          </span>
        </div>

        <form onSubmit={handleSaveRegistrationCode} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="manager-registration-code" className="block text-xs font-semibold text-slate-700 mb-1.5">
              New code
            </label>
            <input
              id="manager-registration-code"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
              value={registrationCode}
              onChange={(event) => setRegistrationCode(event.target.value)}
              placeholder="Use at least 12 characters"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="confirm-manager-registration-code" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Confirm new code
            </label>
            <input
              id="confirm-manager-registration-code"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
              value={confirmRegistrationCode}
              onChange={(event) => setConfirmRegistrationCode(event.target.value)}
              placeholder="Re-enter the code"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={savingCode}
            className="md:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-slate-800 to-blue-800 text-xs font-bold text-white hover:from-slate-900 hover:to-blue-900 disabled:opacity-60"
          >
            {savingCode ? 'Saving code...' : registrationCodeConfigured ? 'Save new code' : 'Set registration code'}
          </button>
        </form>
        <p className="mt-2 text-[11px] text-slate-400">
          The code is stored securely and cannot be viewed here. Share it only with people you authorize to request manager access.
        </p>
      </section>

      {loading ? (
        <div className="flex items-center justify-center min-h-[240px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : registrations.length === 0 && !error ? (
        <div className="glass-card rounded-3xl border border-slate-200/90 p-10 text-center shadow-2xs">
          <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500" />
          <h2 className="mt-3 text-sm font-bold text-slate-800">No pending requests</h2>
          <p className="mt-1 text-xs text-slate-500">New manager registration requests will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {registrations.map((registration) => (
            <article key={registration.id} className="glass-card rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <UserRound className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-slate-900 truncate">{registration.full_name}</h2>
                  <p className="text-xs text-slate-600 break-all">{registration.email}</p>
                  <p className="mt-2 text-xs text-slate-700">{registration.designation}</p>
                  <p className="mt-1 text-xs text-slate-500">{registration.phone}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Clock3 className="w-3.5 h-3.5" />
                    Requested {new Date(registration.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => reviewRegistration(registration.id, 'reject')}
                  disabled={processingId !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => reviewRegistration(registration.id, 'approve')}
                  disabled={processingId !== null}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-xs font-bold text-white hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {processingId === registration.id ? 'Saving...' : 'Approve'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
