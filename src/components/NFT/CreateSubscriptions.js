import React, { useState } from 'react';

// Components
import DashContent from '../micro/DashContent';

const CreateNFTSubscriptions = ({ setCurrentTab }) => {
  const [subscription, setSubscription] = useState(null);
  return (
    <DashContent>
      <div className="dash-content-panel">
        <div className="dash-content-inner">
          <div className="grid grid-cols-3 gap-4">
            <div className={`single-subscription ${subscription === 1 ? 'active' : ''}`}>
              <h3>NFT PASS 1</h3>
              <p className="text-lg text-button-text">$9,95/month</p>
              <p>1 user</p>
              <em>30 days free trial period</em>
              <button className="btn-action" onClick={() => setSubscription(1)}>
                {subscription === 1 ? 'Selected' : 'Select'}
              </button>
            </div>
            <div className={`single-subscription ${subscription === 2 ? 'active' : ''}`}>
              <h3>NFT PASS 2</h3>
              <p className="text-lg text-button-text">$19,95/month</p>
              <p>5 users</p>
              <em>30 days free trial period</em>
              <button className="btn-action" onClick={() => setSubscription(2)}>
                {subscription === 2 ? 'Selected' : 'Select'}
              </button>
            </div>
            <div className={`single-subscription ${subscription === 3 ? 'active' : ''}`}>
              <h3>NFT PASS 3</h3>
              <p className="text-lg text-button-text">$49,95/month</p>
              <p>100 users</p>
              <em>30 days free trial period</em>
              <button className="btn-action" onClick={() => setSubscription(3)}>
                {subscription === 3 ? 'Selected' : 'Select'}
              </button>
            </div>
          </div>
          <div
            style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
            <button className="btn-action disabled:opacity-50" onClick={() => setCurrentTab('packs')}>
              Continue
            </button>
          </div>
        </div>
      </div>
    </DashContent>
  );
};

export default CreateNFTSubscriptions;
