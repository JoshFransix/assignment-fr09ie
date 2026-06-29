import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CompanyLogo } from '../micro/CompanyLogo';
import { cn } from '../ui/cn';

const linkClass = (active) =>
  cn(
    'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white',
    active && 'bg-white/10 text-white'
  );

const ExplorePublicHeader = () => {
  const { pathname } = useLocation();
  const onExplore = pathname === '/explore';

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/auth/login" className="flex items-center gap-2 transition opacity-90 hover:opacity-100">
          <CompanyLogo variant="nav" />
        </Link>
        <nav className="flex flex-wrap items-center gap-2">
          <Link to="/explore" className={linkClass(onExplore)}>
            Explore
          </Link>
          <Link to="/auth/login" className={linkClass(false)}>
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default ExplorePublicHeader;
