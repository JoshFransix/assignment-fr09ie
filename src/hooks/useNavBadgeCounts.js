import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  computeCampaignTabCounts,
  computeNftCounts,
  mergeCampaignCounts,
  mergeNftCounts,
} from '../utils/statusCounts';

/** Header nav badges — same source of truth as listing tab counts */
export function useNavBadgeCounts() {
  const campaignState = useSelector((state) => state.campaigns);
  const nfts = useSelector((state) => state.nft.nfts);
  const apiCounts = useSelector((state) => state.dashboard.counts);
  const isSuperAdmin = useSelector((state) => state.auth.value?.user?.is_superadmin);

  return useMemo(() => {
    if (isSuperAdmin) {
      return {
        campaigns: apiCounts?.campaigns?.total ?? 0,
        nfts: apiCounts?.nfts?.total ?? 0,
        kyb: apiCounts?.kyb?.total ?? 0,
        users: apiCounts?.users?.total ?? 0,
        leads: apiCounts?.leads?.total ?? 0,
        reports: apiCounts?.reports?.total ?? 0,
      };
    }

    const campaignCounts = mergeCampaignCounts(
      apiCounts?.campaigns,
      computeCampaignTabCounts(campaignState)
    );
    const nftCounts = mergeNftCounts(apiCounts?.nfts, computeNftCounts(nfts));

    return {
      campaigns: campaignCounts.total,
      nfts: nftCounts.total,
      kyb: apiCounts?.kyb?.total ?? 0,
      users: apiCounts?.users?.total ?? 0,
      leads: apiCounts?.leads?.total ?? 0,
      reports: apiCounts?.reports?.total ?? 0,
    };
  }, [campaignState, nfts, apiCounts, isSuperAdmin]);
}
