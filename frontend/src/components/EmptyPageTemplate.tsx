import React from 'react';
import { LucideIcon, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from './Card';

export interface DemoLink {
  label: string;
  path: string;
  icon: LucideIcon;
  color: string;
  onClick?: () => void;
}

interface EmptyPageTemplateProps {
  title?: string;
  demoLinks?: DemoLink[];
}

const EmptyPageTemplate: React.FC<EmptyPageTemplateProps> = ({ 
  title, 
  demoLinks
}) => {
  const navigate = useNavigate();

  // Default demo links to show users the robust parts of the application
  const defaultLinks: DemoLink[] = [
    { label: 'Vehicle Checks', path: '/checks', icon: ShieldCheck, color: 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100' },
  ];

  const linksToRender = demoLinks || defaultLinks;

  return (
    <div className="w-full h-full min-h-[500px] flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-500">
      <Card className="max-w-2xl w-full p-8 sm:p-10 flex flex-col items-center justify-center shadow-xl border-none bg-white relative overflow-hidden">
        
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-full -z-10 opacity-50" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-50 rounded-tr-full -z-10 opacity-50" />
        
        {/* Core Message */}
        <div className="text-center space-y-3 mb-10 w-full max-w-lg mx-auto">
          <h2 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight text-center w-full">
            {title ? title : "Under Development"}
          </h2>
        </div>

        {/* Demo Redirect Section */}
        <div className="w-full flex flex-col items-center gap-5 pt-6 border-t border-slate-100">
           <h3 className="text-xs font-medium text-slate-700 uppercase tracking-[0.2em] relative">
              <span className="bg-white px-4 relative z-10">For demo, visit available pages:</span>
              <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-slate-100 -z-0"></div>
           </h3>
           
           <div className="flex flex-wrap justify-center gap-3 w-full">
             {linksToRender.map((link, idx) => {
               const LinkIcon = link.icon;
               return (
                 <button
                   key={idx}
                   onClick={() => {
                     if (link.onClick) {
                       link.onClick();
                     } else {
                       navigate(link.path);
                     }
                   }}
                   className={`
                     flex items-center gap-2 px-5 py-3 rounded-xl border font-medium text-xs transition-all duration-300 shadow-sm
                     hover:-translate-y-0.5 hover:shadow-md active:scale-95
                     ${link.color}
                   `}
                 >
                   <LinkIcon size={16} strokeWidth={2.5} />
                   {link.label}
                 </button>
               );
             })}
           </div>
        </div>

      </Card>
    </div>
  );
};

export default EmptyPageTemplate;
