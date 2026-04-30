import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

const Button: React.FC<ButtonProps> = ({
  children,
  type = 'button',
  onClick,
  className = '',
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
}) => {
  const baseStyles = 'rounded-xl font-normal transition-all duration-300 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none disabled:grayscale shadow-lg active:shadow-sm';
  
  const sizeStyles = {
    sm: 'px-2 py-1 text-[10px]',
    md: 'px-4 py-2 text-[12px]',
    lg: 'px-8 py-4 text-base'
  };

  const variants = {
    primary: 'bg-[#4f46e5] text-white hover:bg-[#4338ca] hover:shadow-indigo-200 active:bg-indigo-700',
    secondary: 'bg-emerald-500 text-white hover:bg-emerald-600 hover:shadow-emerald-100 active:bg-emerald-700',
    outline: 'bg-transparent border-2 border-[#4f46e5] text-[#4f46e5] hover:bg-indigo-50 active:bg-indigo-100',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 hover:shadow-rose-200 active:bg-rose-800',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyles} ${sizeStyles[size]} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
