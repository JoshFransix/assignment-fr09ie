import React from 'react';
import { cn } from './ui/cn';

export default function Tooltip({ children, text, ...rest }) {
  const [show, setShow] = React.useState(false);

  return (
    <div className="relative flex w-fit">
      <div
        className={cn(
          'absolute left-1/2 top-[-40px] w-max -translate-x-1/2 rounded bg-black/70 px-1.5 py-1.5 text-sm text-white',
          show ? 'visible' : 'invisible'
        )}
      >
        {text}
        <span className="absolute left-1/2 top-full -translate-x-1/2 border-[5px] border-solid border-black/70 border-x-transparent border-b-transparent" />
      </div>
      <div
        className="flex justify-center"
        {...rest}
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      >
        {children}
      </div>
    </div>
  );
}
