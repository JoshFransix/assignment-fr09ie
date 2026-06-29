const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const kybStore = require('../kyb/store');

const router = express.Router();

function handleError(res, error, fallback = 'Request failed') {
  const status = error.status || 500;
  return res.status(status).json({ message: error.message || fallback });
}

router.get('/kyb', requireAuth, (req, res) => {
  const record = kybStore.getOrCreateForUser(req.userId);
  res.json({ kyb: kybStore.withUser(record) });
});

router.post('/kyb', requireAuth, (req, res) => {
  try {
    const record = kybStore.upsertForUser(req.userId, {
      ...req.body,
      state: 'new',
    });
    res.json({ kyb: kybStore.withUser(record), message: 'KYB saved' });
  } catch (error) {
    return handleError(res, error, 'Could not save KYB');
  }
});

router.get('/kyb/all', requireAuth, (_req, res) => {
  if (!_req.user.is_superadmin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json({ kyb: kybStore.listAll() });
});

router.post('/kyb/approval/:id', requireAuth, (req, res) => {
  if (!req.user.is_superadmin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  try {
    const { state, message } = req.body || {};
    if (!state) {
      return res.status(400).json({ message: 'state is required' });
    }
    const kyb = kybStore.setApproval(req.params.id, { state, message });
    res.json({ kyb });
  } catch (error) {
    return handleError(res, error, 'Could not update KYB');
  }
});

module.exports = router;
