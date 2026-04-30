import React from 'react';

interface FormContainerProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  onSubmit: (e: React.FormEvent) => void;
  className?: string;
}

const FormContainer: React.FC<FormContainerProps> = ({
  children,
  title,
  subtitle,
  onSubmit,
  className = '',
}) => {
  return (
    <div className={`w-full max-w-md mx-auto bg-white/70 backdrop-blur-md rounded-xl shadow-2xl overflow-hidden border border-white/40 shadow-indigo-200/50 ${className}`}>
      <div className="p-8 sm:p-12">
        {(title || subtitle) && (
          <div className="mb-10 text-center animate-in fade-in slide-in-from-top-4 duration-500">
            {title && <h2 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">{title}</h2>}
            {subtitle && <p className="text-black font-medium">{subtitle}</p>}
          </div>
        )}
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          {children}
        </form>
      </div>
    </div>
  );
};

export default FormContainer;
