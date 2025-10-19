import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  variant: 'success' | 'warning' | 'neutral';
  children: React.ReactNode;
}

const Badge: React.FC<BadgeProps> = ({ variant, children }) => {
  const baseClasses = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold';
  const variantClasses = {
    success: 'bg-green-500/10 text-green-400',
    warning: 'bg-yellow-500/10 text-yellow-400',
    neutral: 'bg-gray-500/10 text-gray-400',
  };

  return <span className={cn(baseClasses, variantClasses[variant])}>{children}</span>;
};

export default Badge;
