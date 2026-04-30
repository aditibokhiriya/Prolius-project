import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="mt-auto py-6 text-center bg-white border-t border-slate-50">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-slate-800 tracking-tight">
          Prolius <span className="text-indigo-600 font-extrabold px-1">|</span> Fleet Intelligence
        </p>
        <p className="text-[11px] font-medium text-slate-700 uppercase tracking-widest">
            © {new Date().getFullYear()} Prolius. All Rights Reserved. &bull; <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a> &bull; <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
