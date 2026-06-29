import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { computeNftCounts, mergeNftCounts } from '../utils/statusCounts';

/** Tab badge counts aligned with NFT table filters */
export function useNftTabCounts() {
  const nfts = useSelector((state) => state.nft.nfts);
  const apiCounts = useSelector((state) => state.dashboard.counts?.nfts);

  return useMemo(() => {
    const derived = computeNftCounts(nfts);
    return mergeNftCounts(apiCounts, derived);
  }, [nfts, apiCounts]);
}
