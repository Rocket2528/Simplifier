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
    default: 'bg-app-card border-[1.5px] border-app-border',
    subtle: 'bg-app-bg border border-app-border',
    excess: 'bg-app-card border-[1.5px] border-status-error',
    highlight: 'bg-brand-pale border border-app-border',
  };

  return (
    <div
      className={`rounded-xl p-4 transition-colors duration-150 ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
