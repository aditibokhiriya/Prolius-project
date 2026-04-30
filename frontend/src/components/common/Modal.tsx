import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
  headerBg?: string;
  textColor?: string;
}

const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  subtitle, 
  children, 
  footer,
  maxWidth = "max-w-md",
  headerBg = "bg-transparent",
  textColor = "text-slate-900"
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/5 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${maxWidth} overflow-hidden animate-in slide-in-from-bottom-8 duration-300 flex flex-col`}>
        {/* Header */}
        <div className={`px-8 py-6 flex items-center justify-between ${headerBg}`}>
          <div>
            <h2 className={`text-xl font-medium tracking-tight ${textColor}`}>{title}</h2>
            {subtitle && (
              <p className={`text-[11px] font-medium uppercase mt-1 tracking-widest ${headerBg === 'bg-white' ? 'text-blue-600' : 'text-slate-500'}`}>
                {subtitle}
              </p>
            )}
          </div>
          <button 
            onClick={onClose}
            className={`p-2.5 rounded-xl transition-all active:scale-90 ${headerBg === 'bg-white' ? 'text-slate-700 hover:bg-slate-50 hover:text-slate-900' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="px-8 py-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-8 py-6 bg-white flex justify-end gap-3 border-t border-slate-50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
