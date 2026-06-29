import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { computeCampaignTabCounts, mergeCampaignCounts } from '../utils/statusCounts';

/** Tab badge counts aligned with campaign list buckets */
export function useCampaignTabCounts() {
  const campaignState = useSelector((state) => state.campaigns);
  const apiCounts = useSelector((state) => state.dashboard.counts?.campaigns);

  return useMemo(() => {
    const derived = computeCampaignTabCounts(campaignState);
    return mergeCampaignCounts(apiCounts, derived);
  }, [campaignState, apiCounts]);
}
