const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const requireAuth = require('../middleware/requireAuth');
const leadStore = require('../leads/store');
const campaignStore = require('../campaigns/store');
const { hashPassword, verifyPassword } = require('../auth/password');
const { signToken } = require('../auth/tokens');
const {
  authenticate,
  createWalletUser,
  findByEmail,
  findById,
  sanitizeUser,
  saveUser,
} = require('../auth/store');
const { parseBodyFields } = require('../lib/parseBody');
const { enrichCampaign, enrichLeadForAdmin } = require('../lib/enrich');
const { assertCampaignRegistrationOpen } = require('../lib/campaignPublic');

const router = express.Router();

const uploadDir = path.join(__dirname, '../data/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const upload = multer({ dest: uploadDir });

function handleError(res, error, fallback = 'Request failed') {
  const status = error.status || 500;
  return res.status(status).json({
    message: error.message || fallback,
    error: error.message || fallback,
  });
}

function parseFields(body) {
  if (!body.fields) return {};
  if (typeof body.fields === 'object') return body.fields;
  try {
    return JSON.parse(body.fields);
  } catch {
    return {};
  }
}

function authResponse(user) {
  const token = signToken(user._id);
  return { user, token };
}

router.get('/leads/all', requireAuth, (req, res) => {
  if (!req.user.is_superadmin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const leads = leadStore.listAll().map(enrichLeadForAdmin).filter(Boolean);
  res.json({ leads });
});

router.post('/check-lead-in-campaign', (req, res) => {
  const { email, campaignId } = req.body || {};
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized || !campaignId) {
    return res.status(400).json({ message: 'email and campaignId are required' });
  }
  const existingLead = leadStore.findByEmailAndCampaign(normalized, campaignId);
  const user = findByEmail(normalized);
  const inCampaign = Boolean(existingLead);
  res.json({
    exists: inCampaign,
    inCampaign,
    lead: existingLead || (user ? sanitizeUser(user) : null),
  });
});

router.get('/campaigns/:id/leads', requireAuth, (req, res) => {
  const campaign = campaignStore.findById(req.params.id);
  if (!campaign) {
    return res.status(404).json({ message: 'Campaign not found' });
  }
  if (!req.user.is_superadmin && campaign.user_id !== req.userId) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const leads = leadStore.listByCampaignId(req.params.id);
  res.json({ leads });
});

router.post('/leads', upload.any(), (req, res) => {
  try {
    const body = parseBodyFields(req.body);
    const fields = parseFields(body);
    const { campaign_id, email, password } = body;

    if (!campaign_id || !email || !password) {
      return res.status(400).json({ message: 'campaign_id, email, and password are required' });
    }

    const campaign = campaignStore.findById(campaign_id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    assertCampaignRegistrationOpen(campaign);

    if (leadStore.findByEmailAndCampaign(email, campaign_id)) {
      return res.status(409).json({ message: 'You are already registered for this campaign' });
    }

    let user = findByEmail(email);
    if (user && !user.wallet) {
      return res.status(409).json({ message: 'This email is registered as a brand account' });
    }

    if (!user) {
      user = createWalletUser(
        {
          email,
          first_name: body.first_name || '',
          last_name: body.last_name || '',
          username: body.username || '',
          phone_number: body.phone_number || '',
          birthday: body.birthday || '',
          wallet_address: body.wallet_address || null,
        },
        hashPassword(password)
      );
    } else {
      user = sanitizeUser(user);
    }

    const lead = leadStore.create({
      campaign_id,
      user_id: user._id,
      email,
      first_name: body.first_name || user.first_name,
      last_name: body.last_name || user.last_name,
      username: body.username || user.username,
      phone_number: body.phone_number || user.phone_number,
      fields,
    });

    const safeUser = sanitizeUser(user);
    const canClaim = campaign.status === 'live';
    return res.status(201).json({
      lead: { ...lead, ...safeUser },
      user: safeUser,
      campaign: enrichCampaign(campaign),
      can_claim: canClaim,
      claim_url: canClaim
        ? `/wallet/get-nft/${encodeURIComponent(email)}/${campaign_id}`
        : null,
      ...authResponse(safeUser),
    });
  } catch (error) {
    return handleError(res, error, 'Could not register for campaign');
  }
});

router.post('/login-lead-and-assign-campaign', upload.any(), (req, res) => {
  try {
    const body = parseBodyFields(req.body);
    const fields = parseFields(body);
    const { email, password, campaign_id, _id: leadId } = body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = authenticate(email, password, verifyPassword);
    const campaignId = campaign_id || leadId;
    let campaign = null;
    let canClaim = false;

    if (campaignId) {
      campaign = campaignStore.findById(campaignId);
      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found' });
      }

      let lead = leadStore.findByEmailAndCampaign(email, campaignId);
      if (!lead) {
        assertCampaignRegistrationOpen(campaign);
        lead = leadStore.create({
          campaign_id: campaignId,
          user_id: user._id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          username: user.username,
          fields,
        });
      } else {
        lead = leadStore.update(lead._id, { ...lead, fields });
      }
      canClaim = campaign.status === 'live';
    }

    const safeUser = sanitizeUser(user);
    return res.json({
      lead: user,
      user: safeUser,
      can_claim: canClaim,
      claim_url: canClaim
        ? `/wallet/get-nft/${encodeURIComponent(email)}/${campaignId}`
        : null,
      ...authResponse(safeUser),
    });
  } catch (error) {
    return handleError(res, error, 'Login failed');
  }
});

module.exports = router;
