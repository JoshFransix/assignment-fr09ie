import React from 'react';
import { cn } from './cn';

const variants = {
  primary:
    'bg-action text-white border border-transparent shadow-md shadow-indigo-500/30 hover:bg-primary-hover hover:shadow-glow hover:-translate-y-0.5 active:translate-y-0',
  secondary:
    'bg-primary-theme text-white border border-transparent shadow-md hover:bg-primary-hover hover:shadow-glow hover:-translate-y-0.5',
  outlined:
    'bg-transparent border-2 border-primary text-primary hover:bg-primary/20 hover:text-slate-100 hover:shadow-md',
  outlinedWhite:
    'bg-transparent border-2 border-slate-500 text-slate-200 hover:bg-primary/15 hover:border-primary',
  ghost:
    'bg-transparent border border-slate-600 text-slate-300 shadow-sm hover:bg-slate-800 hover:border-slate-500',
  danger:
    'bg-red-600 text-white border-none shadow-md hover:bg-red-500 hover:shadow-lg',
  muted:
    'bg-slate-700 text-slate-100 border-none hover:bg-slate-600',
};

const sizes = {
  default: 'px-6 py-2.5 text-sm',
  sm: 'h-9 min-w-[2.25rem] px-3 text-xs',
  circle: 'h-9 w-9 p-0 rounded-full [&_svg]:h-4 [&_svg]:w-4',
  form: 'h-12 px-8 text-base font-semibold rounded-xl',
};

export const Button = ({
  children,
  className,
  variant = 'primary',
  size = 'default',
  type = 'button',
  disabled,
  ...props
}) => (
  <button
    type={type}
    disabled={disabled}
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-xl border-none font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 disabled:transform-none',
      variants[variant] ?? variants.primary,
      sizes[size] ?? sizes.default,
      className
    )}
    {...props}
  >
    {children}
  </button>
);

export default Button;
