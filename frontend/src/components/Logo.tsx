import { Shield } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = '', iconOnly = false }) => {
  const { logoUrl } = useSettings();

  if (logoUrl) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img 
          src={logoUrl} 
          alt="Portal Logo" 
          className={`${iconOnly ? 'w-10 h-10' : 'h-10 w-auto'} object-contain transition-all duration-300`}
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200/50 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3">
          <Shield className="text-white w-5 h-5" />
        </div>
        <div className="absolute -inset-1 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity" />
      </div>
      {!iconOnly && (
        <span className="text-2xl font-extrabold tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-purple-700">
            PROLIUS
          </span>
        </span>
      )}
    </div>
  );
};

export default Logo;
