import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import {
  FolderKanban, Users, Plus, Trash2, ArrowRight,
  Calendar, CheckCircle2, AlertCircle, Sparkles
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  'Artificial Intelligence',
  'Machine Learning & Data Science',
  'IoT & Embedded Systems',
  'Web Development & Cloud',
  'Mobile Application Development',
  'Cyber Security & Cryptography',
  'Blockchain & Distributed Systems',
  'Robotics & Automation',
  'VLSI & Hardware Design'
];

export default function ProjectRegister() {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();
  const draftKey = `student-project-draft-${user?.id || 'guest'}`;

  const [formData, setFormData] = useState({
    project_name: '',
    description: '',
    category: 'Artificial Intelligence',
    technology: '',
    college: user?.college || '',
    department: user?.department || '',
    academic_year: user?.academic_year || 'Final Year (2025-2026)',
    start_date: new Date().toISOString().split('T')[0],
    expected_completion_date: '',
    additional_remarks: ''
  });

  // Dynamic team members (SRS Section 3.2)
  const [teamMembers, setTeamMembers] = useState([
    {
      full_name: user?.full_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      college: user?.college || '',
      department: user?.department || '',
      is_team_leader: true
    }
  ]);

  const [isReviewStep, setIsReviewStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        const draft = JSON.parse(savedDraft);
        if (draft.formData) setFormData(draft.formData);
        if (Array.isArray(draft.teamMembers) && draft.teamMembers.length > 0) {
          setTeamMembers(draft.teamMembers);
        }
        if (typeof draft.isReviewStep === 'boolean') {
          setIsReviewStep(draft.isReviewStep);
        }
      }
    } catch (err) {
      console.error('Error restoring project draft:', err);
    } finally {
      setDraftLoaded(true);
    }
  }, [draftKey]);

  useEffect(() => {
    if (!draftLoaded) return;

    localStorage.setItem(draftKey, JSON.stringify({
      formData,
      teamMembers,
      isReviewStep
    }));
    setDraftSaved(true);

    const timer = window.setTimeout(() => setDraftSaved(false), 1800);
    return () => window.clearTimeout(timer);
  }, [draftKey, draftLoaded, formData, teamMembers, isReviewStep]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddMember = () => {
    setTeamMembers([
      ...teamMembers,
      {
        full_name: '',
        email: '',
        phone: '',
        college: formData.college || '',
        department: formData.department || '',
        is_team_leader: false
      }
    ]);
  };

  const handleRemoveMember = (index) => {
    if (teamMembers.length <= 1) {
      showToast('A project must have at least one member (SRS Rule #1).', 'error');
      return;
    }
    const updated = teamMembers.filter((_, i) => i !== index);
    // If removed member was the leader, make first member leader
    if (teamMembers[index].is_team_leader && updated.length > 0) {
      updated[0].is_team_leader = true;
    }
    setTeamMembers(updated);
  };

  const handleMemberChange = (index, field, value) => {
    const updated = [...teamMembers];
    updated[index][field] = value;
    setTeamMembers(updated);
  };

  const handleSetLeader = (index) => {
    const updated = teamMembers.map((m, i) => ({
      ...m,
      is_team_leader: i === index
    }));
    setTeamMembers(updated);
  };

  const validateForm = () => {
    setError('');

    if (!formData.project_name.trim() || !formData.description.trim() || !formData.technology.trim()) {
      setError('Project name, description, and technology domain are required.');
      return false;
    }

    if (!formData.start_date || !formData.expected_completion_date) {
      setError('Start date and expected completion date are mandatory.');
      return false;
    }

    // SRS Business Rule #3: start date cannot be after expected completion date
    if (new Date(formData.start_date) > new Date(formData.expected_completion_date)) {
      setError('Project start date cannot be after the expected completion date (SRS Rule #3).');
      return false;
    }

    // Validate team members
    for (let i = 0; i < teamMembers.length; i++) {
      const m = teamMembers[i];
      if (!m.full_name.trim() || !m.email.trim() || !m.phone.trim()) {
        setError(`Please fill in full name, email, and phone for team member #${i + 1}.`);
        return false;
      }
    }

    return true;
  };

  const handleProceedToReview = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsReviewStep(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    setError('');

    const leader = teamMembers.find(m => m.is_team_leader) || teamMembers[0];

    try {
      const res = await api.post('/projects/register', {
        ...formData,
        member_count: teamMembers.length,
        team_leader_name: leader.full_name,
        team_members: teamMembers
      });

      if (res.data.success) {
        localStorage.removeItem(draftKey);
        showToast(res.data.message);
        navigate('/student/my-projects');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error registering project. Please check fields.');
      setIsReviewStep(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Academic Project Registration Form</h2>
        {draftSaved && (
          <p className="mt-1 text-[11px] font-semibold text-emerald-600">Draft saved automatically</p>
        )}
        {/* <p className="text-xs text-slate-500">
          SRS v1.0 Section 3.2 - Submit technical project proposal and team composition for Manager review
        </p> */}
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center gap-2.5 font-medium">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Review Confirmation Step */}
      {isReviewStep ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Project Title</span>
                <span className="text-base font-bold text-slate-900">{formData.project_name}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Domain Category</span>
                  <span className="font-semibold text-slate-800">{formData.category}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Technology Stack</span>
                  <span className="font-semibold text-slate-800">{formData.technology}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Start Date</span>
                  <span className="font-semibold text-slate-800">{formData.start_date}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Completion Date</span>
                  <span className="font-semibold text-slate-800">{formData.expected_completion_date}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200/60">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Description</span>
                <p className="text-slate-700 mt-0.5 leading-relaxed">{formData.description}</p>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 text-xs mb-2">Registered Team Members ({teamMembers.length})</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teamMembers.map((m, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{m.full_name}</span>
                      {m.is_team_leader && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full">
                          Team Leader
                        </span>
                      )}
                    </div>
                    <p className="text-slate-500 font-mono text-[11px]">{m.email} • {m.phone}</p>
                    <p className="text-slate-400 text-[10px]">{m.college} • {m.department}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsReviewStep(false)}
              className="px-5 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition"
            >
              Modify Details
            </button>
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={submitting}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition flex items-center gap-2 disabled:opacity-70"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'Submitting Project...' : 'Confirm & Submit to Manager'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Project Input Form */
        <form onSubmit={handleProceedToReview} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 text-xs">
          {/* Section 1: Project Information */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
              <FolderKanban className="w-4 h-4 text-blue-600" />
              <span>Project Information </span>
            </h3>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Project Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="project_name"
                required
                value={formData.project_name}
                onChange={handleInputChange}
                placeholder="e.g. Smart Energy Management System"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Project Description / Abstract <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="description"
                rows="4"
                required
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Comprehensive technical summary describing problem statement, methodologies, and expected deliverables..."
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Project Category <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                >
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Technology / Domain <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="technology"
                  required
                  value={formData.technology}
                  onChange={handleInputChange}
                  placeholder="e.g. Node.js, Python, MQTT, ESP32, React"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  College / Institution Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="college"
                  required
                  value={formData.college}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Department <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="department"
                  required
                  value={formData.department}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Academic Year <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="academic_year"
                  required
                  value={formData.academic_year}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Project Start Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  name="start_date"
                  required
                  value={formData.start_date}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Expected Completion Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  name="expected_completion_date"
                  required
                  value={formData.expected_completion_date}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Dynamic Team Members Form (SRS Section 3.2) */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>Team Member Information </span>
                </h3>
                <p className="text-[11px] text-slate-400">
                   Entered team members count ({teamMembers.length}) must match the project record.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddMember}
                className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-bold transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Member</span>
              </button>
            </div>

            <div className="space-y-3">
              {teamMembers.map((member, index) => (
                <div key={index} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs">
                      Member #{index + 1} {member.is_team_leader ? '(Team Leader)' : ''}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="team_leader"
                          checked={member.is_team_leader}
                          onChange={() => handleSetLeader(index)}
                          className="w-4 h-4 text-blue-600"
                        />
                        <span className="text-[11px] font-semibold text-slate-700">Team Leader</span>
                      </label>

                      {teamMembers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(index)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                          title="Remove member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={member.full_name}
                        onChange={(e) => handleMemberChange(index, 'full_name', e.target.value)}
                        placeholder="e.g. Sneha Patel"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={member.email}
                        onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                        placeholder="sneha@college.edu"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Contact Phone <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={member.phone}
                        onChange={(e) => handleMemberChange(index, 'phone', e.target.value)}
                        placeholder="+91 98765 11111"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Additional Remarks */}
          <div className="pt-2">
            <label className="block font-semibold text-slate-700 mb-1">Additional Remarks (Optional)</label>
            <input
              type="text"
              name="additional_remarks"
              value={formData.additional_remarks}
              onChange={handleInputChange}
              placeholder="Any specific lab resources, hardware guides or supervisor requests..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 transition"
            >
              <span>Review Proposal Information</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
