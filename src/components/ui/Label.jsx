import React from 'react';
import { cn } from './cn';

export const Label = ({ children, htmlFor, required, className }) => (
  <label
    htmlFor={htmlFor}
    className={cn(
      'mb-2 flex text-sm font-semibold text-slate-300',
      className
    )}
  >
    {children}
    {required && <span className="ml-1 text-red-500">*</span>}
  </label>
);

export default Label;
