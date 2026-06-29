import React from 'react';
import { cn } from './cn';

export const inputClassName = cn(
  'form-input h-12 text-sm',
  'disabled:cursor-not-allowed disabled:bg-slate-800/60 disabled:opacity-60',
  'autofill:shadow-[inset_0_0_0px_1000px_#0f172a] autofill:[-webkit-text-fill-color:#f1f5f9]'
);

export const Input = React.forwardRef(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(inputClassName, className)} {...props} />
));

Input.displayName = 'Input';

export default Input;
