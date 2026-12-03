import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { Search, Filter, Eye, FolderKanban, Users, Calendar } from 'lucide-react';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchProjects();
  }, [status, category]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects', {
        params: {
          status: status !== 'all' ? status : undefined,
          category: category !== 'all' ? category : undefined,
          search: search || undefined
        }
      });
      if (res.data.success) {
        setProjects(res.data.projects);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProjects();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">All Academic Projects</h2>
          <p className="text-xs text-slate-500">
            {/* SRS v1.0 Section 2.1 - Complete repository of academic and technical student submissions */}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <form onSubmit={handleSearchSubmit} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by code, title, technology, or college..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="In Progress">In Progress</option>
            <option value="Changes Requested">Changes Requested</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Domains</option>
            <option value="Artificial Intelligence">AI / ML</option>
            <option value="IoT & Embedded Systems">IoT / Embedded</option>
            <option value="Web Development">Web Development</option>
            <option value="Mobile Application">Mobile Application</option>
            <option value="Cloud Computing">Cloud Computing</option>
            <option value="Cyber Security">Cyber Security</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            Search
          </button>
        </div>
      </form>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-400">No projects found.</div>
        ) : (
          projects.map((proj) => (
            <div key={proj.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                    {proj.project_code}
                  </span>
                  <StatusBadge status={proj.approval_status} />
                </div>

                <h3 className="font-bold text-slate-800 text-sm line-clamp-1 mt-1">
                  {proj.project_name}
                </h3>
                <p className="text-slate-500 text-xs line-clamp-2 mt-1 leading-relaxed">
                  {proj.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Domain:</span>
                    <span className="font-medium text-slate-800">{proj.category}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">College:</span>
                    <span className="font-medium text-slate-800 truncate max-w-[160px]">{proj.college}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Team Leader:</span>
                    <span className="font-medium text-slate-800">{proj.submitter_name || proj.team_leader_name}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <ProgressBar percentage={proj.progress_percentage} stage={proj.current_stage} />
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-[11px] text-slate-500">
                  Fee: <span className="font-bold text-slate-800">₹{parseFloat(proj.total_fees).toLocaleString('en-IN')}</span>
                </div>
                <Link
                  to={`/manager/projects/${proj.id}`}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Manage</span>
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
