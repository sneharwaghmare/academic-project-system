import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  ShieldCheck, 
  FileCheck, 
  BookOpen, 
  CheckCircle, 
  ArrowLeft, 
  HelpCircle,
  Building2,
  Users,
  Award,
  Sparkles,
  Lock,
  Calculator,
  ShieldAlert
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 ring-1 ring-white/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 block leading-tight">
                Webdroid
              </span>
              <span className="text-[11px] text-blue-600 font-bold tracking-wider uppercase">
                Academic Project Monitoring System
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-slate-100/80 transition"
            >
              <ArrowLeft className="w-4 h-4" /> <span>Back to Home</span>
            </Link>
            <Link
              to="/student/login"
              className="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-md shadow-blue-500/20 transition"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1">
        <div className="mb-12 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4 shadow-2xs">
            <Building2 className="w-3.5 h-3.5" />
            <span>Institutional Architecture & Governance &bull; SRS v1.0</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            About the Academic Monitoring Portal
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            A specialized institutional platform commissioned by Webdroid to standardize academic project lifecycle tracking, peer review, UPI financial reconciliation, and graduation compliance.
          </p>
        </div>

        {/* Roles Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mb-14">
          <div className="glass-card glass-card-hover p-7 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/25">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">Review Board Manager Role</h3>
                  <span className="text-xs text-blue-600 font-semibold uppercase tracking-wider">Single Administrative Authority</span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                Headed by the Project Review Board chair, the single active Manager account retains exclusive governance over:
              </p>
              <ul className="text-xs sm:text-sm text-slate-700 space-y-3">
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Vetting and approving or rejecting project registrations with mandatory justification.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Configuring project fee structure, advance amounts, and UPI merchant configuration.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Manual zero-trust verification of student UPI proofs and UTR bank cross-matching.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Updating milestone completion weights and official progress percentage calculations.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>Curating thesis formatting guidelines, IEEE paper formats, and project documents.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="glass-card glass-card-hover p-7 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/25">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">Student & Team Role</h3>
                  <span className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Registered Project Candidates</span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                Enrolled students represent project teams across affiliated engineering and technical colleges:
              </p>
              <ul className="text-xs sm:text-sm text-slate-700 space-y-3">
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Register new academic projects with dynamically added team members and designated team leads.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Track real-time approval status, Review Board remarks, and requested modifications.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Scan dynamic project-specific UPI QR codes and submit 12-digit UTR payment confirmations.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>View official milestone timelines and mathematically objective progress scores.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Download accredited thesis, certificate, declaration, and IEEE research paper templates.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Business & Governance Rules */}
        <div className="glass-card rounded-3xl border border-slate-200/90 p-8 sm:p-10 shadow-2xs mb-14">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Mandatory Institutional Governance Policies</span>
          </h3>

          <div className="space-y-5 text-sm text-slate-600 leading-relaxed">
            <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <h4 className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>1. Zero-Trust Payment Verification Policy</span>
              </h4>
              <p className="text-xs sm:text-sm">
                Scanning or viewing a UPI QR code is never proof of transaction. Only transactions manually verified by the Project Manager update the verified payment total and reduce outstanding balance. Duplicate UPI Transaction IDs (UTR) are rejected automatically by the system.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <h4 className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-blue-600" />
                <span>2. Mathematical Milestone Formula</span>
              </h4>
              <p className="text-xs sm:text-sm">
                Project progress percentage is calculated using the mathematically verified formula:
                <br />
                <code className="text-xs bg-white px-3 py-1.5 rounded-lg border border-slate-200 font-mono text-blue-700 inline-block my-2 shadow-2xs font-bold">
                  Progress (%) = (Sum of Completed Milestone Weights ÷ Sum of All Milestone Weights) × 100
                </code>
                <br />
                Students cannot alter progress scores; manual overrides by the manager require mandatory logged justifications.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
              <h4 className="font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-600" />
                <span>3. Project Submission Lock (Scope Drift Prevention)</span>
              </h4>
              <p className="text-xs sm:text-sm">
                Once a project is submitted for Review Board evaluation, student edits are locked to prevent retroactive scope drift. Edits are unlocked only when the Manager formally issues a "Changes Requested" action with specific modification notes.
              </p>
            </div>
          </div>
        </div>

        {/* Support & Contact */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl border border-slate-800">
          <div>
            <h4 className="text-xl font-bold tracking-tight">Have Questions or Need Review Guidance?</h4>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
              Contact Webdroid Academic Advisory Cell for institutional alignment and thesis support.
            </p>
          </div>
          <Link
            to="/student/login"
            className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm rounded-xl transition shadow-md shrink-0"
          >
            Access Portal
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-8 text-center text-xs border-t border-slate-800/80">
        <p>&copy; {new Date().getFullYear()} Webdroid. Project Management & Academic Project Monitoring System.</p>
      </footer>
    </div>
  );
}
