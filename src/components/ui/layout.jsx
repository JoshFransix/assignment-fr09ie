import React from 'react';
import { cn } from './cn';

export const Main = ({ children, className }) => (
  <main className={cn('min-h-[calc(100vh-185.66px)] page-enter', className)}>{children}</main>
);

export const MainWrap = ({ children, className }) => (
  <div className={cn('flex w-full flex-row flex-wrap overflow-hidden max-md:flex-col', className)}>
    {children}
  </div>
);

export const NftContent = ({ children, className }) => (
  <div
    className={cn(
      'flex min-w-0 max-w-full flex-1 flex-col gap-8 bg-mesh-gradient py-10 animate-fade-in',
      className
    )}
  >
    {children}
  </div>
);

export const FormFooter = ({ children, className }) => (
  <div className={cn('mt-8 flex flex-wrap justify-center gap-4', className)}>{children}</div>
);

export const InputsTwoCells = ({ children, className }) => (
  <div
    className={cn(
      'grid grid-cols-2 items-start gap-6 max-[425px]:grid-cols-1',
      className
    )}
  >
    {children}
  </div>
);

export const InputsOneCell = ({ children, className }) => (
  <div className={cn('flex flex-col gap-1', className)}>{children}</div>
);

export const AlertBanner = ({ children, variant = 'error', className }) => {
  const styles = {
    error: 'bg-red-950/50 text-red-200 border-red-800/80',
    success: 'bg-emerald-950/50 text-emerald-200 border-emerald-800/80',
    info: 'bg-indigo-950/50 text-indigo-200 border-indigo-800/80',
  };
  return (
    <div
      className={cn(
        'relative mb-4 rounded-xl border px-5 py-3 text-sm animate-fade-in',
        styles[variant] ?? styles.error,
        className
      )}
    >
      {children}
    </div>
  );
};
