import React from 'react';

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

const SettingsSection: React.FC<SettingsSectionProps> = ({ title, description, children, action }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-3">
      <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50 flex items-center justify-between">
        <div>
          <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">
            {title}
          </h3>
          {description && (
            <p className="text-slate-500 text-[10px] mt-0.5">{description}</p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};

export default SettingsSection;
