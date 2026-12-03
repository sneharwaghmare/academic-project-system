import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Award, 
  Lock, 
  Download,
  Users,
  Compass,
  Building,
  Sparkles,
  TrendingUp,
  Clock,
  ChevronRight,
  MessageCircle
} from 'lucide-react';
import reportThesisImage from '../../assets/download(3).jpg';
import projectPlanningImage from '../../assets/download(4).jpg';
import presentationImage from '../../assets/download(5).jpg';
import academicHeroImage from '../../assets/download(2).png';

export default function HomePage() {
  const whatsappUrl = `https://wa.me/917820829130?text=${encodeURIComponent('Hello, I would like to know more about the academic project management system.')}`;
  const projectServices = [
    {
      icon: '📘',
      title: 'Thesis & Research Support',
      description: 'Organize thesis materials, access shared research formats and keep project work together.'
    },
    {
      icon: '🏢',
      title: 'SIP / Internship Reports',
      description: 'Keep internship report submissions and project updates organized in one place.'
    },
    {
      icon: '🧑‍💻',
      title: 'Final Year Projects',
      description: 'Register your project, add teammates and follow progress through each milestone.'
    },
    {
      icon: '📊',
      title: 'PowerPoint Presentations',
      description: 'Plan presentation materials alongside project milestones and document updates.'
    },
    {
      icon: '📝',
      title: 'Project Reports',
      description: 'Submit project reports to your manager and keep submissions organized.'
    },
    {
      icon: '🎯',
      title: 'Project Guidance',
      description: 'Follow manager updates from project registration through final review.'
    }
  ];
  const academicWorkCards = [
    {
      title: 'Report & Thesis Support',
      description: 'Access thesis resources, organize research material and submit reports for review.',
      image: reportThesisImage,
      imageAlt: 'Academic thesis and research materials'
    },
    {
      title: 'Project Planning',
      description: 'Register your project, follow milestones and keep team progress organized.',
      image: projectPlanningImage,
      imageAlt: 'Project planning and milestone tracking'
    },
    {
      title: 'PPT & Presentation',
      description: 'Organize presentation planning alongside project documents and milestone updates.',
      image: presentationImage,
      imageAlt: 'Presentation materials for academic work'
    }
  ];
  const milestoneStages = [
    { num: '01', title: 'Project Registration', desc: 'Team composition & domain scope submission', weight: '5%' },
    { num: '02', title: 'Review Board Approval', desc: 'Manager vetting, fee & advance configuration', weight: '10%' },
    { num: '03', title: 'Requirement Analysis', desc: 'SRS, dataflow & system feasibility study', weight: '10%' },
    { num: '04', title: 'Design & Planning', desc: 'UML, architectural diagrams & sprint planning', weight: '15%' },
    { num: '05', title: 'Core Development', desc: 'Algorithmic implementation & source code', weight: '25%' },
    { num: '06', title: 'Testing & Validation', desc: 'Unit, integration & performance benchmarks', weight: '15%' },
    { num: '07', title: 'Thesis Documentation', desc: 'IEEE formatted manuscript & bound report', weight: '10%' },
    { num: '08', title: 'Final Review & Viva', desc: 'Symposium demo & guide clearance', weight: '5%' },
    { num: '09', title: 'Project Completion', desc: 'Archival & completion certification', weight: '5%' }
  ];

  const rotatedMilestones = [
    { num: '01', title: 'Project Registration', icon: '📋' },
    { num: '02', title: 'Proposal & Scope', icon: '📝' },
    { num: '03', title: 'Literature Review', icon: '📚' },
    { num: '04', title: 'Review Board Approval', icon: '✅' },
    { num: '05', title: 'Requirement Analysis', icon: '🔍' },
    { num: '06', title: 'Design & Planning', icon: '📐' },
    { num: '07', title: 'Core Development', icon: '⚙️' },
    { num: '08', title: 'Prototype Validation', icon: '🧪' },
    { num: '09', title: 'Testing & Validation', icon: '🛡️' },
    { num: '10', title: 'Thesis Documentation', icon: '📄' },
    { num: '11', title: 'Final Review & Viva', icon: '🎓' },
    { num: '12', title: 'Project Completion', icon: '🏁' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp enquiry"
        className="fixed bottom-5 right-4 z-[70] inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-emerald-500 px-5 py-3 text-sm font-black text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)] ring-2 ring-emerald-500/40 transition hover:-translate-y-1 hover:bg-emerald-600 sm:right-6"
      >
        <MessageCircle className="h-5 w-5" />
        <span>WhatsApp Enquiry</span>
      </a>

      {/* Top Navigation */}
      <header className="sticky top-0 z-50 px-3 sm:px-5 lg:px-8 pt-3 pb-0 bg-gradient-to-b from-white/95 via-white/75 to-white/0 backdrop-blur-xl border-b border-blue-400/40 shadow-[0_1px_0_rgba(59,130,246,0.22),0_8px_24px_-12px_rgba(37,99,235,0.45)]">
        <div className="-mx-3 -mt-3 mb-0 sm:-mx-5 lg:-mx-8">
          <div className="h-8 bg-gradient-to-r from-indigo-950 via-blue-900 to-indigo-950 border-b border-white/10 px-3 sm:px-5 lg:px-8 text-white">
            <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 text-[10px] font-bold sm:text-xs">
              <span className="truncate">
                <span aria-hidden="true" className="mr-1.5">🎓</span>
                Academic Project Support Across Streams
              </span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden shrink-0 items-center gap-1.5 text-emerald-300 transition hover:text-emerald-200 sm:flex"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp: 7820829130</span>
              </a>
              <span className="hidden shrink-0 text-amber-300 lg:inline">
                <span aria-hidden="true" className="mr-1.5">🚀</span>
                Project Support Offer
              </span>
            </div>
          </div>
          <div className="h-9 overflow-hidden bg-gradient-to-r from-fuchsia-700 via-purple-800 to-indigo-950 text-white border-b border-white/10">
            <div className="project-offer-marquee__track flex h-full w-max items-center gap-5 px-4 text-[11px] font-black tracking-wide sm:px-6 sm:text-xs">
              <span className="text-yellow-300">SPECIAL PROJECT OFFER ✦</span>
              <span>PROJECT · THESIS · SIP REPORT SUPPORT</span>
              <span className="rounded-md bg-yellow-300 px-3 py-1 text-indigo-950">GUIDANCE PACKAGES AVAILABLE</span>
              <span>NOW: CONTACT PROJECT SUPPORT</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-emerald-300/70 bg-emerald-500/20 px-3 py-1 text-emerald-100"
              >
                WHATSAPP: 7820829130
              </a>
              <span className="text-yellow-300">SPECIAL PROJECT OFFER ✦</span>
              <span>PROJECT · THESIS · SIP REPORT SUPPORT</span>
              <span className="rounded-md bg-yellow-300 px-3 py-1 text-indigo-950">GUIDANCE PACKAGES AVAILABLE</span>
              <span>NOW: CONTACT PROJECT SUPPORT</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-emerald-300/70 bg-emerald-500/20 px-3 py-1 text-emerald-100"
              >
                WHATSAPP: 7820829130
              </a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-7 h-[68px] flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 ring-1 ring-white/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 block leading-tight">
                Webdroid
              </span>
              <span className="text-[11px] text-blue-600 font-bold tracking-wider uppercase flex items-center gap-1">
                Academic Project Monitoring System
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold text-slate-600">
            <Link to="/" className="px-3 py-2 rounded-xl bg-blue-50/80 text-blue-700 font-bold transition">
              Home
            </Link>
            <Link to="/about" className="px-3 py-2 rounded-xl hover:text-slate-900 hover:bg-white/70 transition">
              About Platform
            </Link>
            <Link to="/student/resources" className="px-3 py-2 rounded-xl hover:text-slate-900 hover:bg-white/70 transition flex items-center gap-1.5">
              <Download className="w-4 h-4 text-slate-400" />
              <span>Thesis Templates</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/student/login"
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-blue-700 hover:bg-white/70 rounded-xl transition"
            >
              Student Login
            </Link>
            <Link
              to="/manager/login"
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-blue-800 bg-white/60 hover:bg-white/90 border border-blue-200/70 rounded-xl transition shadow-sm backdrop-blur"
            >
              Manager Portal
            </Link>
            <Link
              to="/student/register"
              className="hidden sm:inline-flex px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-md shadow-blue-600/20 hover:shadow-lg transition items-center gap-1.5"
            >
              <span>Register</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative isolate min-h-[480px] overflow-hidden border-b border-slate-200 bg-slate-950 text-white sm:min-h-[520px]">
        <img
          src={academicHeroImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[58%_50%]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,18,38,0.96)_0%,rgba(4,18,38,0.86)_45%,rgba(4,18,38,0.42)_100%)]" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-slate-950/10" />

        <div className="relative mx-auto flex min-h-[480px] max-w-7xl items-center px-4 py-14 sm:min-h-[520px] sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-slate-900/55 px-3.5 py-2 text-[11px] font-extrabold tracking-wide text-white backdrop-blur-sm sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>ACADEMIC PROJECT PARTNER</span>
              <span className="text-slate-300">|</span>
              <span className="text-blue-100">शैक्षणिक प्रकल्प मार्गदर्शन</span>
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Academic Project
              <span className="block text-amber-300">Monitoring &amp; Review</span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-6 text-white/95 sm:text-base sm:leading-7">
              Register your project, track milestones, share documents and follow payment updates from one place.
              <span className="mt-1 block text-blue-100">
                प्रकल्प नोंदणी, प्रगतीचे टप्पे, कागदपत्रे आणि पेमेंट अपडेट्सचा मागोवा एकाच ठिकाणी.
              </span>
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-950/30 transition hover:-translate-y-0.5 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Enquiry</span>
              </a>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Explore Platform</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="text-sm font-bold text-white underline decoration-white/50 underline-offset-4 transition hover:text-amber-200">
                7820829130
              </a>
            </div>

            <ul className="mt-6 flex flex-wrap gap-2.5 text-xs font-bold text-white sm:gap-3">
              {['✓ Project Milestones', '✓ Document Sharing', '✓ Payment Tracking'].map((benefit) => (
                <li key={benefit} className="rounded-lg border border-white/20 bg-slate-900/45 px-3 py-2 backdrop-blur-sm">
                  {benefit}
                </li>
              ))}
            </ul>

          </div>
        </div>
      </section>

      {/* Project Services */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <span className="inline-block text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-600 mb-3">
              WHAT WE HELP WITH
            </span>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Services for Your Academic Journey
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Plan, manage and follow your academic project from registration through final review.
            </p>
            <p className="mt-1 text-sm font-medium leading-relaxed text-slate-500">
              प्रकल्प नोंदणीपासून अंतिम पुनरावलोकनापर्यंत प्रत्येक टप्प्याची प्रगती व्यवस्थित सांभाळा.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
            {projectServices.map(({ icon, title, description }) => (
              <article
                key={title}
                className="min-h-[190px] rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-amber-50 text-[26px]">
                  <span aria-hidden="true">{icon}</span>
                </div>
                <h3 className="text-base font-bold leading-6 text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Academic Work & Project Support */}
      <section className="bg-slate-50/70 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Academic Work &amp; Project Support
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Support for reports, presentations and student project planning.
            </p>
            <p lang="mr" className="mt-1 text-sm font-medium leading-relaxed text-slate-500">
              रिपोर्ट, प्रेझेंटेशन आणि प्रोजेक्ट मार्गदर्शनासाठी मदत.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {academicWorkCards.map((card) => (
              <article
                key={card.title}
                className="group overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
              >
                <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Milestone 3D Timeline */}
      <section className="overflow-hidden bg-gradient-to-b from-white via-indigo-50/50 to-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-4 max-w-3xl text-center">
            <span className="mb-3 inline-block text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-600">
              Project Milestones
            </span>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Academic Project Journey
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Follow the complete project lifecycle from registration through final completion.
            </p>
          </div>

          <div
            className="milestone-orbit__viewport mx-auto max-w-5xl"
            role="group"
            aria-label="Rotating project milestone cards. Hover or focus to pause."
            tabIndex={0}
          >
            <div className="milestone-orbit__ring">
              {rotatedMilestones.map((stage, index) => (
                <article
                  key={stage.title}
                  className="milestone-orbit__card"
                  style={{ '--milestone-angle': `${(360 / rotatedMilestones.length) * index}deg` }}
                >
                  <span className="milestone-orbit__number" aria-hidden="true">
                    {stage.num}
                  </span>
                  <span className="milestone-orbit__icon" aria-hidden="true">
                    {stage.icon}
                  </span>
                  <h3 className="milestone-orbit__title">{stage.title}</h3>
                </article>
              ))}
            </div>
          </div>

          <p className="mt-1 text-center text-xs font-semibold tracking-wide text-indigo-700">
            ✦ Milestones rotate in 3D · Hover to pause
          </p>
        </div>
      </section>

      {/* Project Support Special Offer */}
      <section className="border-y border-slate-200/80 bg-slate-100/70 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-4xl text-center">
            <span className="mb-3 inline-block text-xs font-black uppercase tracking-[0.18em] text-indigo-700">
              Clear &amp; Simple Pricing
            </span>
            <h2 className="text-3xl font-black tracking-tight text-indigo-950 sm:text-4xl lg:text-5xl">
              Special Project Offer — Flat 50% OFF
            </h2>
            <p className="mx-auto mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
              विशेष प्रकल्प ऑफर: नियमित दर ₹4,999, आता ₹2,499 — 50% OFF; आजच WhatsApp वर संपर्क करा.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { icon: '📝', title: 'Final Year Project Report', description: 'Project report documentation and formatting support.' },
              { icon: '📱', title: 'Thesis Report', description: 'Thesis structure, formatting and documentation support.' },
              { icon: '🏢', title: 'SIP / Internship Report', description: 'Internship report structure and documentation support.' }
            ].map((offer) => (
              <article
                key={offer.title}
                className="flex min-h-[390px] flex-col items-center rounded-2xl border border-slate-200/90 bg-white px-6 py-8 text-center shadow-[0_12px_30px_rgba(30,41,59,0.08)]"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-3xl shadow-sm">
                  {offer.icon}
                </div>
                <h3 className="text-lg font-black text-slate-900">{offer.title}</h3>
                <p className="mt-4 max-w-xs leading-6 text-slate-600">{offer.description}</p>
                <div className="mt-auto pt-6">
                  <p className="text-sm font-bold text-slate-400 line-through">₹4,999</p>
                  <p className="mt-1 text-4xl font-black text-blue-700">₹2,499</p>
                  <p className="mt-3 text-xs font-black uppercase tracking-wide text-rose-600">Flat 50% Off</p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-black text-white shadow-[0_8px_20px_rgba(16,185,129,0.28)] transition hover:-translate-y-0.5 hover:bg-emerald-600"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Enquiry
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Portal Callout */}
      <section className="pt-6 pb-16 sm:pt-8 bg-white border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block mb-2">Immediate Access</span>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight">Ready to access your project dashboard?</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Log in to review submitted applications, verify UPI fee transactions, update milestone progression, or submit project deliverables.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
              <Link
                to="/student/login"
                className="px-5 py-3 text-sm font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-xl text-center shadow-md transition"
              >
                Student Login
              </Link>
              <Link
                to="/manager/login"
                className="px-5 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl text-center shadow-md shadow-blue-500/25 transition"
              >
                Review Board Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10 pb-10 border-b border-slate-800/80 text-sm">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-base font-bold text-white block">
                    Academic Project Monitoring System
                  </span>
                  <span className="text-xs text-blue-400 font-medium">
                    Academic Project Monitoring & Review System
                  </span>
                </div>
              </div>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-md">
                Official academic review platform compliant with SRS v1.0 specifications for higher education academic review boards, institutions, and student engineering symposiums.
              </p>
            </div>

            <div>
              <h5 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Access Portals</h5>
              <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
                <li>
                  <Link to="/student/login" className="hover:text-white transition">Student Login</Link>
                </li>
                <li>
                  <Link to="/student/register" className="hover:text-white transition">Student Registration</Link>
                </li>
                <li>
                  <Link to="/manager/login" className="hover:text-white transition">Review Board Manager</Link>
                </li>
                <li>
                  <Link to="/student/resources" className="hover:text-white transition">IEEE & Thesis Templates</Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition">About the Platform</Link>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">System Architecture</h5>
              <ul className="space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>Version: 1.0 (MySQL Architecture)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  <span>Stack: React 18 &bull; Express &bull; MySQL</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                  <span>Private Local File Vault Active</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                  <span>Zero-Trust UPI Verification</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© {new Date().getFullYear()} Webdroid. All rights reserved.</p>
            <p className="flex items-center gap-2">
              <span>Standard SRS v1.0</span>
              <span>&bull;</span>
              <span>Project Review Board Console</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
