const express = require('express');
const cors = require('cors');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/auth');
const { errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  // Reflect request Origin so the Vercel frontend (and aliases) can call the API.
  app.use(
    cors({
      origin: true,
      credentials: false,
    })
  );
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/orders', ordersRouter);

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
