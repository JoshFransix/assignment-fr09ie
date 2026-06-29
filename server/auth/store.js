const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '../data');
const STORE_PATH = path.join(DATA_DIR, 'auth-store.json');

const defaultStore = () => ({ users: [] });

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
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed.users ? parsed : defaultStore();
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

function findByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  return readStore().users.find((u) => u.email === normalized) || null;
}

function findById(id) {
  return readStore().users.find((u) => u._id === id) || null;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return {
    ...safe,
    keyword_ids: Array.isArray(safe.keyword_ids) ? safe.keyword_ids : [],
  };
}

function saveUser(user) {
  const store = readStore();
  const index = store.users.findIndex((u) => u._id === user._id);
  if (index >= 0) {
    store.users[index] = user;
  } else {
    store.users.push(user);
  }
  writeStore(store);
  return sanitizeUser(user);
}

function normalizeWebsite(value) {
  if (!value || typeof value !== 'string') return value || '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function createBrandUser(payload, passwordHash) {
  const email = String(payload.email || '').trim().toLowerCase();
  if (findByEmail(email)) {
    const error = new Error('An account with this email already exists');
    error.status = 409;
    throw error;
  }

  const user = {
    _id: createId(),
    email,
    passwordHash,
    first_name: payload.first_name || '',
    last_name: payload.last_name || '',
    company: payload.company || '',
    job_title: payload.job_title || '',
    phone: payload.phone || '',
    company_location: payload.company_location || '',
    company_website: normalizeWebsite(payload.company_website) || '',
    confirmed: true,
    wallet: null,
    is_superadmin: false,
    kyb_passed: false,
    keyword_ids: [],
    created_at: new Date().toISOString(),
  };

  return saveUser(user);
}

function createWalletUser(payload, passwordHash) {
  const email = String(payload.email || '').trim().toLowerCase();
  if (findByEmail(email)) {
    const error = new Error('An account with this email already exists');
    error.status = 409;
    throw error;
  }

  const user = {
    _id: createId(),
    email,
    passwordHash,
    first_name: payload.first_name || '',
    last_name: payload.last_name || '',
    username: payload.username || '',
    birthday: payload.birthday || '',
    phone_number: payload.phone_number || '',
    avatar: payload.avatar || null,
    wallet_address: payload.wallet_address || null,
    confirmed: true,
    wallet: true,
    is_superadmin: false,
    kyb_passed: false,
    keyword_ids: [],
    created_at: new Date().toISOString(),
  };

  return saveUser(user);
}

function listAllUsers() {
  return readStore().users.map(sanitizeUser);
}

function listBrandUsers() {
  return readStore().users.filter((u) => !u.wallet).map(sanitizeUser);
}

function updateUserProfile(userId, updates) {
  const user = findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }

  const allowed = [
    'first_name',
    'last_name',
    'phone',
    'phone_number',
    'company',
    'job_title',
    'company_location',
    'company_website',
    'username',
    'birthday',
    'avatar',
    'wallet_address',
  ];

  allowed.forEach((key) => {
    if (updates[key] !== undefined) {
      user[key] = key === 'company_website' ? normalizeWebsite(updates[key]) : updates[key];
    }
  });

  return saveUser(user);
}

function authenticate(email, password, verifyPassword) {
  const user = findByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    const error = new Error('Invalid email or password');
    error.status = 401;
    throw error;
  }
  return sanitizeUser(user);
}

module.exports = {
  findByEmail,
  findById,
  sanitizeUser,
  saveUser,
  createBrandUser,
  createWalletUser,
  authenticate,
  listAllUsers,
  listBrandUsers,
  updateUserProfile,
};
