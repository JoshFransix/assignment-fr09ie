import React from 'react';
import { cn } from './cn';

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'min-h-[160px] w-full resize-none rounded-[10px] border border-[#a6a6a6] px-[25px] pt-[15px] font-arial text-base font-normal text-[#595959]',
      'placeholder:text-primary placeholder:font-medium placeholder:opacity-50',
      'focus:border-transparent focus:outline focus:outline-1 focus:outline-primary',
      className
    )}
    {...props}
  />
));

Textarea.displayName = 'Textarea';

export default Textarea;
