import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface LoginFormPanelProps {
  logoUrl?: string;
  usernameOrEmail: string;
  password: string;
  rememberMe: boolean;
  errors: Record<string, string>;
  status: 'idle' | 'loading' | 'success' | 'error';
  message: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const LoginFormPanel: React.FC<LoginFormPanelProps> = ({
  logoUrl,
  usernameOrEmail,
  password,
  rememberMe,
  errors,
  status,
  message,
  onChange,
  onSubmit,
}) => {
  return (
    <div className="px-10 py-8 md:px-12 md:py-10 flex flex-col bg-white">
      <div className="mb-10">
        {logoUrl ? (
          <img src={logoUrl} alt="Prolius" className="h-10 w-auto object-contain" />
        ) : (
          <span className="text-[36px] font-semibold text-slate-700">Prolius</span>
        )}
      </div>

      <form onSubmit={onSubmit} className="w-full max-w-[640px] mx-auto bg-[#f7f8fa] border border-slate-200 p-10">
        <h2 className="text-[40px] text-slate-700 font-semibold mb-8">Please login below:</h2>

        {status === 'error' && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded">
            <AlertCircle size={16} />
            <p className="text-[12px]">{message}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded">
            <CheckCircle2 size={16} />
            <p className="text-[12px]">{message}</p>
          </div>
        )}

        <div className="mb-5">
          <input
            type="text"
            name="usernameOrEmail"
            value={usernameOrEmail}
            onChange={onChange}
            placeholder="Username or Email"
            className="w-full h-14 px-4 text-[16px] text-slate-700 border border-slate-300 bg-white outline-none focus:border-blue-400"
          />
          {errors.usernameOrEmail && <p className="text-[12px] text-rose-600 mt-1">{errors.usernameOrEmail}</p>}
        </div>

        <div className="mb-5">
          <input
            type="password"
            name="password"
            value={password}
            onChange={onChange}
            placeholder="Password"
            className="w-full h-14 px-4 text-[16px] text-slate-700 border border-slate-300 bg-white outline-none focus:border-blue-400"
          />
          {errors.password && <p className="text-[12px] text-rose-600 mt-1">{errors.password}</p>}
        </div>

        <div className="flex items-center justify-between mb-8">
          <label className="inline-flex items-center gap-2 text-[15px] text-slate-700">
            <input
              type="checkbox"
              name="rememberMe"
              checked={rememberMe}
              onChange={onChange}
              className="w-5 h-5 border border-slate-300"
            />
            Remember me
          </label>
          <button type="button" className="text-[15px] text-slate-700 underline hover:text-blue-600">
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full h-14 bg-[#243f72] text-white text-[34px] font-semibold hover:bg-[#1f3661] transition-all disabled:opacity-70"
        >
          {status === 'loading' ? 'Logging in...' : 'Login'}
        </button>

        <div className="pt-16 text-center">
          <a className="text-[15px] text-slate-700 underline hover:text-blue-600" href="mailto:support@prolius.com">
            support@prolius.com
          </a>
        </div>
      </form>

      <div className="mt-auto pt-8 text-center">
        <p className="text-[30px] text-white hidden">.</p>
      </div>
    </div>
  );
};

export default LoginFormPanel;
