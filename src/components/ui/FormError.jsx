import React from 'react';
import { cn } from './cn';

export const FormError = ({ children, className }) => {
  if (!children) return null;
  return (
    <p className={cn('mt-1.5 flex items-center gap-1.5 p-0 text-xs text-[#eb0000]', className)}>
      {children}
    </p>
  );
};

export default FormError;
