import React, { useState, useRef } from 'react';
import { Search, FileText, Plus, X, Trash2 } from 'lucide-react';
import { api } from '../../utils/api';
import { df } from './AssetDetailsHelpers';

interface DocumentsTabProps {
  asset: any;
  documents: any[];
  load: () => Promise<void>;
  assetId: string;
}

const DocumentsTab: React.FC<DocumentsTabProps> = ({ asset, documents, load, assetId }) => {
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [docSectionFilter, setDocSectionFilter] = useState('All');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [selectedDocFile, setSelectedDocFile] = useState<File | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [previewFileUrl, setPreviewFileUrl] = useState('');
  const [previewFileName, setPreviewFileName] = useState('');
  const docFileInputRef = useRef<HTMLInputElement>(null);

  const handleDocUpload = async () => {
    if (!selectedDocFile) return;
    setUploadingDoc(true);
    try {
        const fd = new FormData();
        fd.append('file', selectedDocFile);
        const res = await api.post('/upload/file', fd);
        const fileUrl = res.url || '';
        const fileSize = selectedDocFile.size < 1024
            ? `${selectedDocFile.size} B`
            : selectedDocFile.size < 1024 * 1024
            ? `${(selectedDocFile.size / 1024).toFixed(2)} KB`
            : `${(selectedDocFile.size / (1024 * 1024)).toFixed(2)} MB`;
        await api.post('/asset-documents', {
            assetId: assetId,
            assetNumber: asset?.assetNumber,
            documentName: selectedDocFile.name,
            section: 'General',
            fileUrl,
            fileSize,
            uploadedBy: 'System User',
        });
        await load();
        setSelectedDocFile(null);
        setShowAddDocModal(false);
    } catch (err) { console.error(err); }
    finally { setUploadingDoc(false); }
  };

  return (
    <div className="animate-in fade-in transition-all">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-200 flex-wrap">
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
              <input type="text" placeholder="Search document..." value={docSearchQuery} onChange={e => setDocSearchQuery(e.target.value)}
                  className="px-3 py-2 text-[13px] outline-none w-[180px]" />
              <div className="px-2.5 py-2 bg-indigo-600 text-white"><Search size={14} /></div>
          </div>
          <select value={docSectionFilter} onChange={e => setDocSectionFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded text-[12px] outline-none bg-white">
              <option value="All">All sections</option>
              <option value="General">General</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Legal">Legal</option>
          </select>
          <button onClick={() => setShowAddDocModal(true)}
              className="ml-auto h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm">
              <Plus size={13} /> Add document
          </button>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <table className="vd-table">
          <thead>
              <tr>
                  {['Document', 'Section', 'Size', 'Uploaded By', 'Date Uploaded', 'Actions'].map(h => (
                      <th key={h}>{h}</th>
                  ))}
              </tr>
          </thead>          <tbody className="divide-y divide-slate-100">
              {documents
                  .filter(d => (!docSearchQuery || d.documentName?.toLowerCase().includes(docSearchQuery.toLowerCase())))
                  .filter(d => (docSectionFilter === 'All' || d.section === docSectionFilter))
                  .map((d, i) => (
                  <tr key={i} className={`hover:bg-slate-50 group transition-colors ${i % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'}`}>
                      <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 flex items-center justify-center text-slate-400 group-hover:text-blue-600 cursor-pointer shrink-0" 
                                  onClick={() => { if(d.fileUrl?.toLowerCase().endsWith('.pdf')) { setPreviewFileUrl(d.fileUrl); setPreviewFileName(d.documentName); setShowPdfPreview(true); } }}>
                                  <FileText size={20} />
                              </div>
                              <button onClick={() => { if(d.fileUrl?.toLowerCase().endsWith('.pdf')) { setPreviewFileUrl(d.fileUrl); setPreviewFileName(d.documentName); setShowPdfPreview(true); } else if(d.fileUrl) window.open(d.fileUrl, '_blank'); }} 
                                  className="text-sm font-bold text-blue-600 hover:underline truncate max-w-[200px]">{d.documentName}</button>
                          </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{d.section || 'General'}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{d.fileSize || '0.00 KB'}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{d.uploadedBy || 'System User'}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{df(d.createdAt)}</td>
                      <td className="px-6 py-4">
                          <button onClick={async () => { if(confirm('Delete document?')) { await api.delete(`/asset-documents/${d._id}`); load(); }}} className="text-slate-300 hover:text-red-500 transition-colors">
                              <Trash2 size={16} />
                          </button>
                      </td>
                  </tr>
              ))}
              {documents.filter(d => (!docSearchQuery || d.documentName?.toLowerCase().includes(docSearchQuery.toLowerCase()))).filter(d => (docSectionFilter === 'All' || d.section === docSectionFilter)).length === 0 && (
                  <tr><td colSpan={7} className="px-6 py-20 text-center text-slate-400 text-sm font-medium">No documents found for this asset.</td></tr>
              )}
          </tbody>
      </table>
      </div>
      {showAddDocModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] flex items-center justify-center p-6" onClick={() => setShowAddDocModal(false)}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                    <h3 className="text-[15px] font-semibold text-slate-800">Upload Document</h3>
                    <button onClick={() => setShowAddDocModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
                </div>
                <div className="p-8 flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                        <label className="text-[13px] text-slate-600 font-medium">Select File:</label>
                        <input ref={docFileInputRef} type="file" className="hidden" onChange={e => setSelectedDocFile(e.target.files?.[0])} />
                        <div onClick={() => docFileInputRef.current?.click()} className="border-2 border-dashed border-slate-200 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all">
                            <Plus size={24} className="text-slate-300 mb-2" />
                            <span className="text-[13px] text-slate-500">{selectedDocFile ? selectedDocFile.name : 'Click to select file'}</span>
                        </div>
                    </div>
                    <div className="flex gap-3 mt-6">
                        <button type="button" onClick={() => setShowAddDocModal(false)} className="flex-1 py-3 text-[14px] font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-all">Cancel</button>
                        <button type="button" onClick={handleDocUpload} disabled={uploadingDoc || !selectedDocFile} className="flex-1 py-3 text-[14px] font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50">
                            {uploadingDoc ? 'Uploading...' : 'Upload'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}

      {showPdfPreview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[300] flex flex-col" onClick={() => setShowPdfPreview(false)}>
            <div className="flex items-center justify-between px-6 py-4 bg-white/10 text-white">
                <span className="text-[15px] font-semibold">{previewFileName}</span>
                <button onClick={() => setShowPdfPreview(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><X size={24}/></button>
            </div>
            <div className="flex-1 p-8 overflow-hidden flex justify-center" onClick={e => e.stopPropagation()}>
                <iframe src={previewFileUrl} className="w-full max-w-5xl h-full rounded-xl shadow-2xl bg-white border-none" title="PDF Preview" />
            </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsTab;
