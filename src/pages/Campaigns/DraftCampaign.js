import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import DashContent from '../../components/micro/DashContent';
import CampaignTable from '../../components/CampaignTable/CampaignTable';

import mailChimpIcon from '../../assets/img/mail-chanp.png';

const DraftCampaign = ({ setCurrentTab, currentTab }) => {
  const navigate = useNavigate();
  const draftCampaigns = useSelector((state) => state.campaigns.draft);

  const data = [...draftCampaigns].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <DashContent>
      <div className="dash-content-panel">
        <div className="dash-content-inner">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 text-2xl font-semibold text-slate-100">
            <span>{`${draftCampaigns?.length} draft campaigns listed`}</span>
            <button
              onClick={() => navigate('/dashboard/campaigns/create', { state: { currentTab } })}
              className="btn-action"
              type="button"
            >
              <img src={mailChimpIcon} alt="" className="h-5 w-5" />
              Create new campaign
            </button>
          </div>
          <div className="max-w-full overflow-x-auto">
            {draftCampaigns.length > 0 ? (
              <CampaignTable setCurrentTab={setCurrentTab} currentTab={currentTab} nftData={data} type={'draft'} />
            ) : (
              <p className="rounded-xl border border-slate-700/80 bg-slate-800/90 px-6 py-8 text-center text-slate-400">
                Currently no listed campaigns
              </p>
            )}
          </div>
        </div>
      </div>
    </DashContent>
  );
};

export default DraftCampaign;
