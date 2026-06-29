const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const campaignStore = require('../campaigns/store');
const nftStore = require('../nfts/store');
const kybStore = require('../kyb/store');
const leadStore = require('../leads/store');
const { listBrandUsers } = require('../auth/store');

const router = express.Router();

router.get('/counts', requireAuth, (req, res) => {
  const isWallet = Boolean(req.user.wallet);

  if (req.user.is_superadmin) {
    return res.json({
      campaigns: campaignStore.countForAdmin(),
      nfts: nftStore.countForAdmin(),
      kyb: { total: kybStore.listAll().length },
      users: { total: listBrandUsers().filter((u) => !u.is_superadmin).length },
      leads: { total: leadStore.listAll().length },
      reports: { total: 0 },
    });
  }

  const campaigns = campaignStore.countByStatus(req.userId);
  const nfts = nftStore.countByStatus(req.userId, isWallet);

  res.json({
    campaigns,
    nfts,
    kyb: { total: 0 },
    users: { total: 0 },
    leads: { total: leadStore.listByUserId(req.userId).length },
    reports: { total: 0 },
  });
});

module.exports = router;
