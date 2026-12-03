import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CheckCircle2,
  FolderKanban,
  CreditCard,
  FileText,
  BookOpen,
  BarChart3,
  User,
  PlusCircle,
  Users,
  History,
  LogOut,
  GraduationCap,
  Shield,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { isManager, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(isManager ? '/manager/login' : '/student/login');
    if (onClose) onClose();
  };

  const managerLinks = [
    { to: '/manager/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/manager/students', label: 'Registered Students', icon: Users },
    { to: '/manager/approvals', label: 'Project Approvals', icon: CheckCircle2 },
    { to: '/manager/projects', label: 'All Projects', icon: FolderKanban },
    { to: '/manager/payments', label: 'Payments & UPI Settings', icon: CreditCard },
    { to: '/manager/documents', label: 'Project Documents', icon: FileText },
    { to: '/manager/templates', label: 'Academic Resources', icon: BookOpen },
    { to: '/manager/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/manager/activity-logs', label: 'System Activity Logs', icon: History },
    { to: '/manager/profile', label: 'Manager Profile', icon: User }
  ];

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/register-project', label: 'Register New Project', icon: PlusCircle },
    { to: '/student/my-projects', label: 'My Projects', icon: FolderKanban },
    { to: '/student/payments', label: 'Payments & UPI', icon: CreditCard },
    { to: '/student/documents', label: 'Project Documents', icon: FileText },
    { to: '/student/resources', label: 'Thesis & Paper Templates', icon: BookOpen },
    { to: '/student/profile', label: 'My Profile', icon: User }
  ];

  const links = isManager ? managerLinks : studentLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-950 text-slate-300 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col border-r border-slate-800/80 shadow-2xl`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-5 border-b border-slate-800/80 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/25 ring-1 ring-white/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <span className="font-bold text-white text-xs sm:text-sm tracking-tight block truncate">
                Webdroid
              </span>
              <span className="text-[10px] text-blue-400 font-bold tracking-wider uppercase flex items-center gap-1">
                {isManager ? (
                  <>
                    <Shield className="w-2.5 h-2.5" /> Manager Console
                  </>
                ) : (
                  <>
                    <GraduationCap className="w-2.5 h-2.5" /> Student Portal
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* User Status Card */}
        <div className="p-3 mx-3 mt-3.5 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center gap-3">
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-xs uppercase shrink-0">
              {user?.full_name ? user.full_name[0] : 'U'}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-950"></span>
          </div>
          <div className="overflow-hidden min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">{user?.full_name || 'Active User'}</div>
            <div className="text-[10px] text-slate-400 truncate capitalize flex items-center justify-between">
              <span>{isManager ? 'Review Board' : 'Enrolled'}</span>
              <span className="text-[9px] bg-slate-800 px-1.5 py-0.2 rounded text-slate-300 font-mono">ONLINE</span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Navigation</span>
            <span className="text-[9px] text-slate-600">{links.length} routes</span>
          </div>

          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/90'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400 group-hover:scale-110'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {isActive && (
                      <ChevronRight className="w-3.5 h-3.5 text-blue-200 shrink-0" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout & Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/60">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition group"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="w-4 h-4 shrink-0 group-hover:-translate-x-0.5 transition-transform" />
              <span>Sign Out</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">ESC</span>
          </button>
          <div className="text-[10px] text-slate-500 text-center mt-2.5 font-medium">
            Webdroid &bull; MySQL v1.0
          </div>
        </div>
      </aside>
    </>
  );
}
