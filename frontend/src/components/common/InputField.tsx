import React from 'react';

interface InputFieldProps {
  label: string;
  type: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  icon?: React.ReactNode;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  type,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  icon,
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={name} className="text-sm font-semibold text-slate-700 ml-1">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-indigo-500 transition-colors">
            {icon}
          </div>
        )}
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full ${icon ? 'pl-11' : 'pl-4'} pr-4 py-3 bg-white/50 backdrop-blur-sm border-2 rounded-xl outline-none transition-all duration-300 
            ${error ? 'border-indigo-100 focus:border-rose-500 bg-rose-50/30' : 'border-indigo-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10'}
            placeholder:text-slate-700 text-slate-800 font-medium`}
        />
      </div>
      {error && <span className="text-xs font-medium text-rose-500 ml-1 mt-0.5">{error}</span>}
    </div>
  );
};

export default InputField;
