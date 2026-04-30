import React, { useState } from 'react';
import { Mail, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import FormContainer from '../../components/common/FormContainer';
import { api } from '../../utils/api';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [resetToken, setResetToken] = useState(''); // Only for simulation

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    setMessage('');

    try {
      const response = await api.post('/users/forgot-password', { email });
      setStatus('success');
      setMessage('Password reset link generated! In this demo, use the token below to reset.');
      if (response.resetToken) {
        setResetToken(response.resetToken);
      }
    } catch (error: any) {
      setStatus('error');
      setMessage(error.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-sky-50 p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-200/40 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200/40 blur-[120px] rounded-full animate-pulse delay-700" />
      
      <div className="w-full max-w-lg z-10">
        <FormContainer 
          title="Forgot Password?" 
          subtitle="Enter your email to receive a reset link"
          onSubmit={handleSubmit}
        >
          {status === 'error' && (
            <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl animate-in zoom-in-95 duration-300">
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm font-medium">{message}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col gap-4 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl animate-in zoom-in-95 duration-300">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={20} className="shrink-0" />
                <p className="text-sm font-medium">{message}</p>
              </div>
              {resetToken && (
                <Link 
                  to={`/reset-password/${resetToken}`}
                  className="mt-2 p-3 bg-white border border-emerald-200 rounded-xl text-center font-bold text-emerald-600 hover:bg-emerald-100 transition-colors"
                >
                  Click here to Reset Password (Demo Link)
                </Link>
              )}
            </div>
          )}

          <InputField
            label="Email Address"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. system@imastr.com"
            icon={<Mail size={20} />}
            required
          />

          <Button 
            type="submit" 
            loading={status === 'loading'} 
            className="mt-2"
          >
            Send Reset Link
          </Button>

          <div className="mt-4 text-center">
            <Link 
              to="/login" 
              className="inline-flex items-center gap-2 text-sm text-indigo-500 hover:underline font-medium"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </FormContainer>
      </div>
    </div>
  );
};

export default ForgotPassword;
