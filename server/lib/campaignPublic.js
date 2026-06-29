const REGISTERABLE = new Set(['live', 'adminapproved']);
const CLAIMABLE = new Set(['live']);

function normalizeStatus(status) {
  return String(status || '').toLowerCase();
}

function getCampaignPublicMeta(campaign) {
  const status = normalizeStatus(campaign?.status);
  const canRegister = REGISTERABLE.has(status);
  const canClaim = CLAIMABLE.has(status);

  let registrationMessage = '';
  if (status === 'adminapproval') {
    registrationMessage = 'This campaign is under review. Registration opens after admin approval.';
  } else if (status === 'adminapproved') {
    registrationMessage =
      'You can register now. NFT claiming opens when the brand sets the campaign live.';
  } else if (status === 'draft') {
    registrationMessage = 'This campaign is not open to the public yet.';
  } else if (status === 'adminrefused') {
    registrationMessage = 'This campaign was not approved.';
  } else if (status === 'ended' || status === 'finished') {
    registrationMessage = 'This campaign has ended.';
  } else if (status === 'live') {
    registrationMessage = 'Register below, then claim your NFT in your wallet.';
  }

  return {
    can_register: canRegister,
    can_claim: canClaim,
    registration_message: registrationMessage,
  };
}

function assertCampaignRegistrationOpen(campaign) {
  const status = normalizeStatus(campaign?.status);
  if (!REGISTERABLE.has(status)) {
    const error = new Error(
      status === 'adminapproval'
        ? 'Registration is not open yet — this campaign is pending review.'
        : 'Registration is closed for this campaign.'
    );
    error.status = 403;
    throw error;
  }
}

function assertCanGoLive(campaign) {
  if (!campaign?.nft_id) {
    const error = new Error('Link an NFT to this campaign before going live.');
    error.status = 400;
    throw error;
  }
  if (campaign.status !== 'adminApproved') {
    const error = new Error('Campaign must be admin-approved before going live.');
    error.status = 400;
    throw error;
  }
}

module.exports = {
  getCampaignPublicMeta,
  assertCampaignRegistrationOpen,
  assertCanGoLive,
};
