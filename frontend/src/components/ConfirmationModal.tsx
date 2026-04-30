
import React from 'react';
import { X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmation",
  message = "Are you sure you would like to reset the columns to the default view on this page?",
  confirmText = "Yes",
  cancelText = "Cancel"
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/5 backdrop-blur-[1px] animate-in fade-in duration-200">
      <div 
        className="bg-white w-[500px] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white">
          <h2 className="text-[13px] font-normal text-slate-800 tracking-tight">{title}</h2>
          <button 
            onClick={onClose}
            className="text-indigo-500 hover:text-indigo-700 hover:bg-slate-100 p-1 rounded-md transition-colors"
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-4 pt-1">
          <p className="text-[12px] text-slate-700 font-normal">
            {message}
          </p>
        </div>

        {/* Footer actions */}
        <div className="flex border-t border-slate-200">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest text-slate-700 bg-white hover:bg-slate-50 transition-colors border-r border-slate-200"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
