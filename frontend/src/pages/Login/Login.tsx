import React, { useState } from 'react';
import { Mail, Lock, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import FormContainer from '../../components/common/FormContainer';
import { api } from '../../utils/api';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('loading');
    setMessage('');

    try {
      const data = await api.post('/users/login', {
        email: formData.email,
        password: formData.password,
      });

      setStatus('success');
        setMessage('Login successful! Redirecting...');
        // Store token if needed
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
    } catch (error: any) {
      setStatus('error');
      setMessage(`Network error: ${error.message || 'unknown'}. Is the backend running on port 5001?`);
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-sky-50 p-4 relative overflow-hidden">
      {/* Decorative blobs - Light subtle versions */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-200/40 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200/40 blur-[120px] rounded-full animate-pulse delay-700" />
      
      <div className="w-full max-w-lg z-10">
        <FormContainer 
          title="Welcome Back" 
          subtitle="Enterprise Fleet Management System"
          onSubmit={handleSubmit}
        >
          {status === 'error' && (
            <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl animate-in zoom-in-95 duration-300">
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm font-medium">{message}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl animate-in zoom-in-95 duration-300">
              <CheckCircle2 size={20} className="shrink-0" />
              <p className="text-sm font-medium">{message}</p>
            </div>
          )}

          <InputField
            label="Email Address"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. system@imastr.com"
            error={errors.email}
            icon={<Mail size={20} />}
            required
          />

          <InputField
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            error={errors.password}
            icon={<Lock size={20} />}
            required
          />

          <div className="flex items-center justify-between px-1 -mt-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                className="w-4 h-4 rounded border-indigo-200 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="text-sm font-semibold text-black group-hover:text-slate-700 transition-colors">Remember me</span>
            </label>
            <Link to="/forgot-password" size="sm" className="text-sm font-medium text-indigo-500 hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button 
            type="submit" 
            loading={status === 'loading'} 
            className="mt-2"
          >
            <LogIn size={20} />
            Sign In to Dashboard
          </Button>

          <div className="mt-4 text-center">
            <p className="text-sm text-slate-700 font-medium tracking-wide italic">
              Need technical help? <a href="mailto:support@prolius.com" className="text-indigo-500 hover:underline font-medium not-italic">support@prolius.com</a>
            </p>
          </div>
        </FormContainer>
        
        {/* Footer */}
        <div className="mt-12 flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
           <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
             {['Privacy Policy', 'Cookie Policy', 'Terms of Service', 'Download App'].map(item => (
               <button key={item} className="text-[10px] font-medium text-black uppercase tracking-[0.2em] hover:text-white transition-colors">
                 {item}
               </button>
             ))}
           </div>
           <p className="text-[10px] font-medium text-slate-600 uppercase tracking-[0.3em]">
             &copy; 2026 Developed by <span className="text-indigo-400">Prolius</span>
           </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
