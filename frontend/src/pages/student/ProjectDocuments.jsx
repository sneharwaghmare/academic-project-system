import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import { downloadProjectDocument } from '../../services/downloadProjectDocument';
import { useNotification } from '../../context/NotificationContext';
import { FileText, Download, FolderKanban, ShieldCheck } from 'lucide-react';

export default function ProjectDocuments() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submissionTitle, setSubmissionTitle] = useState('');
  const [submissionDescription, setSubmissionDescription] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const submissionFileInput = useRef(null);
  const { showToast } = useNotification();

  useEffect(() => {
    fetchMyProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchDocuments(selectedProjectId);
    }
  }, [selectedProjectId]);

  const fetchMyProjects = async () => {
    try {
      const res = await api.get('/projects');
      if (res.data.success && res.data.projects.length > 0) {
        setProjects(res.data.projects);
        setSelectedProjectId(res.data.projects[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async (projId) => {
    try {
      const res = await api.get(`/documents/project/${projId}`);
      if (res.data.success) {
        setDocuments(res.data.documents);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = async (doc) => {
    try {
      await downloadProjectDocument(doc.id, `${doc.title}.${doc.file_type.toLowerCase()}`);
    } catch (err) {
      console.error('Project document download error:', err);
      showToast(err.message || 'Error downloading project document.', 'error');
    }
  };

  const handleDocumentSubmit = async (event) => {
    event.preventDefault();

    if (!selectedProjectId || !submissionTitle.trim() || !submissionFile) {
      showToast('Enter a document title and select a file.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('project_id', selectedProjectId);
    formData.append('title', submissionTitle.trim());
    formData.append('description', submissionDescription.trim());
    formData.append('file', submissionFile);

    setSubmitting(true);
    try {
      const res = await api.post('/documents/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast(res.data.message);
        setSubmissionTitle('');
        setSubmissionDescription('');
        setSubmissionFile(null);
        if (submissionFileInput.current) {
          submissionFileInput.current.value = '';
        }
        await fetchDocuments(selectedProjectId);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error submitting project document.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Project Documents & Deliverables</h2>
        {/* <p className="text-xs text-slate-500">
          SRS v1.0 Section 3.6 - Access manager-approved synopsis, SRS specifications, diagrams, and evaluation sheets
        </p> */}
      </div>

      {/* Project Selector Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="w-full sm:w-auto flex items-center gap-2">
          <span className="font-semibold text-slate-700 shrink-0">Selected Project:</span>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full sm:w-96 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.project_code} - {p.project_name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-slate-400 text-xs">
          Confidential: Assigned project members only 
        </span>
      </div>

      <form
        onSubmit={handleDocumentSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div>
          <h3 className="text-sm font-bold text-slate-800">Send a Document to Your Project Manager</h3>
          <p className="mt-1 text-xs text-slate-500">
            Your submission will be added to the manager’s project documents.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Document Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={submissionTitle}
              onChange={(event) => setSubmissionTitle(event.target.value)}
              placeholder="Enter a title for your document"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Select File <span className="text-rose-500">*</span>
            </label>
            <input
              ref={submissionFileInput}
              type="file"
              required
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              onChange={(event) => setSubmissionFile(event.target.files[0] || null)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Description (optional)</label>
          <textarea
            rows="2"
            value={submissionDescription}
            onChange={(event) => setSubmissionDescription(event.target.value)}
            placeholder="Add a note for your project manager"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!selectedProjectId || submitting}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send to Project Manager'}
          </button>
        </div>
      </form>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {documents.length === 0 ? (
          <div className="col-span-full p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
            No documents released for this project yet. Your Project Manager will upload approved materials here.
          </div>
        ) : (
          documents.map((doc) => (
            <div key={doc.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-md uppercase border border-blue-100">
                    {doc.file_type}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">v{doc.version}</span>
                </div>

                <h3 className="font-bold text-slate-800 text-sm line-clamp-1">{doc.title}</h3>
                <span className="text-[11px] font-medium text-slate-500 block mt-0.5">{doc.category}</span>
                <p className="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                  {doc.description || 'Official project document release.'}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>{new Date(doc.uploaded_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={() => handleDownload(doc)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Document</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
