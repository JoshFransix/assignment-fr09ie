/** Client-side campaign registration / claim rules (mirrors server/lib/campaignPublic.js) */

export function getCampaignPublicStatus(campaign) {
  const status = String(campaign?.status || '').toLowerCase();
  const canRegister =
    campaign?.can_register === true ||
    status === 'live' ||
    status === 'adminapproved';
  const canClaim = campaign?.can_claim === true || status === 'live';
  const isPendingReview = status === 'adminapproval';
  const isRefused = status === 'adminrefused';
  const isEnded = status === 'ended' || status === 'finished';

  const registrationMessage =
    campaign?.registration_message ||
    (isPendingReview
      ? 'This campaign is under review. Registration opens after admin approval.'
      : canRegister && !canClaim
        ? 'You can register now. NFT claiming opens when the campaign goes live.'
        : canClaim
          ? 'Register below, then claim your NFT in your wallet.'
          : 'Registration is not available for this campaign.');

  return {
    status,
    canRegister,
    canClaim,
    isPendingReview,
    isRefused,
    isEnded,
    registrationMessage,
  };
}

export function buildClaimPath(email, campaignId) {
  if (!email || !campaignId) return null;
  return `/wallet/get-nft/${encodeURIComponent(email)}/${campaignId}`;
}
