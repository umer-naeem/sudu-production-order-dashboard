const jwt = require('jsonwebtoken');
const { unauthorized } = require('../utils/errors');

function login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    const demoUser = process.env.DEMO_USER || 'manager';
    const demoPassword = process.env.DEMO_PASSWORD || 'sudu2026';

    if (username !== demoUser || password !== demoPassword) {
      throw unauthorized('Invalid credentials');
    }

    const secret = process.env.JWT_SECRET || 'dev-secret';
    const token = jwt.sign(
      { sub: username, role: 'manager' },
      secret,
      { expiresIn: '8h' }
    );

    res.json({
      data: {
        token,
        user: { username, role: 'manager' },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { login };
