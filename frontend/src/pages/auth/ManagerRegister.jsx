import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, BriefcaseBusiness, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function ManagerRegister() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    designation: '',
    password: '',
    confirm_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/manager/register', {
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        designation: formData.designation.trim(),
        password: formData.password
      });

      if (response.data.success) {
        if (!response.data.token || !response.data.user) {
          throw new Error('Manager registration did not return sign-in details.');
        }
        login(response.data.token, response.data.user);
        navigate('/manager/dashboard', { replace: true });
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Manager registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'full_name', label: 'Full Name', type: 'text', icon: User, placeholder: 'Enter your full name' },
    { name: 'email', label: 'Email Address', type: 'email', icon: Mail, placeholder: 'manager@institution.edu' },
    { name: 'phone', label: 'Phone Number', type: 'tel', icon: Phone, placeholder: 'Enter your phone number' },
    { name: 'designation', label: 'Designation', type: 'text', icon: BriefcaseBusiness, placeholder: 'e.g. Project Review Board' },
    { name: 'password', label: 'Password', type: 'password', icon: Lock, placeholder: 'At least 6 characters' },
    { name: 'confirm_password', label: 'Confirm Password', type: 'password', icon: Lock, placeholder: 'Re-enter your password' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-4 sm:py-6 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-blue-600/15 via-emerald-600/10 to-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center px-4 relative z-10">
        <Link to="/" className="inline-flex items-center justify-center gap-2 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-800 via-blue-800 to-indigo-700 text-white flex items-center justify-center shadow-lg shadow-blue-500/25 ring-1 ring-white/20">
            <ShieldCheck className="w-7 h-7" />
          </div>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Manager Account Registration</h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
          Create your manager account to access the portal.
        </p>
      </div>

      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-2xl px-4 sm:px-0 relative z-10">
        <div className="bg-white/95 backdrop-blur-xl py-5 px-5 sm:py-6 sm:px-8 shadow-2xl rounded-3xl border border-slate-200/90">
          {error && (
            <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            {fields.map(({ name, label, type, icon: Icon, placeholder }) => {
              const isSecretField = ['password', 'confirm_password'].includes(name);
              const isVisible = name === 'password' ? showPassword : showConfirmPassword;
              const visibleType = isSecretField && !isVisible ? 'password' : isSecretField ? 'text' : type;
              const setVisible = name === 'password' ? setShowPassword : setShowConfirmPassword;

              return (
              <div key={name}>
                <label htmlFor={name} className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {label} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Icon className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input
                    id={name}
                    type={visibleType}
                    name={name}
                    required
                    minLength={
                      name === 'password' || name === 'confirm_password' ? 6 : undefined
                    }
                    autoComplete={
                      name === 'password' ? 'new-password'
                        : name === 'confirm_password' ? 'new-password'
                          : name === 'email' ? 'email'
                            : name === 'full_name' ? 'name'
                              : 'off'
                    }
                    value={formData[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className={`w-full pl-10 ${isSecretField ? 'pr-10' : 'pr-3.5'} py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition shadow-2xs`}
                  />
                  {isSecretField && (
                    <button
                      type="button"
                      onClick={() => setVisible((visible) => !visible)}
                      aria-label={`${isVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
              );
            })}

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:col-span-2 mt-1 py-2.5 bg-gradient-to-r from-slate-800 to-blue-800 hover:from-slate-900 hover:to-blue-900 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition disabled:opacity-70"
            >
              <span>{loading ? 'Creating Account...' : 'Create Manager Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
            Already registered?{' '}
            <Link to="/manager/login" className="font-bold text-blue-600 hover:text-blue-700 transition">
              Sign in to the Manager Portal
            </Link>
          </div>
        </div>

        <div className="mt-3 text-center">
          <Link to="/" className="text-xs font-medium text-slate-400 hover:text-slate-200 transition">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
