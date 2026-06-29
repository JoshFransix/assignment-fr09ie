import React, { useState } from 'react';

const Step2 = (props) => {
  const { setCreateWalletStep } = props;
  const [policies, setPolicies] = useState({
    wallet: false,
    terms: false
  });

  const checkboxHandler = (e) => {
    console.log(e);
    setPolicies({
      ...policies,
      [e.target.name]: e.target.checked
    });
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center text-white">
      <div className="content-flex">
        <h1 className="mb-6">
          I want my <span>NFT</span>
        </h1>
        <div onClick={() => setCreateWalletStep(2)} className="mt-8 cursor-pointer rounded-lg border-2 border-white/60 p-8">
          <h4 style={{ textAlign: 'left' }}>
            Secured and very easy to use, your BLAIEXS wallet is just a few clicks away on
            collaborative journey having access to all the upcoming perks and privileges from brands
            sponsors &amp; friends.
          </h4>
          <div className="mb-4 flex items-start gap-3 text-left">
            <input
              onChange={(e) => checkboxHandler(e)}
              id={'wallet'}
              type={'checkbox'}
              name={'wallet'}
              checked={policies.wallet}
            />
            <label htmlFor={'wallet'}>
              I understand that this is a wallet in my custody, and that I am soleley resposible for
              any associated funds, assets or accounts, and that I must take approoriate steps to
              secure, protect and safeguard my wallet. I understand that BLAIEXS CANNOT access my
              wallet or reverse transactions on my behalf, and that my recovery phrase is the ONLY
              way to regain access in the event of password loss, device theft or simmilar
              circumstances.
            </label>
          </div>
          <div className="mb-4 flex items-start gap-3 text-left">
            <input
              onChange={(e) => checkboxHandler(e)}
              id={'terms'}
              type={'checkbox'}
              name={'terms'}
              checked={policies.terms}
            />
            <label htmlFor={'terms'}>I have read and agree to the terms of use</label>
          </div>
        </div>
      </div>
      <button
        disabled={policies.wallet !== true || policies.terms !== true}
        onClick={() => setCreateWalletStep(3)}
        className="btn-action">
        Validate
      </button>
    </div>
  );
};

export default Step2;
