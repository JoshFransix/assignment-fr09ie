const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const nftStore = require('../nfts/store');
const { upload, applyUploadedFiles } = require('../lib/uploads');
const { parseBodyFields } = require('../lib/parseBody');
const { enrichNft, enrichNfts } = require('../lib/enrich');

const router = express.Router();

const STATUS_VALUES = new Set(['draft', 'live', 'ended', 'ready', 'burned']);

function handleError(res, error, fallback = 'Request failed') {
  const status = error.status || 500;
  return res.status(status).json({
    message: error.message || fallback,
    error: error.message || fallback,
  });
}

function assertOwner(nft, userId, isSuperadmin) {
  if (isSuperadmin || nft.user_id === userId) {
    return;
  }
  const error = new Error('Forbidden');
  error.status = 403;
  throw error;
}

router.get('/nfts', requireAuth, (req, res) => {
  const nfts = req.user.is_superadmin ? nftStore.listAll() : nftStore.listForUser(req.user);
  res.json({ nfts: enrichNfts(nfts) });
});

router.post('/nfts/claim', requireAuth, (req, res) => {
  try {
    const { campaign_id } = req.body || {};
    if (!campaign_id) {
      return res.status(400).json({ error: 'campaign_id is required' });
    }
    const nft = nftStore.claimForCampaign(campaign_id, req.userId);
    res.json({ nft: enrichNft(nft), success: true });
  } catch (error) {
    return handleError(res, error, 'Could not claim NFT');
  }
});

router.post('/nfts/mint', requireAuth, (req, res) => {
  try {
    const { id } = req.body || {};
    if (!id) {
      return res.status(400).json({ error: 'id is required' });
    }
    const existing = nftStore.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'NFT not found' });
    }
    if (existing.owner_id && existing.owner_id !== req.userId && !req.user.is_superadmin) {
      return res.status(403).json({ error: 'You do not own this NFT' });
    }
    const nft = nftStore.update(id, {
      status: 'live',
      minted_at: new Date().toISOString(),
      mintedCount: (existing.mintedCount || 0) + 1,
    });
    res.json({
      nft,
      notification: {
        type: 'success',
        message: 'NFT minted successfully',
      },
    });
  } catch (error) {
    return handleError(res, error, 'Could not mint NFT');
  }
});

router.get('/nfts/:status', requireAuth, (req, res) => {
  if (!STATUS_VALUES.has(req.params.status)) {
    return res.status(404).json({ message: 'Not found' });
  }
  const nfts = nftStore.listByStatus(req.params.status);
  const enriched = req.user.is_superadmin ? enrichNfts(nfts) : nfts;
  res.json({ nfts: enriched });
});

router.post('/nfts', requireAuth, upload.any(), (req, res) => {
  try {
    const body = parseBodyFields(applyUploadedFiles(req.body, req.files));
    const nft = nftStore.create({
      ...body,
      user_id: req.userId,
      status: body.status || 'draft',
    });
    const nfts = nftStore.listForBrand(req.userId);
    res.status(201).json({ nft, nfts });
  } catch (error) {
    return handleError(res, error, 'Could not create NFT');
  }
});

router.patch('/nfts/:id', requireAuth, upload.any(), (req, res) => {
  try {
    const existing = nftStore.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'NFT not found' });
    }
    assertOwner(existing, req.userId, req.user.is_superadmin);

    const body = parseBodyFields(applyUploadedFiles(req.body, req.files));
    const nft = nftStore.update(req.params.id, { ...existing, ...body });
    const nfts = req.user.wallet
      ? nftStore.listForWalletUser(req.userId)
      : nftStore.listForBrand(req.userId);
    res.json({ nft, nfts });
  } catch (error) {
    return handleError(res, error, 'Could not update NFT');
  }
});

router.delete('/nfts/:id', requireAuth, (req, res) => {
  try {
    const existing = nftStore.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'NFT not found' });
    }
    assertOwner(existing, req.userId, req.user.is_superadmin);
    nftStore.remove(req.params.id);
    const nfts = nftStore.listForBrand(req.userId);
    res.json({ message: 'NFT deleted', _id: req.params.id, nfts });
  } catch (error) {
    return handleError(res, error, 'Could not delete NFT');
  }
});

module.exports = router;
