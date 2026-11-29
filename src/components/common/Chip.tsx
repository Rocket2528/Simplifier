import React from 'react';

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  variant?: 'example' | 'badge' | 'active';
  clickable?: boolean;
}

export const Chip: React.FC<ChipProps> = ({
  children,
  icon,
  variant = 'example',
  clickable = true,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center gap-2 rounded-full text-xs font-medium transition-all select-none';

  const variantStyles = {
    example:
      'bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-700 border border-slate-200/80 px-3.5 py-2 shadow-xs cursor-pointer',
    badge:
      'bg-primary-50 text-primary-600 border border-primary-100/60 px-3 py-1 text-[11px] font-semibold',
    active:
      'bg-primary-600 text-white px-3.5 py-1.5 shadow-xs',
  };

  const Component = clickable ? 'button' : 'div';

  return (
    // @ts-expect-error polymorphic button or div
    <Component
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      type={clickable ? 'button' : undefined}
      {...props}
    >
      {icon && <span className="flex-shrink-0 text-current">{icon}</span>}
      <span>{children}</span>
    </Component>
  );
};
