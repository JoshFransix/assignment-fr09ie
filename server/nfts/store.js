const path = require('path');
const { createJsonStore } = require('../lib/jsonStore');
const campaignStore = require('../campaigns/store');

const STORE_PATH = path.join(__dirname, '../data/nft-store.json');
const store = createJsonStore(STORE_PATH, 'nfts');

function listForBrand(userId) {
  return store.list().filter((n) => n.user_id === userId);
}

function listForWalletUser(userId) {
  return store.list().filter((n) => n.owner_id === userId);
}

function listForUser(user) {
  if (user.wallet) {
    return listForWalletUser(user._id);
  }
  return listForBrand(user._id);
}

function listByStatus(status) {
  return store.list().filter((n) => n.status === status);
}

function listAll() {
  return store.list();
}

function create(payload) {
  const nft = {
    _id: store.createId(),
    status: payload.status || 'draft',
    mintedCount: payload.mintedCount || 0,
    paid: payload.paid ?? false,
    ...payload,
  };
  return store.save(nft);
}

function update(id, payload) {
  const existing = store.findById(id);
  if (!existing) {
    const error = new Error('NFT not found');
    error.status = 404;
    throw error;
  }
  return store.save({ ...existing, ...payload, _id: id });
}

function remove(id) {
  if (!store.remove(id)) {
    const error = new Error('NFT not found');
    error.status = 404;
    throw error;
  }
  return true;
}

function countByStatus(userId, isWallet) {
  const nfts = isWallet ? listForWalletUser(userId) : listForBrand(userId);
  return {
    draft: nfts.filter((n) => !['live', 'ended'].includes(n.status)).length,
    live: nfts.filter((n) => n.status === 'live').length,
    burned: nfts.filter((n) => n.status === 'ended').length,
    total: nfts.length,
  };
}

function countForAdmin() {
  const nfts = listAll().filter((n) => ['ready', 'live'].includes(n.status));
  return {
    draft: listAll().filter((n) => n.status === 'ready').length,
    live: listAll().filter((n) => n.status === 'live').length,
    burned: listAll().filter((n) => n.status === 'ended').length,
    total: nfts.length,
  };
}

function matchesCampaign(nft, campaignId, campaign) {
  return (
    nft.campaign_id === campaignId ||
    (campaign?.nft_id && nft._id === campaign.nft_id)
  );
}

function findOwnedForCampaign(campaignId, ownerId) {
  const campaign = campaignStore.findById(campaignId);
  if (!campaign || !ownerId) return null;
  return (
    store.list().find((n) => n.owner_id === ownerId && matchesCampaign(n, campaignId, campaign)) ||
    null
  );
}

function findClaimableForCampaign(campaignId, ownerId) {
  const campaign = campaignStore.findById(campaignId);
  if (!campaign) {
    const error = new Error('Campaign not found');
    error.status = 404;
    throw error;
  }

  const linked = store.list().filter((n) => matchesCampaign(n, campaignId, campaign));
  const taken = linked.find((n) => n.owner_id && n.owner_id !== ownerId);
  if (taken) {
    const error = new Error('This campaign NFT has already been claimed');
    error.status = 409;
    throw error;
  }

  const unlinked = linked.length === 0;
  if (unlinked && !campaign.nft_id) {
    const error = new Error('No NFT is linked to this campaign yet');
    error.status = 404;
    throw error;
  }

  const claimable = linked.find(
    (n) =>
      !n.owner_id && ['live', 'ready', 'adminApproved'].includes(n.status)
  );

  if (!claimable) {
    const draftOnly = linked.some((n) => n.status === 'draft');
    const error = new Error(
      draftOnly
        ? 'Campaign NFT is still in draft — publish the NFT from the brand dashboard first'
        : 'No NFT available to claim for this campaign'
    );
    error.status = 404;
    throw error;
  }

  return claimable;
}

function claimForCampaign(campaignId, ownerId) {
  const existing = findOwnedForCampaign(campaignId, ownerId);
  if (existing) {
    return existing;
  }

  const nft = findClaimableForCampaign(campaignId, ownerId);

  const updates = {
    ...nft,
    owner_id: ownerId,
    campaign_id: campaignId,
    claimed_at: new Date().toISOString(),
    status: nft.status === 'ready' ? 'live' : nft.status,
  };

  if (campaignId) {
    const campaign = campaignStore.findById(campaignId);
    if (campaign && !campaign.nft_id) {
      campaignStore.update(campaignId, { ...campaign, nft_id: nft._id });
    }
  }

  return store.save(updates);
}

module.exports = {
  listForUser,
  listForBrand,
  listForWalletUser,
  listByStatus,
  listAll,
  findById: store.findById,
  create,
  update,
  remove,
  countByStatus,
  countForAdmin,
  claimForCampaign,
};
