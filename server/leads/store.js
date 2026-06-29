const path = require('path');
const { createJsonStore } = require('../lib/jsonStore');

const STORE_PATH = path.join(__dirname, '../data/lead-store.json');
const store = createJsonStore(STORE_PATH, 'leads');

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function listAll() {
  return store.list();
}

function listByCampaignId(campaignId) {
  return store.list().filter((l) => l.campaign_id === campaignId);
}

function listByUserId(userId) {
  return store.list().filter((l) => l.user_id === userId);
}

function findByEmailAndCampaign(email, campaignId) {
  const normalized = normalizeEmail(email);
  return (
    store.list().find(
      (l) => l.campaign_id === campaignId && normalizeEmail(l.email) === normalized
    ) || null
  );
}

function findById(id) {
  return store.findById(id);
}

function create(payload) {
  const lead = {
    _id: store.createId(),
    email: normalizeEmail(payload.email),
    ...payload,
    created_at: new Date().toISOString(),
  };
  return store.save(lead);
}

function update(id, payload) {
  const existing = store.findById(id);
  if (!existing) {
    const error = new Error('Lead not found');
    error.status = 404;
    throw error;
  }
  return store.save({ ...existing, ...payload, _id: id });
}

module.exports = {
  listAll,
  listByCampaignId,
  listByUserId,
  findByEmailAndCampaign,
  findById,
  create,
  update,
};
