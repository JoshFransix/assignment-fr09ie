import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import DashContent from '../../components/micro/DashContent';
import NFTTable from '../../components/NFTTable/NFTTable';
import NFTTableLiveDraft from '../../components/NFTTable/NFTTableLiveDraft';

import mailChimpIcon from '../../assets/img/mail-chanp.png';

const DraftNFT = ({ setCurrentTab, currentTab }) => {
  const navigate = useNavigate();
  const draftNfts = useSelector((state) => state.nft.nfts) || [];

  const currentNFts = [...draftNfts]
    .filter((item) => {
      if (currentTab === 'draft') {
        return item.status !== 'live' && item.status !== 'ended';
      } else if (currentTab === 'live') {
        return item.status === 'live';
      } else if (currentTab === 'burned') {
        return item.status === 'ended';
      }

      return item.status === currentTab;
    })
    .sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );


  return (
    <DashContent>
      <div className="dash-content-panel">
        <div className="dash-content-inner">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 text-2xl font-semibold text-slate-100">
            <span>{`${currentNFts?.length} NFTs listed`}</span>
            <button
              type="button"
              onClick={() => navigate('/dashboard/nfts/create/', { state: { currentTab } })}
              className="btn-action"
            >
              <img src={mailChimpIcon} alt="" className="h-5 w-5" />
              Create new NFT
            </button>
          </div>

          {currentTab === 'draft' ? (
            <div className="max-w-full overflow-x-auto">
              {currentNFts?.length > 0 ? (
                <NFTTable setCurrentTab={setCurrentTab} currentTab={currentTab} nftData={currentNFts} type={'draft'} />
              ) : (
                <p className="rounded-xl border border-slate-700/80 bg-slate-800/90 px-6 py-8 text-center text-slate-400">
                  Currently no listed NFT&apos;s
                </p>
              )}
            </div>
          ) : (
            <div className="max-w-full overflow-x-auto">
              {currentNFts?.length > 0 ? (
                <NFTTableLiveDraft setCurrentTab={setCurrentTab} currentTab={currentTab} nftData={currentNFts} type={'draft'} />
              ) : (
                <p className="rounded-xl border border-slate-700/80 bg-slate-800/90 px-6 py-8 text-center text-slate-400">
                  Currently no listed NFT&apos;s
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </DashContent>
  );
};

export default DraftNFT;
