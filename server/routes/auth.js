const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { hashPassword, verifyPassword } = require('../auth/password');
const { signToken } = require('../auth/tokens');
const {
  createBrandUser,
  createWalletUser,
  authenticate,
  findById,
  saveUser,
  listBrandUsers,
  updateUserProfile,
} = require('../auth/store');
const requireAuth = require('../middleware/requireAuth');
const { enrichBrandUser } = require('../lib/enrich');

const router = express.Router();

const uploadDir = path.join(__dirname, '../data/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: uploadDir });

function authResponse(user) {
  const token = signToken(user._id);
  return { user, token };
}

function handleError(res, error, fallback = 'Request failed') {
  const status = error.status || 500;
  return res.status(status).json({
    message: error.message || fallback,
  });
}

router.post('/validate-user-company', (_req, res) => {
  res.json({ isValid: true });
});

router.post('/register', (req, res) => {
  try {
    const { email, password, confirm_password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    if (confirm_password !== undefined && password !== confirm_password) {
      return res.status(400).json({ message: 'Passwords must match' });
    }

    const user = createBrandUser(req.body, hashPassword(password));
    return res.status(201).json(authResponse(user));
  } catch (error) {
    return handleError(res, error, 'Registration failed');
  }
});

router.post('/register-user', upload.single('avatar'), (req, res) => {
  try {
    const body = { ...req.body };
    const { email, password, confirm_password } = body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    if (confirm_password !== undefined && password !== confirm_password) {
      return res.status(400).json({ message: 'Passwords must match' });
    }

    if (req.file) {
      body.avatar = req.file.filename;
    }

    const user = createWalletUser(body, hashPassword(password));
    return res.status(201).json({
      lead: user,
      ...authResponse(user),
    });
  } catch (error) {
    return handleError(res, error, 'Registration failed');
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = authenticate(email, password, verifyPassword);
    return res.json(authResponse(user));
  } catch (error) {
    return handleError(res, error, 'Login failed');
  }
});

router.get('/profile', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.patch('/profile', requireAuth, (req, res) => {
  try {
    const user = updateUserProfile(req.userId, req.body || {});
    res.json({ user, model: user });
  } catch (error) {
    return handleError(res, error, 'Could not update profile');
  }
});

router.post('/add-address', requireAuth, (req, res) => {
  try {
    const { address, id } = req.body || {};
    const targetId = id || req.userId;
    if (targetId !== req.userId && !req.user.is_superadmin) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (!address) {
      return res.status(400).json({ message: 'address is required' });
    }
    const user = updateUserProfile(targetId, { wallet_address: address });
    res.json({ model: user, user });
  } catch (error) {
    return handleError(res, error, 'Could not save wallet address');
  }
});

router.get('/users/all', requireAuth, (req, res) => {
  if (!req.user.is_superadmin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json({ users: listBrandUsers().map(enrichBrandUser) });
});

router.post('/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }
  res.json({ message: 'If that email exists, a reset link has been sent.' });
});

router.post('/reset-password', (_req, res) => {
  res.json({ message: 'Password has been reset.' });
});

router.post('/update-password', requireAuth, (req, res) => {
  try {
    const { current_pass, new_password } = req.body || {};
    const record = findById(req.userId);

    if (!record || !verifyPassword(current_pass, record.passwordHash)) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    record.passwordHash = hashPassword(new_password);
    saveUser(record);
    return res.json({ message: 'Password updated' });
  } catch (error) {
    return handleError(res, error, 'Could not update password');
  }
});

module.exports = router;
