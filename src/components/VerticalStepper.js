import React from 'react';
import { cn } from './ui/cn';

const VerticalStepper = ({ steps, currentTab }) => (
  <div className="w-full">
    <ol className="m-0 list-none p-0">
      {steps?.map((item, i) => {
        const active = item.type === currentTab;
        return (
          <li
            key={i + 1}
            className={cn('relative flex gap-6', i === steps.length - 1 && '[&_.timeline-line]:hidden')}
          >
            <div className="relative flex-1 pb-14 pl-6">
              <span
                className={cn(
                  'timeline-line absolute right-full top-1.5 h-full w-0.5 bg-slate-200',
                  active && 'bg-primary'
                )}
                aria-hidden
              />
              <span
                className={cn(
                  'absolute left-[-11px] top-1.5 z-[1] h-5 w-5 rounded-full border-2 border-slate-600 bg-slate-900 shadow-sm',
                  active && 'border-primary bg-primary shadow-glow'
                )}
                aria-hidden
              />
              <h3
                className={cn(
                  'mb-2 text-lg font-semibold text-slate-500 transition-colors',
                  active && 'text-primary'
                )}
              >
                {item.stepName}
              </h3>
            </div>
          </li>
        );
      })}
    </ol>
  </div>
);

export default VerticalStepper;
