import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './Button';

interface GenericEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: any;
  onSave: (updatedItem: any) => Promise<void>;
  title?: string;
}

const GenericEditModal: React.FC<GenericEditModalProps> = ({ isOpen, onClose, item, onSave, title = "Edit Item" }) => {
  const [formData, setFormData] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (item && isOpen) {
      // Filter out system fields or complex objects like _raw that might crash the UI
      const initialData: any = {};
      Object.keys(item).forEach(key => {
        if (!['_id', 'id', '__v', 'createdAt', 'updatedAt', '_raw'].includes(key) && item[key] !== null && typeof item[key] !== 'object') {
          initialData[key] = item[key];
        }
      });
      setFormData(initialData);
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const handleChange = (key: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      console.error("Save failed", err);
      alert('Failed to save changes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-medium text-slate-800">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>
        
        <div className="px-6 py-4 overflow-y-auto flex-1">
          <form id="generic-edit-form" onSubmit={handleSubmit} className="space-y-4">
            {Object.keys(formData).map(key => (
              <div key={key}>
                <label className="block text-sm font-semibold text-black mb-1.5 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <input
                  type={typeof formData[key] === 'number' ? 'number' : 'text'}
                  value={formData[key] || ''}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-slate-700 font-medium"
                />
              </div>
            ))}
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GenericEditModal;
