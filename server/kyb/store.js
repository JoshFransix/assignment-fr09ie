const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { findById: findUserById, saveUser, sanitizeUser } = require('../auth/store');
const { enrichBrandUser } = require('../lib/enrich');

const DATA_DIR = path.join(__dirname, '../data');
const STORE_PATH = path.join(DATA_DIR, 'kyb-store.json');

const defaultStore = () => ({ records: [] });

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(defaultStore(), null, 2), 'utf8');
  }
}

function readStore() {
  ensureStore();
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return parsed.records ? parsed : defaultStore();
  } catch {
    return defaultStore();
  }
}

function writeStore(store) {
  ensureStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function createId() {
  return crypto.randomUUID();
}

function findById(id) {
  return readStore().records.find((r) => r._id === id) || null;
}

function findByUserId(userId) {
  return readStore().records.find((r) => r.user_id === userId) || null;
}

function findByIdOrUserId(id) {
  return findById(id) || findByUserId(id);
}

function withUser(record) {
  if (!record) return null;
  const user = enrichBrandUser(sanitizeUser(findUserById(record.user_id)));
  return { ...record, user };
}

function saveRecord(record) {
  const store = readStore();
  const index = store.records.findIndex((r) => r._id === record._id);
  record.updated_at = new Date().toISOString();
  if (index >= 0) {
    store.records[index] = record;
  } else {
    record.created_at = record.created_at || record.updated_at;
    store.records.push(record);
  }
  writeStore(store);
  return record;
}

function getOrCreateForUser(userId) {
  let record = findByUserId(userId);
  const user = findUserById(userId);
  if (!record && user) {
    record = saveRecord({
      _id: createId(),
      user_id: userId,
      state: 'rejected',
      company_name: user.company || '',
      company_location: user.company_location || '',
      industry: '',
      registration_number: '',
      tax_id: '',
      established_date: '',
      company_website: user.company_website || '',
      message: '',
    });
  }
  return record;
}

function upsertForUser(userId, payload) {
  const existing = getOrCreateForUser(userId);
  return saveRecord({
    ...existing,
    ...payload,
    user_id: userId,
    state: payload.state || 'new',
  });
}

function listAll() {
  return readStore().records.map(withUser).filter(Boolean);
}

function setApproval(id, { state, message }) {
  const record = findByIdOrUserId(id);
  if (!record) {
    const error = new Error('KYB record not found');
    error.status = 404;
    throw error;
  }

  record.state = state;
  if (message !== undefined) {
    record.message = message;
  }
  saveRecord(record);

  const user = findUserById(record.user_id);
  if (user) {
    user.kyb_passed = state === 'accepted';
    saveUser(user);
  }

  return withUser(record);
}

module.exports = {
  findById,
  findByUserId,
  findByIdOrUserId,
  getOrCreateForUser,
  upsertForUser,
  listAll,
  setApproval,
  withUser,
};
