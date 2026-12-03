import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { downloadTemplateFile } from '../../services/downloadTemplate';
import { useNotification } from '../../context/NotificationContext';
import { BookOpen, Download, FileText, CheckCircle2, Sparkles, Filter } from 'lucide-react';

export default function ResourceCenter() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { showToast } = useNotification();

  useEffect(() => {
    fetchTemplates();
  }, [filter]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/templates', {
        params: { category: filter !== 'all' ? filter : undefined }
      });
      if (res.data.success) {
        setTemplates(
          res.data.templates.filter(
            (template) => String(template.category || '').trim().toLowerCase() !== 'college format'
          )
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (templateId, format) => {
    try {
      await downloadTemplateFile(templateId, format);
    } catch (error) {
      console.error('Template download error:', error);
      showToast(error.message || 'Error downloading template.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm">
        <div className="max-w-2xl">
          <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider">
            Academic Repository
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
            Thesis & Research Paper Download Center
          </h2>
          {/* <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            SRS v1.0 Section 3.7 - Download verified thesis resources, college-specific project formats, and IEEE research paper templates in DOCX and PDF.
          </p> */}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold transition ${
            filter === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Resources ({templates.length})
        </button>
        <button
          onClick={() => setFilter('Thesis')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold transition ${
            filter === 'Thesis' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Thesis Section
        </button>
        <button
          onClick={() => setFilter('Research Paper')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold transition ${
            filter === 'Research Paper' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Research Paper Section
        </button>
        <button
          onClick={() => setFilter('General Format')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold transition ${
            filter === 'General Format' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          General Format
        </button>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400">Loading academic library...</div>
        ) : templates.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
            No templates found.
          </div>
        ) : (
          templates.map((tpl) => (
            <div key={tpl.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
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
                  <span className="text-emerald-600 font-medium">Verified Format</span>
                </div>
              </div>

              {/* Download Buttons in DOCX and PDF (SRS Page 8 Table) */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                {tpl.docx_storage_path && (
                  <button
                    type="button"
                    onClick={() => handleDownload(tpl.id, 'docx')}
                    className="flex-1 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download DOCX</span>
                  </button>
                )}
                {tpl.pdf_storage_path && (
                  <button
                    type="button"
                    onClick={() => handleDownload(tpl.id, 'pdf')}
                    className="flex-1 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
