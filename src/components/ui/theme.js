import { cn } from './cn';

export const authInput = cn(
  'form-input h-11 min-w-0 px-4 text-sm',
  'autofill:shadow-[inset_0_0_0px_1000px_#0f172a] autofill:[-webkit-text-fill-color:#f1f5f9]'
);

export const authSelect = cn('form-select h-11 min-w-0 px-4 text-sm');

export const authActionBtn = cn(
  'rounded-xl border-none bg-action px-8 py-3 text-base font-semibold text-white shadow-md shadow-indigo-500/30',
  'transition-all duration-200 hover:bg-primary-hover hover:shadow-glow hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none'
);

export const authActionBtnFull = cn(authActionBtn, 'w-full');

export const termsCheckboxLabel = cn(
  'flex cursor-pointer items-start gap-3 text-left text-sm leading-relaxed text-slate-400'
);

export const termsCheckbox = cn(
  'mt-0.5 h-4 w-4 shrink-0 rounded border-slate-600 bg-slate-900 text-primary accent-primary focus:ring-2 focus:ring-primary/30'
);

export const otpInput = cn(
  'h-14 w-11 rounded-xl border border-slate-600 bg-slate-900/90 text-center text-xl font-semibold text-slate-100 shadow-sm sm:w-12 sm:text-2xl',
  'placeholder:text-slate-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'
);

export const cardSurface = cn(
  'rounded-2xl border border-slate-700/80 bg-slate-800/90 p-6 text-slate-100 shadow-card backdrop-blur-sm animate-slide-up sm:p-8'
);

export const glassPanel = cn(
  'rounded-2xl border border-slate-600/80 bg-slate-900/90 p-6 text-slate-100 shadow-2xl backdrop-blur-md animate-slide-up sm:p-8'
);

export const switchGlassBtn = cn(
  'rounded-xl border border-white/20 bg-white/10 px-8 py-3 text-base font-semibold text-white backdrop-blur-sm',
  'transition-all duration-200 hover:bg-white/15 hover:-translate-y-0.5 active:translate-y-0'
);

export const alertError = cn(
  'rounded-xl border border-red-800/80 bg-red-950/50 px-4 py-3 text-sm text-red-200 animate-fade-in'
);

export const alertSuccess = cn(
  'rounded-xl border border-emerald-800/80 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200 animate-fade-in'
);

export const pageTitle = 'text-center text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl';
export const pageSubtitle = 'mb-8 text-center text-base text-slate-400 sm:text-lg';

/** Password rules list on dark surfaces (Account security, wallet password, etc.) */
export const passwordChecklistClass =
  'text-sm text-slate-400 [&_li]:flex [&_li]:items-center [&_li]:gap-2';

export const btnOutlineWhite = 'btn-outline-white';
export const btnAction = 'btn-action';
export const btnOutlineMuted = 'btn-outline-muted';
