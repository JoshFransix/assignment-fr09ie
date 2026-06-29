const path = require('path');
const { createJsonStore } = require('../lib/jsonStore');

const STORE_PATH = path.join(__dirname, '../data/campaign-store.json');
const store = createJsonStore(STORE_PATH, 'campaigns');

function listForUser(userId) {
  return store.list().filter((c) => c.user_id === userId);
}

function listForAdmin() {
  return store.list();
}

function countForAdmin() {
  const campaigns = listAll();
  return {
    draft: campaigns.filter((c) => c.status === 'adminApproval').length,
    live: campaigns.filter((c) => ['live', 'adminApproved', 'ready'].includes(c.status)).length,
    whitelisted: campaigns.filter((c) => c.status === 'adminRefused').length,
    total: campaigns.length,
  };
}

function listAll() {
  return store.list();
}

function create(payload) {
  const campaign = {
    _id: store.createId(),
    status: payload.status || 'draft',
    mintedCount: payload.mintedCount || 0,
    ...payload,
  };
  return store.save(campaign);
}

function update(id, payload) {
  const existing = store.findById(id);
  if (!existing) {
    const error = new Error('Campaign not found');
    error.status = 404;
    throw error;
  }
  return store.save({ ...existing, ...payload, _id: id });
}

function remove(id) {
  if (!store.remove(id)) {
    const error = new Error('Campaign not found');
    error.status = 404;
    throw error;
  }
  return true;
}

function findBySlug(slug) {
  const normalized = String(slug || '').toLowerCase();
  return (
    store.list().find((c) => String(c.slug || '').toLowerCase() === normalized) || null
  );
}

const BRAND_DRAFT_STATUSES = ['draft', 'adminApproval', 'adminApproved', 'ready', 'adminRefused'];

function countByStatus(userId) {
  const campaigns = userId ? listForUser(userId) : listAll();
  return {
    draft: campaigns.filter((c) => BRAND_DRAFT_STATUSES.includes(c.status)).length,
    live: campaigns.filter((c) => c.status === 'live').length,
    whitelisted: campaigns.filter((c) => ['finished', 'ended'].includes(c.status)).length,
    total: campaigns.length,
  };
}

module.exports = {
  listForUser,
  listForAdmin,
  listAll,
  findById: store.findById,
  findBySlug,
  create,
  update,
  remove,
  countByStatus,
  countForAdmin,
};
