import React, { useState } from 'react';

// Components
import DashContent from '../micro/DashContent';

const CreateNFTPacks = ({ nftData, setNftData, handleDraftNft, setCurrentTab }) => {
  const [pack, setPack] = useState(null);
  return (
    <DashContent>
      <div className="dash-content-panel">
        <div className="dash-content-inner">
          <h3 className="mb-6 text-xl font-semibold text-slate-100">Choose your pack</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className={`single-subscription ${pack === 1 ? 'active' : ''}`}>
              <h3>10 NFT</h3>
              <p>$ 250</p>
              <p>$25 / NFT</p>
              <button className="btn-action" onClick={() => setPack(1)}>
                {pack === 1 ? 'Selected' : 'Select'}
              </button>
            </div>
            <div className={`single-subscription ${pack === 2 ? 'active' : ''}`}>
              <h3>50 NFT</h3>
              <p>$ 1250</p>
              <p>$25 / NFT</p>
              <button className="btn-action" onClick={() => setPack(2)}>
                {pack === 2 ? 'Selected' : 'Select'}
              </button>
            </div>
            <div className={`single-subscription ${pack === 3 ? 'active' : ''}`}>
              <h3>100 NFT</h3>
              <p>$ 2500</p>
              <p>$25 / NFT</p>
              <button className="btn-action" onClick={() => setPack(3)}>
                {pack === 3 ? 'Selected' : 'Select'}
              </button>
            </div>
          </div>
          <div
            style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
            <button className="btn-action disabled:opacity-50" onClick={() => setCurrentTab('payment')}>
              Continue
            </button>
          </div>
        </div>
      </div>
    </DashContent>
  );
};

export default CreateNFTPacks;
