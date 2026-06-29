import React from 'react';
import ExplorePublicHeader from '../../components/Explore/ExplorePublicHeader';
import MarketplaceSection from '../../components/Explore/MarketplaceSection';
import RestRoomSection from '../../components/Explore/RestRoomSection';
import Footer from '../../components/micro/Footer';

const ExplorePage = () => (
  <div className="flex min-h-screen flex-col bg-mesh-gradient text-slate-100">
    <ExplorePublicHeader />
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
      <header className="mb-10 text-center sm:text-left">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan/80">Public</p>
        <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">Explore Web3</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:mx-0">
          Discover NFT marketplaces and gaming platforms in one place. No account needed—open to
          campaign visitors, collectors, and brands alike.
        </p>
      </header>

      <div className="space-y-12">
        <MarketplaceSection />
        <RestRoomSection />
      </div>
    </main>
    <Footer />
  </div>
);

export default ExplorePage;
