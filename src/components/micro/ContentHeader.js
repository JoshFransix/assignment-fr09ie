import React from 'react';

const ContentHeader = ({ children }) => (
  <div className="relative w-full bg-header-banner bg-cover bg-center bg-no-repeat py-10 pb-12 animate-fade-in">
    <div className="pointer-events-none absolute inset-0 bg-slate-900/50" />
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-900/90 via-indigo-950/80 to-slate-800/75" />
    <div className="relative z-[1] text-white [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white [&_p]:text-slate-200 [&_a]:text-slate-100">
      {children}
    </div>
  </div>
);

export default ContentHeader;
