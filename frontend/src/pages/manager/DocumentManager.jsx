import React, { useState, useEffect, useRef } from 'react';
import { renderAsync } from 'docx-preview';
import api from '../../services/api';
import { downloadProjectDocument, viewProjectDocument } from '../../services/downloadProjectDocument';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../../components/Modal';
import {
  FileText, Upload, Download, Trash2, Search,
  Filter, Eye, CheckCircle2, AlertCircle
} from 'lucide-react';

export default function DocumentManager() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [previewBlob, setPreviewBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const previewRequestId = useRef(0);
  const docxStylesRef = useRef(null);
  const docxBodyRef = useRef(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('SRS Document');
  const [description, setDescription] = useState('');
  const [version, setVersion] = useState('1.0');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const { showToast } = useNotification();

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchDocuments(selectedProjectId);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => window.URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (previewDocument?.file_type.toLowerCase() !== 'docx' ||
      !previewBlob || !docxBodyRef.current || !docxStylesRef.current) {
      return undefined;
    }

    const bodyContainer = docxBodyRef.current;
    const styleContainer = docxStylesRef.current;
    const renderBody = document.createElement('div');
    const renderStyles = document.createElement('div');
    let active = true;
    bodyContainer.replaceChildren(renderBody);
    styleContainer.replaceChildren(renderStyles);

    renderAsync(previewBlob, renderBody, renderStyles)
      .then(() => {
        if (active) {
          setLoadingPreview(false);
        }
      })
      .catch((error) => {
        if (!active) return;
        console.error('DOCX preview render error:', error);
        setPreviewError('Unable to display this DOCX document.');
        setLoadingPreview(false);
      });

    return () => {
      active = false;
      renderBody.remove();
      renderStyles.remove();
    };
  }, [previewDocument, previewBlob]);

  const fetchProjects = async () => {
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

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select a file to upload.', 'error');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('project_id', selectedProjectId);
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('description', description.trim());
    formData.append('version', version.trim());
    formData.append('file', file);

    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsUploadModalOpen(false);
        setTitle('');
        setDescription('');
        setFile(null);
        fetchDocuments(selectedProjectId);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error uploading document.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Delete this project document?')) return;
    try {
      const res = await api.delete(`/documents/${docId}`);
      if (res.data.success) {
        showToast('Document removed.');
        fetchDocuments(selectedProjectId);
      }
    } catch (err) {
      showToast('Error deleting document.', 'error');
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

  const handleView = async (doc) => {
    const requestId = ++previewRequestId.current;
    const fileType = doc.file_type.toLowerCase();
    setPreviewDocument(doc);
    setPreviewBlob(null);
    setPreviewUrl('');
    setPreviewError('');
    setLoadingPreview(true);

    if (!['pdf', 'docx', 'png', 'jpg', 'jpeg', 'webp'].includes(fileType)) {
      setLoadingPreview(false);
      return;
    }

    try {
      const blob = await viewProjectDocument(doc.id);
      if (requestId !== previewRequestId.current) return;

      if (fileType === 'docx') {
        setPreviewBlob(blob);
      } else {
        setPreviewUrl(window.URL.createObjectURL(blob));
        setLoadingPreview(false);
      }
    } catch (err) {
      if (requestId !== previewRequestId.current) return;
      console.error('Project document view error:', err);
      showToast(err.message || 'Error viewing project document.', 'error');
      setPreviewDocument(null);
      setLoadingPreview(false);
    }
  };

  const closePreview = () => {
    previewRequestId.current += 1;
    setPreviewDocument(null);
    setPreviewBlob(null);
    setPreviewUrl('');
    setPreviewError('');
  };

  const activeProject = projects.find(p => p.id === parseInt(selectedProjectId, 10));
  const previewFileType = previewDocument?.file_type.toLowerCase();
  const canPreviewInline = ['pdf', 'docx', 'png', 'jpg', 'jpeg', 'webp'].includes(previewFileType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Project Document Management</h2>
          {/* <p className="text-xs text-slate-500">
            SRS v1.0 Section 3.6 - Upload, organize, and manage project-specific academic documents
          </p> */}
        </div>
        <button
          onClick={() => setIsUploadModalOpen(true)}
          disabled={!selectedProjectId}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Project Document</span>
        </button>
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
                {p.project_code} - {p.project_name} ({p.college})
              </option>
            ))}
          </select>
        </div>

        {activeProject && (
          <div className="text-slate-500 text-xs">
            Submitter: <span className="font-semibold text-slate-800">{activeProject.submitter_name || activeProject.team_leader_name}</span>
          </div>
        )}
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {documents.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
            No documents uploaded for this project yet. Click "Upload Project Document" above.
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
                  {doc.description || 'No additional instructions.'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  {new Date(doc.uploaded_at).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleView(doc)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg text-xs font-semibold transition flex items-center gap-1 text-slate-700"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => handleDownload(doc)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg text-xs font-semibold transition flex items-center gap-1 text-slate-700"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Project Document (SRS Section 3.6)"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Document Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. System Requirements Specification (SRS) v1.0"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium"
              >
                <option value="Synopsis">Synopsis</option>
                <option value="SRS Document">SRS Document</option>
                <option value="Design Diagrams">Design Diagrams</option>
                <option value="Test Report">Test Report</option>
                <option value="Final Thesis Report">Final Thesis Report</option>
                <option value="Code Archive">Code Archive / ZIP</option>
                <option value="Presentation">Presentation / PPT</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Document Version</label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description / Instructions</label>
            <textarea
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Guidelines or notes for students regarding this document..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select File (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, ZIP, PNG, JPG, JPEG, WEBP) <span className="text-rose-500">*</span>
            </label>
            <input
              type="file"
              required
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition disabled:opacity-70"
            >
              {uploading ? 'Uploading...' : 'Save & Distribute to Students'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(previewDocument)}
        onClose={closePreview}
        title={previewDocument ? `View: ${previewDocument.title}` : 'View Project Document'}
        maxWidth="max-w-6xl"
      >
        <div className="relative min-h-[70vh]">
          {previewFileType === 'docx' && (
            <div className="h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-4">
              <div ref={docxStylesRef} />
              <div ref={docxBodyRef} />
            </div>
          )}

          {loadingPreview && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          )}

          {!loadingPreview && previewError && (
            <p role="alert" className="py-12 text-center text-sm text-rose-700">
              {previewError}
            </p>
          )}

          {!loadingPreview && !previewError && previewFileType === 'pdf' && previewUrl && (
            <iframe
              src={previewUrl}
              title={`Preview of ${previewDocument.title}`}
              className="w-full h-[70vh] rounded-xl border border-slate-200"
            />
          )}

          {!loadingPreview && !previewError &&
            ['png', 'jpg', 'jpeg', 'webp'].includes(previewFileType) && previewUrl && (
              <div className="flex h-[70vh] items-center justify-center overflow-auto rounded-xl bg-slate-100 p-4">
                <img
                  src={previewUrl}
                  alt={previewDocument.title}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}

          {!loadingPreview && !previewError && previewDocument && !canPreviewInline && (
            <p className="py-12 text-center text-sm text-slate-600">
              In-page preview is unavailable for this file type.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
