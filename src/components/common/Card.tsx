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
    default: 'bg-app-card border border-app-border shadow-sm',
    subtle: 'bg-app-bg border border-app-border',
    excess: 'bg-red-50 border border-status-error/30',
    highlight: 'bg-primary-tint border border-primary/20',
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
