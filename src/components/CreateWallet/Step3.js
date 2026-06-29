import React from 'react';

const Step3 = (props) => {
  const { setCreateWalletStep } = props;
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center text-white">
      <div className="content-flex">
        <h1 className="mb-6">
          I want my <span>NFT</span>
        </h1>
        <div className="mt-8 rounded-lg border-2 border-white/60 p-8">
          <h4>Before you start backing up the wallet</h4>
          <p>
            The 12-24 word recovery phrase is a private key that you can use to regain access to
            your wallet if one or more connected devices are lost. Keep it in a safe place, and in
            the exact order it appears below.
          </p>
          <p>
            <span style={{ display: 'block' }}>&#x1F6A8;</span>
            Important: Never share your recovery phrase. Anyone with this phrase can permenantly
            take over your assets.
          </p>
        </div>
      </div>
      <button onClick={() => setCreateWalletStep(4)} className="btn-action">
        Next
      </button>
    </div>
  );
};

export default Step3;
