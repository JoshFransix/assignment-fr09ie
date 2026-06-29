import React from 'react';

import createWalletIcon from '../../assets/img/connect-wallet-icon.png';

const Step1 = ({ setCreateWalletStep }) => {
  return (
    <div style={{ width: 'auto' }} className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center text-white">
      <h1>
        I want my <span>NFT</span>
      </h1>
      <div className="mt-6">
        <h2>Connect a wallet to receive campaign NFTs</h2>
        <h3>Link an EVM-compatible wallet to claim, hold, and transfer issued tokens.</h3>
      </div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setCreateWalletStep(2)}
        onKeyDown={(e) => e.key === 'Enter' && setCreateWalletStep(2)}
        className="mt-8 cursor-pointer rounded-lg border-2 border-white/60 p-8"
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <img src={createWalletIcon} alt={'create-wallet'} />
          <h2>Create your BLAIEXS wallet</h2>
        </div>
      </div>
    </div>
  );
};

export default Step1;
