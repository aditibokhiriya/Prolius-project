import React from 'react';

interface LoginShowcasePanelProps {
  logoUrl?: string;
}

const LoginShowcasePanel: React.FC<LoginShowcasePanelProps> = ({ logoUrl }) => {
  return (
    <div className="hidden lg:flex relative items-center justify-center bg-[#001f43] overflow-hidden">
      <div className="absolute -top-20 -right-20 w-72 h-72 border-[24px] border-[#123763] rounded-full opacity-45" />
      <div className="absolute -bottom-16 -left-16 w-64 h-64 border-[18px] border-[#123763] rounded-full opacity-40" />

      <div className="relative z-10 w-full max-w-[560px] px-8">
        <div className="flex items-center justify-center mb-8">
          {logoUrl ? (
            <img src={logoUrl} alt="Prolius" className="h-12 w-auto object-contain brightness-0 invert" />
          ) : (
            <span className="text-[52px] font-semibold text-white">Prolius</span>
          )}
        </div>

        <div className="rounded-2xl bg-white/95 p-3 shadow-2xl">
          <div className="h-[335px] rounded-xl bg-gradient-to-br from-slate-100 via-[#d7e7f8] to-slate-100 relative overflow-hidden">
            <div className="absolute inset-0 opacity-80 bg-[radial-gradient(circle_at_20%_35%,#c9e2ff_0%,transparent_44%),radial-gradient(circle_at_76%_58%,#ffe4d6_0%,transparent_42%)]" />
            <div className="absolute top-3 left-3 right-3 h-12 bg-white border border-slate-200 rounded-lg flex items-center px-3">
              <div className="w-2 h-2 rounded-full bg-rose-400 mr-1" />
              <div className="w-2 h-2 rounded-full bg-amber-400 mr-1" />
              <div className="w-2 h-2 rounded-full bg-emerald-400 mr-3" />
              <div className="h-2 w-24 bg-slate-200 rounded" />
            </div>
            <div className="absolute inset-x-12 top-20 bottom-10 border-[3px] border-[#ea7f47] rounded-[36px]" />
            <div className="absolute top-1/2 left-7 -translate-y-1/2 w-24 h-44 bg-white border border-slate-200 rounded-2xl shadow" />
            <div className="absolute top-1/2 right-7 -translate-y-1/2 w-24 h-44 bg-white border border-slate-200 rounded-2xl shadow" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginShowcasePanel;
