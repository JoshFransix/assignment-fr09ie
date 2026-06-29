import React from 'react';
import platforms from '../../config/partnerPlatforms.json';
import PlatformLinkCard from '../Wallet/PlatformLinkCard';

const RestRoomSection = ({ className = '' }) => {
  return (
    <section id="rest-room" className={className}>
      <div className="relative overflow-hidden rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-950/80 via-slate-900 to-emerald-950/50 p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-violet-500/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-emerald-500/15 blur-3xl"
          aria-hidden
        />

        <header className="relative mb-6 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-300/90">Rest room</p>
          <h2 className="mt-1 text-xl font-semibold text-white sm:text-2xl">Game lounge</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Take a break and explore blockchain games and metaverse worlds.
          </p>
        </header>

        <div className="relative grid gap-3 sm:grid-cols-2">
          {platforms.restRoom.map((platform) => (
            <PlatformLinkCard key={platform.id} platform={platform} variant="rest" />
          ))}
        </div>
      </div>
    </section>
  );
};

export default RestRoomSection;
