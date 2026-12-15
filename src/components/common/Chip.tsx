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
    'inline-flex items-center gap-2 rounded-full text-xs font-medium transition-colors duration-150 select-none';

  const variantStyles = {
    example:
      'bg-app-card hover:bg-brand-yellow hover:border-brand-ink text-ink-heading border-[1.5px] border-app-border px-3.5 py-2 cursor-pointer',
    badge:
      'bg-brand-pale text-brand-ink border border-app-border px-3 py-1 text-[11px] font-semibold',
    active:
      'bg-brand-yellow text-brand-ink border-[1.5px] border-brand-ink px-3.5 py-2 font-semibold cursor-pointer',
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
