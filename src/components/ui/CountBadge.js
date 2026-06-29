import { cn } from './cn';

/** Consistent count pill for nav tabs, header links, and inline totals */
export function CountBadge({ value, active = false, className }) {
  if (typeof value !== 'number') {
    return null;
  }

  return (
    <span className={cn('nav-tab-count', active && 'nav-tab-count-active', className)}>
      {value}
    </span>
  );
}
