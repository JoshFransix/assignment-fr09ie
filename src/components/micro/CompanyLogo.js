import React from 'react';

import { cn } from '../ui/cn';
import { COMPANY_NAME } from '../../config/branding';

const variantClass = {
  header: 'text-xl font-bold tracking-[0.12em] text-white md:text-2xl',
  nav: 'text-lg font-bold tracking-[0.1em] text-white',
  footer: 'text-lg font-bold tracking-[0.1em] text-white',
  footerCompact: 'text-sm font-semibold tracking-wide text-slate-400',
  card: 'text-xl font-bold tracking-[0.1em] text-white',
  auth: 'text-lg font-bold tracking-[0.1em] text-white',
};

export const CompanyLogo = ({ variant = 'header', className, as: Component = 'span', ...props }) => (
  <Component className={cn(variantClass[variant], className)} {...props}>
    {COMPANY_NAME}
  </Component>
);

export default CompanyLogo;
