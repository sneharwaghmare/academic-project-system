import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { downloadTemplateFile } from '../../services/downloadTemplate';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../../components/Modal';
import {
  BookOpen, Download, Plus, Trash2, FileText,
  CheckCircle2, Sparkles, Filter
} from 'lucide-react';

export default function TemplateManager() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Thesis');
  const [description, setDescription] = useState('');
  const [version, setVersion] = useState('1.0');
  const [fileSize, setFileSize] = useState('1.2 MB');
  const [docxFile, setDocxFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useNotification();

  useEffect(() => {
    fetchTemplates();
  }, [categoryFilter]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/templates', {
        params: { category: categoryFilter !== 'all' ? categoryFilter : undefined }
      });
      if (res.data.success) {
        setTemplates(res.data.templates);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTemplate = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('category', category);
    formData.append('description', description.trim());
    formData.append('version', version.trim());
    formData.append('file_size', fileSize);
    if (docxFile) formData.append('docx_file', docxFile);
    if (pdfFile) formData.append('pdf_file', pdfFile);

    try {
      const res = await api.post('/templates/save', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast(res.data.message);
        setIsAddModalOpen(false);
        setTitle('');
        setDescription('');
        setDocxFile(null);
        setPdfFile(null);
        fetchTemplates();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving template.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      const res = await api.delete(`/templates/${id}`);
      if (res.data.success) {
        showToast('Template deleted.');
        fetchTemplates();
      }
    } catch (err) {
      showToast('Error deleting template.', 'error');
    }
  };

  const handleDownload = async (templateId, format) => {
    try {
      await downloadTemplateFile(templateId, format);
    } catch (err) {
      console.error('Template download error:', err);
      showToast(err.message || 'Error downloading template.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">
            Academic Resource & College Format Center (Manager Desk)
          </h2>
          {/* <p className="text-xs text-slate-500">
            SRS v1.0 Section 3.7 - Centralized academic resource library for thesis, research paper, and college formats
          </p> */}
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Academic Template</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition ${
            categoryFilter === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Templates ({templates.length})
        </button>
        <button
          onClick={() => setCategoryFilter('Thesis')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition ${
            categoryFilter === 'Thesis' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Thesis Section
        </button>
        <button
          onClick={() => setCategoryFilter('Research Paper')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition ${
            categoryFilter === 'Research Paper' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Research Paper Section
        </button>
        <button
          onClick={() => setCategoryFilter('College Format')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition ${
            categoryFilter === 'College Format' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          College Formats
        </button>
        <button
          onClick={() => setCategoryFilter('General Format')}
          className={`px-3 py-1.5 rounded-xl font-semibold transition ${
            categoryFilter === 'General Format' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          General Format
        </button>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400">Loading academic templates...</div>
        ) : templates.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
            No templates in this category.
          </div>
        ) : (
          templates.map((tpl) => (
            <div key={tpl.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    tpl.category === 'Thesis'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : tpl.category === 'College Format'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : tpl.category === 'General Format'
                          ? 'bg-slate-100 text-slate-700 border border-slate-300'
                          : 'bg-purple-50 text-purple-700 border border-purple-200'
                  }`}>
                    {tpl.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">v{tpl.version}</span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{tpl.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                  {tpl.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Size: {tpl.file_size}</span>
                  <span>Uploaded: {new Date(tpl.uploaded_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Action Buttons: Download DOCX / PDF / Delete */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {tpl.docx_storage_path && (
                    <button
                      type="button"
                      onClick={() => handleDownload(tpl.id, 'docx')}
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[11px] font-bold transition flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" /> DOCX
                    </button>
                  )}
                  {tpl.pdf_storage_path && (
                    <button
                      type="button"
                      onClick={() => handleDownload(tpl.id, 'pdf')}
                      className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[11px] font-bold transition flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" /> PDF
                    </button>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(tpl.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Template Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Upload Academic Template"
      >
        <form onSubmit={handleAddTemplate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Template Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. IEEE Conference Paper Template"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category <span className="text-rose-500">*</span></label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium"
              >
                <option value="Thesis">Thesis Section</option>
                <option value="Research Paper">Research Paper Section</option>
                <option value="College Format">College Format Section</option>
                <option value="General Format">General Format Section</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Version</label>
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
            <label className="block font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description of formatting rules and target use case..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">DOCX Template File</label>
              <input
                type="file"
                accept=".docx,.doc"
                onChange={(e) => setDocxFile(e.target.files[0])}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">PDF Template File</label>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setPdfFile(e.target.files[0])}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition disabled:opacity-70"
            >
              {submitting ? 'Saving...' : 'Publish Academic Resource'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
