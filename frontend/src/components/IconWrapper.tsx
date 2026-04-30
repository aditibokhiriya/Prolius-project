import React from 'react';

interface IconWrapperProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

const IconWrapper: React.FC<IconWrapperProps> = ({ children, className = '', active = false }) => {
  return (
    <div className={`
      flex items-center justify-center transition-all duration-300
      ${active ? 'scale-110' : 'group-hover:scale-110'}
      ${className}
    `}>
      {children}
    </div>
  );
};

export default IconWrapper;
