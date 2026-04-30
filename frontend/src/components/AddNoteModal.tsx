import React, { useState, useEffect } from 'react';
import { X, Plus, Edit2, Calendar, Upload, Trash2, FileText, Loader2, Check, Settings } from 'lucide-react';
import { api } from '../utils/api';
import DatePicker from './DatePicker';

interface AddNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const AddNoteModal: React.FC<AddNoteModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showAddType, setShowAddType] = useState(false);
  const [showTypeList, setShowTypeList] = useState(false);
  const [noteTypes, setNoteTypes] = useState<string[]>(['General', 'Maintenance', 'Compliance']);
  const [newTypeName, setNewTypeName] = useState('');
  
  const [form, setForm] = useState({
    type: '',
    date: new Date().toISOString().split('T')[0],
    note: '',
    visibility: 'Public',
    assignTo: 'None',
  });
  const [attachments, setAttachments] = useState<any[]>([]);

  // Fetch note types on mount
  useEffect(() => {
    if (isOpen) {
      api.get('/note-types').then(res => {
        const data = res.data || res;
        if (Array.isArray(data)) setNoteTypes(data.map((t: any) => t.name || t));
      }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    setIsUploading(true);
    try {
      const uploaded = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fd = new FormData();
        fd.append('file', file);
        try {
           const res = await api.post('/upload/file', fd);
           uploaded.push({ 
             id: res.id || Math.random().toString(36).substr(2, 9),
             name: file.name, 
             size: (file.size / 1024).toFixed(2) + ' KB',
             url: res.url,
             uploadedBy: 'System User',
             date: new Date().toLocaleDateString('en-GB')
           });
        } catch {
           uploaded.push({ 
             id: Math.random().toString(36).substr(2, 9),
             name: file.name, 
             size: (file.size / 1024).toFixed(2) + ' KB',
             url: '#',
             uploadedBy: 'System User',
             date: new Date().toLocaleDateString('en-GB')
           });
        }
      }
      setAttachments(prev => [...prev, ...uploaded]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddType = async () => {
    if (!newTypeName.trim()) return;
    try {
      await api.post('/note-types', { name: newTypeName });
      setNoteTypes(prev => [...prev, newTypeName]);
      setForm(prev => ({ ...prev, type: newTypeName }));
      setNewTypeName('');
      setShowAddType(false);
    } catch {
      setNoteTypes(prev => [...prev, newTypeName]);
      setForm(prev => ({ ...prev, type: newTypeName }));
      setNewTypeName('');
      setShowAddType(false);
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.post('/notes', { ...form, attachments });
      onSuccess?.();
      onClose();
    } catch (err) {
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const inputCls = "w-full px-3 py-2 bg-white border border-slate-200 rounded text-[13px] font-normal text-slate-700 outline-none focus:border-blue-400 transition-all";
  const labelCls = "w-32 shrink-0 text-[13px] font-normal text-slate-600 text-right pr-4";

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[2000] flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-2xl rounded shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col">
          
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50/50">
            <h3 className="text-[14px] font-normal text-slate-800">Add Note</h3>
            <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded transition-all text-slate-400"><X size={18} /></button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto max-h-[75vh] flex flex-col gap-5">
            
            {/* Type */}
            <div className="flex items-center gap-2">
              <label className={labelCls}>Type*:</label>
              <div className="flex-1 flex gap-1">
                <select name="type" value={form.type} onChange={handleChange} className={inputCls}>
                  <option value="">Select</option>
                  {noteTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <button 
                  onClick={() => setShowAddType(true)}
                  className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-all"
                >
                  <Plus size={16} />
                </button>
                <button 
                  onClick={() => setShowTypeList(true)}
                  className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-all"
                >
                  <Edit2 size={16} />
                </button>
              </div>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2">
              <label className={labelCls}>Date*:</label>
              <div className="flex-1">
                <DatePicker 
                  value={form.date} 
                  onChange={(name, val) => setForm(prev => ({ ...prev, date: val || '' }))}
                  placeholder="Select date"
                />
              </div>
            </div>

            {/* Note */}
            <div className="flex items-start gap-2">
              <label className={`${labelCls} mt-2`}>Note*:</label>
              <textarea 
                name="note" 
                value={form.note} 
                onChange={handleChange} 
                placeholder="Enter note"
                className={`${inputCls} min-h-[100px] resize-none`}
              />
            </div>

            {/* Visibility */}
            <div className="flex items-center gap-2">
              <label className={labelCls}>Visibility*:</label>
              <div className="flex items-center gap-6">
                {['Public', 'Private'].map(v => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer group">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${form.visibility === v ? 'border-blue-500' : 'border-slate-300'}`}>
                      {form.visibility === v && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                    </div>
                    <input type="radio" name="visibility" value={v} checked={form.visibility === v} onChange={handleChange} className="hidden" />
                    <span className="text-[13px] text-slate-700">{v}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Assign note to */}
            <div className="flex items-center gap-2">
              <label className={labelCls}>Assign note to*:</label>
              <div className="flex items-center gap-6">
                {['None', 'Vehicle', 'Asset'].map(v => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer group">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${form.assignTo === v ? 'border-blue-500' : 'border-slate-300'}`}>
                      {form.assignTo === v && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                    </div>
                    <input type="radio" name="assignTo" value={v} checked={form.assignTo === v} onChange={handleChange} className="hidden" />
                    <span className="text-[13px] text-slate-700">{v}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Attachment */}
            <div className="flex items-center gap-2">
              <label className={labelCls}>Attachment:</label>
              <label className="px-4 py-2 bg-blue-600 text-white rounded text-[13px] font-normal cursor-pointer hover:bg-blue-700 transition-all flex items-center gap-2">
                <Plus size={16} /> Add
                <input type="file" multiple className="hidden" onChange={handleFileUpload} disabled={isUploading} />
              </label>
            </div>
            <p className="text-[11px] text-slate-400 text-center -mt-3">(*gif, *jpg, *jpeg, *png, *.doc, *.docx, *.xls, *.xlsx, *.csv, *.pdf)</p>

            {/* Attachment Table */}
            <div className="border border-slate-200 rounded overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-[12px] font-normal text-slate-600">Preview</th>
                    <th className="px-3 py-2 text-[12px] font-normal text-slate-600">Document Name</th>
                    <th className="px-3 py-2 text-[12px] font-normal text-slate-600 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isUploading && (
                    <tr>
                      <td colSpan={3} className="px-3 py-4 text-center">
                        <Loader2 size={20} className="animate-spin text-blue-500 mx-auto" />
                      </td>
                    </tr>
                  )}
                  {attachments.length === 0 && !isUploading ? (
                    <tr>
                      <td colSpan={3} className="px-3 py-6 text-center text-[12px] text-slate-300">No attachments</td>
                    </tr>
                  ) : (
                    attachments.map(att => (
                      <tr key={att.id} className="border-t border-slate-100 group">
                        <td className="px-3 py-2"><FileText size={16} className="text-blue-400" /></td>
                        <td className="px-3 py-2">
                          <div className="flex flex-col">
                            <span className="text-[12px] text-slate-700">{att.name}</span>
                            <span className="text-[10px] text-slate-400">{att.size}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button onClick={() => removeAttachment(att.id)} className="p-1 text-slate-300 hover:text-rose-500 transition-all">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="flex border-t border-slate-200">
            <button 
              onClick={onClose} 
              className="flex-1 px-6 py-4 text-[14px] font-normal text-slate-700 hover:bg-slate-50 transition-all border-r border-slate-200"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 px-6 py-4 text-[14px] font-normal bg-blue-600 text-white hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
            >
              {isSaving && <Loader2 size={16} className="animate-spin" />}
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Add Note Type Modal */}
      {showAddType && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[2100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50/50">
              <h3 className="text-[14px] font-normal text-slate-800">Add Note Type</h3>
              <button onClick={() => setShowAddType(false)} className="p-1 hover:bg-slate-200 rounded transition-all text-slate-400"><X size={18} /></button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4">
                <label className="text-[13px] font-normal text-slate-600 whitespace-nowrap">Type*:</label>
                <input 
                  type="text" 
                  value={newTypeName} 
                  onChange={(e) => setNewTypeName(e.target.value)}
                  className={inputCls} 
                  placeholder="Enter type name"
                />
              </div>
            </div>
            <div className="flex border-t border-slate-200">
              <button onClick={() => setShowAddType(false)} className="flex-1 px-6 py-3 text-[14px] font-normal text-slate-700 hover:bg-slate-50 transition-all border-r border-slate-200">Cancel</button>
              <button onClick={handleAddType} className="flex-1 px-6 py-3 text-[14px] font-normal bg-blue-600 text-white hover:bg-blue-700 transition-all">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* All Note Types Modal */}
      {showTypeList && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[2100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50/50">
              <h3 className="text-[14px] font-normal text-slate-800">All Note Types</h3>
              <button onClick={() => setShowTypeList(false)} className="p-1 hover:bg-slate-200 rounded transition-all text-slate-400"><X size={18} /></button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-[12px] font-normal text-slate-600">Type Name</th>
                    <th className="px-3 py-2 text-[12px] font-normal text-slate-600 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {noteTypes.map((t, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="px-3 py-2 text-[13px] text-slate-700">{t}</td>
                      <td className="px-3 py-2 text-right">
                        <button className="p-1 text-slate-400 hover:text-blue-600 transition-all"><Settings size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-200 text-right">
              <button onClick={() => setShowTypeList(false)} className="px-6 py-2 text-[13px] font-normal bg-blue-600 text-white rounded hover:bg-blue-700 transition-all">Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AddNoteModal;
