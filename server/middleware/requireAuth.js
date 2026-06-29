const { verifyToken } = require('../auth/tokens');
const { findById, sanitizeUser } = require('../auth/store');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const userId = verifyToken(token);

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const user = findById(userId);
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  req.user = sanitizeUser(user);
  req.userId = userId;
  next();
}

module.exports = requireAuth;
