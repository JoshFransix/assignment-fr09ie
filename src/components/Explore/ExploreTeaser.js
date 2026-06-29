import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Compact CTA for campaign registration flows (waitlist, pending, etc.)
 */
const ExploreTeaser = ({ title = 'While you wait', className = '' }) => (
  <div
    className={`mt-6 rounded-xl border border-violet-500/30 bg-gradient-to-br from-violet-950/50 to-slate-900/80 p-5 text-left ${className}`}
  >
    <p className="text-sm font-semibold text-violet-200">{title}</p>
    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
      Visit the public game lounge or browse NFT marketplaces—no login required.
    </p>
    <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
      <Link to="/explore#rest-room" className="btn-action px-5 py-2 text-sm">
        Game lounge
      </Link>
      <Link to="/explore#marketplaces" className="btn-outline-white px-5 py-2 text-sm">
        Marketplaces
      </Link>
    </div>
  </div>
);

export default ExploreTeaser;
