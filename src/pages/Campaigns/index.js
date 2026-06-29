import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getInitialCampaigns } from '../../store/campaignSlice';
import { getInitialNft } from '../../store/nftSlice';
import { getInitialCounts } from '../../store/dashboardSlice';
import { useLocation, useNavigate } from 'react-router-dom';

import DraftCampaign from './DraftCampaign';
import LiveCampaign from './LiveCampaign';
import WhitelistedCampaign from './WhitelistedCampaign';
import { PageHeader } from '../../components/PageHeader';
import { useCampaignTabCounts } from '../../hooks/useCampaignTabCounts';

const CampaignPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isSuperUser = useSelector((state) => state.auth.value?.user?.is_superadmin);
  const campaignCounts = useCampaignTabCounts();
  const draftCount = useSelector((state) => state.campaigns.draft.length);
  const liveCount = useSelector((state) => state.campaigns.live.length);
  const whitelistedCount = useSelector((state) => state.campaigns.whitelisted.length);

  const [currentTab, setCurrentTab] = useState('draft');
  const { state, pathname } = useLocation();

  useEffect(() => {
    if (state && state.currentTab) {
      setCurrentTab(state?.currentTab);
      navigate(pathname, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, currentTab]);

  useEffect(() => {
    dispatch(getInitialNft({}));
    dispatch(getInitialCampaigns({})).then(() => {
      dispatch(getInitialCounts({}));
    });
  }, [dispatch]);

  useEffect(() => {
    dispatch(getInitialCounts({}));
  }, [draftCount, liveCount, whitelistedCount, dispatch]);

  const tabs = {
    draft: {
      title: 'Campaign listing (draft)',
      name: 'Draft Campaign',
      count: campaignCounts.draft,
    },
    live: {
      title: 'Campaign listing (live)',
      name: 'Live Campaign',
      count: campaignCounts.live,
    },
    whitelisted: {
      title: 'Campaign listing (whitelisted)',
      name: 'Whitelist results',
      count: campaignCounts.whitelisted,
    },
  };

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      <PageHeader
        tabs={!isSuperUser ? tabs : {}}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        title={tabs[currentTab]?.title}
        description="Create, publish, and monitor NFT distribution campaigns. Filter records by draft, live, and whitelist status."
      />

      {currentTab === 'draft' && <DraftCampaign currentTab={currentTab} setCurrentTab={setCurrentTab} />}
      {currentTab === 'live' && <LiveCampaign currentTab={currentTab} setCurrentTab={setCurrentTab} />}
      {currentTab === 'whitelisted' && <WhitelistedCampaign currentTab={currentTab} setCurrentTab={setCurrentTab} />}
    </main>
  );
};

export default CampaignPage;
