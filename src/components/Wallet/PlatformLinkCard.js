import React from 'react';
import { cn } from '../ui/cn';

const PlatformLinkCard = ({ platform, variant = 'default', className }) => (
  <a
    href={platform.url}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(
      'group flex gap-4 rounded-xl border p-4 transition',
      className,
      variant === 'rest'
        ? 'border-violet-500/30 bg-violet-950/40 hover:border-violet-400/50 hover:bg-violet-950/60'
        : 'border-slate-700/80 bg-slate-800/90 hover:border-indigo-500/50 hover:bg-slate-800'
    )}
  >
    <div
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white shadow-md',
        platform.accent
      )}
      aria-hidden
    >
      {platform.name.charAt(0)}
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <h3
          className={cn(
            'font-semibold text-white',
            variant === 'rest' ? 'group-hover:text-violet-200' : 'group-hover:text-cyan-300'
          )}
        >
          {platform.name}
        </h3>
        {platform.badge && (
          <span className="rounded-full bg-violet-500/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-200">
            {platform.badge}
          </span>
        )}
        <span className="text-xs text-slate-500 transition group-hover:text-slate-400" aria-hidden>
          ↗
        </span>
      </div>
      {platform.description && (
        <p className="mt-1 text-sm leading-relaxed text-slate-400">{platform.description}</p>
      )}
    </div>
  </a>
);

export default PlatformLinkCard;
