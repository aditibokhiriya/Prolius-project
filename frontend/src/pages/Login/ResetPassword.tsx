import React, { useState } from 'react';
import { Lock, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import FormContainer from '../../components/common/FormContainer';
import { api } from '../../utils/api';

const ResetPassword: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setStatus('error');
      setMessage('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setStatus('error');
      setMessage('Password must be at least 6 characters');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      await api.put(`/users/reset-password/${token}`, { password });
      setStatus('success');
      setMessage('Password reset successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error: any) {
      setStatus('error');
      setMessage(error.message || 'Invalid or expired token. Please request a new link.');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-sky-50 p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-200/40 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200/40 blur-[120px] rounded-full animate-pulse delay-700" />
      
      <div className="w-full max-w-lg z-10">
        <FormContainer 
          title="Reset Password" 
          subtitle="Enter your new password below"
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
            label="New Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            icon={<Lock size={20} />}
            required
          />

          <InputField
            label="Confirm New Password"
            type="password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            icon={<Lock size={20} />}
            required
          />

          <Button 
            type="submit" 
            loading={status === 'loading'} 
            className="mt-2"
          >
            Reset Password
          </Button>

          <div className="mt-4 text-center">
            <Link 
              to="/login" 
              className="inline-flex items-center gap-2 text-sm text-indigo-500 hover:underline font-medium"
            >
              Back to Login
            </Link>
          </div>
        </FormContainer>
      </div>
    </div>
  );
};

export default ResetPassword;
