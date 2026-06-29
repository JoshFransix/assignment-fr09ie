/** Match server nftStore.countByStatus / ListNFTS filters */

export function computeNftCounts(nfts = []) {
  const list = Array.isArray(nfts) ? nfts : [];
  return {
    draft: list.filter((n) => !['live', 'ended'].includes(n.status)).length,
    live: list.filter((n) => n.status === 'live').length,
    burned: list.filter((n) => n.status === 'ended').length,
    total: list.length,
  };
}

/** Match campaignBuilder buckets in campaignSlice */

export function computeCampaignTabCounts(campaignState) {
  const draft = campaignState?.draft;
  const live = campaignState?.live;
  const whitelisted = campaignState?.whitelisted;
  return {
    draft: Array.isArray(draft) ? draft.length : 0,
    live: Array.isArray(live) ? live.length : 0,
    whitelisted: Array.isArray(whitelisted) ? whitelisted.length : 0,
    total:
      (Array.isArray(draft) ? draft.length : 0) +
      (Array.isArray(live) ? live.length : 0) +
      (Array.isArray(whitelisted) ? whitelisted.length : 0),
  };
}

/** Prefer live Redux lists; fall back to API dashboard counts when lists are empty */

export function mergeCampaignCounts(apiCounts, derived) {
  const hasListData = derived.total > 0;
  return {
    draft: hasListData ? derived.draft : apiCounts?.draft ?? derived.draft,
    live: hasListData ? derived.live : apiCounts?.live ?? derived.live,
    whitelisted: hasListData ? derived.whitelisted : apiCounts?.whitelisted ?? derived.whitelisted,
    total: hasListData ? derived.total : apiCounts?.total ?? derived.total,
  };
}

export function mergeNftCounts(apiCounts, derived) {
  const hasListData = derived.total > 0;
  return {
    draft: hasListData ? derived.draft : apiCounts?.draft ?? derived.draft,
    live: hasListData ? derived.live : apiCounts?.live ?? derived.live,
    burned: hasListData ? derived.burned : apiCounts?.burned ?? derived.burned,
    total: hasListData ? derived.total : apiCounts?.total ?? derived.total,
  };
}
