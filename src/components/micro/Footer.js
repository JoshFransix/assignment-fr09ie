import React from 'react';

import { CompanyLogo } from './CompanyLogo';

const Footer = () => (
  <footer className="flex items-end justify-center gap-5 border-t border-slate-800 bg-footer-bg py-6 text-sm text-slate-300 max-md:[&_.footer-grid]:grid-cols-1">
    <div className="footer-grid container grid w-3/4 max-md:w-[calc(100%-44px)] grid-cols-2 items-end justify-between gap-6 py-1.5 max-md:grid-cols-1">
      <div className="flex flex-col items-start justify-center gap-2.5">
        <a href="/" className="transition-opacity hover:opacity-90">
          <CompanyLogo variant="footer" />
        </a>
        <p className="text-slate-400">Web3 campaign and NFT distribution platform</p>
      </div>
      <ul className="m-0 flex list-none flex-wrap items-center justify-end gap-4 p-0 max-md:justify-start">
        <li>
          <a href="/explore" className="text-sm text-slate-300 transition hover:text-white">
            Explore
          </a>
        </li>
        <li>
          <a href="/terms" className="text-sm text-slate-300 transition hover:text-white">
            Terms
          </a>
        </li>
        <li>
          <a href="/legal" className="text-sm text-slate-300 transition hover:text-white">
            Legal
          </a>
        </li>
        <li>
          <a href="/privacy" className="text-sm text-slate-300 transition hover:text-white">
            Privacy Policy
          </a>
        </li>
        <li>
          <a href="/antiabuse" className="text-sm text-slate-300 transition hover:text-white">
            Anti-abuse policy
          </a>
        </li>
      </ul>
    </div>
  </footer>
);

export default Footer;
