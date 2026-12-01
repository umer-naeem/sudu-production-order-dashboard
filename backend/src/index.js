require('dotenv').config();

const useMemory =
  Boolean(process.env.VERCEL) || process.env.USE_MEMORY_STORE === 'true';

if (!useMemory) {
  require('./db/connection');
}

const { seedIfEmpty } = require('./services/orderService');
const { createApp } = require('./app');

seedIfEmpty();

const port = Number(process.env.PORT) || 3001;
const app = createApp();

app.listen(port, () => {
  console.log(`Production Orders API listening on http://localhost:${port}`);
});
