import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'subtle' | 'excess' | 'highlight';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white border border-slate-200/90 shadow-sm',
    subtle: 'bg-slate-50/60 border border-slate-200/60',
    excess: 'bg-excess-bg border border-excess-border',
    highlight: 'bg-primary-50/50 border border-primary-100',
  };

  return (
    <div
      className={`rounded-2xl p-4 transition-all ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
