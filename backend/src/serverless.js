require('dotenv').config();

// Native SQLite cannot build on Vercel Node 26 — use memory store.
process.env.USE_MEMORY_STORE = 'true';

const { seedIfEmpty } = require('./services/orderService');
const { createApp } = require('./app');

seedIfEmpty();

module.exports = createApp();
