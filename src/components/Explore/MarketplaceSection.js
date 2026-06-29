import React from 'react';
import platforms from '../../config/partnerPlatforms.json';
import PlatformLinkCard from '../Wallet/PlatformLinkCard';

const MarketplaceSection = ({ className = '' }) => (
  <section id="marketplaces" className={className}>
    <header className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-cyan/80">Marketplaces</p>
      <h2 className="mt-1 text-xl font-semibold text-white sm:text-2xl">NFT marketplaces</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
        Trade and discover collections on leading marketplaces. External partner sites—not operated
        by BLAIEXS.
      </p>
    </header>
    <div className="grid gap-3 sm:grid-cols-2">
      {platforms.marketplaces.map((platform) => (
        <PlatformLinkCard key={platform.id} platform={platform} />
      ))}
    </div>
  </section>
);

export default MarketplaceSection;
