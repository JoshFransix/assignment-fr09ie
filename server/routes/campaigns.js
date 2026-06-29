const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const campaignStore = require('../campaigns/store');
const leadStore = require('../leads/store');
const nftStore = require('../nfts/store');
const { upload, applyUploadedFiles } = require('../lib/uploads');
const { parseCampaignBody } = require('../lib/parseCampaignBody');
const { enrichCampaign } = require('../lib/enrich');
const {
  getCampaignPublicMeta,
  assertCanGoLive,
} = require('../lib/campaignPublic');

const router = express.Router();

function handleError(res, error, fallback = 'Request failed') {
  const status = error.status || 500;
  return res.status(status).json({
    message: error.message || fallback,
    error: error.message || fallback,
  });
}

function assertOwner(campaign, userId, isSuperadmin) {
  if (isSuperadmin || campaign.user_id === userId) {
    return;
  }
  const error = new Error('Forbidden');
  error.status = 403;
  throw error;
}

function linkNftToCampaign(nftId, campaignId) {
  if (!nftId || !campaignId) return;
  const nft = nftStore.findById(nftId);
  if (!nft) return;
  nftStore.update(nftId, {
    ...nft,
    campaign_id: campaignId,
  });
}

function enrichCampaignList(campaigns) {
  return campaigns.map((c) => enrichCampaign(c));
}

function campaignsForBrand(userId) {
  return enrichCampaignList(campaignStore.listForUser(userId));
}

function campaignsForSuperadmin() {
  return enrichCampaignList(campaignStore.listAll());
}

router.get('/campaigns', requireAuth, (req, res) => {
  if (req.user.is_superadmin) {
    return res.json({ campaigns: campaignsForSuperadmin() });
  }

  if (req.user.wallet) {
    const campaignIds = new Set();
    leadStore.listByUserId(req.userId).forEach((lead) => {
      if (lead.campaign_id) campaignIds.add(lead.campaign_id);
    });
    nftStore.listForWalletUser(req.userId).forEach((nft) => {
      if (nft.campaign_id) campaignIds.add(nft.campaign_id);
    });
    const campaigns = [...campaignIds]
      .map((id) => campaignStore.findById(id))
      .filter((c) => c && (c.status === 'live' || c.status === 'adminApproved'));
    return res.json({ campaigns: campaigns.map((c) => enrichCampaign(c)) });
  }

  res.json({ campaigns: campaignsForBrand(req.userId) });
});

router.get('/campaigns/superuser', requireAuth, (req, res) => {
  if (!req.user.is_superadmin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json({
    superuserCampaigns: campaignStore.listForAdmin().map((c) => enrichCampaign(c)),
  });
});

router.get('/campaigns/by-slug/:slug', (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase();
  const campaign = campaignStore.findBySlug(slug);
  if (!campaign) {
    return res.status(404).json({ message: 'Campaign not found' });
  }
  const enriched = enrichCampaign(campaign);
  const publicMeta = getCampaignPublicMeta(campaign);
  res.json({
    campaign: { ...enriched, ...publicMeta },
    data: { ...enriched, ...publicMeta },
  });
});

router.get('/campaigns/:id', requireAuth, (req, res) => {
  const campaign = campaignStore.findById(req.params.id);
  if (!campaign) {
    return res.status(404).json({ message: 'Campaign not found' });
  }
  try {
    assertOwner(campaign, req.userId, req.user.is_superadmin);
    res.json({ campaign: enrichCampaign(campaign) });
  } catch (error) {
    return handleError(res, error, 'Could not load campaign');
  }
});

router.post('/campaigns', requireAuth, upload.any(), (req, res) => {
  try {
    const body = parseCampaignBody(applyUploadedFiles(req.body, req.files));
    const campaign = campaignStore.create({
      ...body,
      user_id: req.userId,
      status: body.status || 'draft',
    });
    if (body.nft_id) {
      linkNftToCampaign(body.nft_id, campaign._id);
    }
    const campaigns = campaignsForBrand(req.userId);
    res.status(201).json({ campaign: enrichCampaign(campaign), campaigns });
  } catch (error) {
    return handleError(res, error, 'Could not create campaign');
  }
});

router.patch('/campaigns/:id', requireAuth, upload.any(), (req, res) => {
  try {
    const existing = campaignStore.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    assertOwner(existing, req.userId, req.user.is_superadmin);

    const body = parseCampaignBody(applyUploadedFiles(req.body, req.files));
    const campaign = campaignStore.update(req.params.id, { ...existing, ...body });
    if (body.nft_id) {
      linkNftToCampaign(body.nft_id, campaign._id);
    }
    const campaigns = req.user.is_superadmin
      ? campaignsForSuperadmin()
      : campaignsForBrand(req.userId);
    res.json({ campaign: enrichCampaign(campaign), campaigns });
  } catch (error) {
    return handleError(res, error, 'Could not update campaign');
  }
});

router.delete('/campaigns/:id', requireAuth, (req, res) => {
  try {
    const existing = campaignStore.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    assertOwner(existing, req.userId, req.user.is_superadmin);
    campaignStore.remove(req.params.id);
    const campaigns = campaignsForBrand(req.userId);
    res.json({ message: 'Campaign deleted', campaigns });
  } catch (error) {
    return handleError(res, error, 'Could not delete campaign');
  }
});

router.post('/campaigns/:id/approve', requireAuth, (req, res) => {
  if (!req.user.is_superadmin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  try {
    const existing = campaignStore.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    const goLive = Boolean(req.body?.goLive || req.body?.go_live);
    if (goLive && !existing.nft_id) {
      return res.status(400).json({ message: 'Link an NFT to this campaign before going live.' });
    }

    const campaign = campaignStore.update(req.params.id, {
      ...existing,
      status: goLive ? 'live' : 'adminApproved',
      approved_at: new Date().toISOString(),
      ...(goLive ? { started_at: new Date().toISOString() } : {}),
    });

    res.json({
      campaign,
      superuserCampaigns: campaignStore.listForAdmin().map((c) => enrichCampaign(c)),
    });
  } catch (error) {
    return handleError(res, error, 'Could not approve campaign');
  }
});

router.post('/campaigns/:id/go-live', requireAuth, (req, res) => {
  try {
    const existing = campaignStore.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    assertOwner(existing, req.userId, req.user.is_superadmin);
    assertCanGoLive(existing);

    const campaign = campaignStore.update(req.params.id, {
      ...existing,
      status: 'live',
      started_at: new Date().toISOString(),
    });

    const campaigns = req.user.is_superadmin
      ? campaignsForSuperadmin()
      : campaignsForBrand(req.userId);

    res.json({ campaign: enrichCampaign(campaign), campaigns });
  } catch (error) {
    return handleError(res, error, 'Could not publish campaign');
  }
});

router.post('/campaigns/:id/refuse', requireAuth, (req, res) => {
  if (!req.user.is_superadmin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  try {
    const { refusalMessage } = req.body || {};
    const campaign = campaignStore.update(req.params.id, {
      status: 'adminRefused',
      refusal_message: refusalMessage || '',
      refused_at: new Date().toISOString(),
    });
    res.json({
      campaign,
      superuserCampaigns: campaignStore.listForAdmin().map((c) => enrichCampaign(c)),
    });
  } catch (error) {
    return handleError(res, error, 'Could not refuse campaign');
  }
});

module.exports = router;
