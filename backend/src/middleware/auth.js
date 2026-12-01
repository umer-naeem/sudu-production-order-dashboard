const jwt = require('jsonwebtoken');
const { unauthorized } = require('../utils/errors');

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(unauthorized('Missing or invalid Authorization header'));
  }

  const token = header.slice(7);
  try {
    const secret = process.env.JWT_SECRET || 'dev-secret';
    req.user = jwt.verify(token, secret);
    return next();
  } catch {
    return next(unauthorized('Invalid or expired token'));
  }
}

module.exports = { authenticate };
