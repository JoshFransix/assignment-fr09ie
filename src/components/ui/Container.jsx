import React from 'react';
import { cn } from './cn';

export const Container = ({ children, className, ...props }) => (
  <div className={cn('mx-auto w-3/4 max-md:w-[calc(100%-44px)]', className)} {...props}>
    {children}
  </div>
);

export default Container;
