const { notFound } = require('../utils/errors');

const useMemory =
  Boolean(process.env.VERCEL) || process.env.USE_MEMORY_STORE === 'true';

let sqliteService = null;
let memoryStore = null;

if (useMemory) {
  memoryStore = require('../db/memoryStore');
} else {
  try {
    sqliteService = require('./orderService.sqlite');
  } catch (err) {
    console.warn(
      '[orders] SQLite unavailable, falling back to memory store:',
      err.message
    );
    memoryStore = require('../db/memoryStore');
  }
}

function listOrders(options) {
  if (memoryStore) return memoryStore.listOrders(options);
  return sqliteService.listOrders(options);
}

function getOrderById(id) {
  const order = memoryStore
    ? memoryStore.getOrderById(id)
    : sqliteService.getOrderById(id);
  if (!order) {
    throw notFound(`Order ${id} not found`);
  }
  return order;
}

function createOrder(payload) {
  if (memoryStore) return memoryStore.createOrder(payload);
  return sqliteService.createOrder(payload);
}

function updateOrderStatus(id, status) {
  getOrderById(id);
  if (memoryStore) {
    return memoryStore.updateOrderStatus(id, status);
  }
  return sqliteService.updateOrderStatus(id, status);
}

function clearAllOrders() {
  if (memoryStore) return memoryStore.clearAllOrders();
  return sqliteService.clearAllOrders();
}

function seedIfEmpty() {
  if (memoryStore) return memoryStore.seedIfEmpty();
  return sqliteService.seedIfEmpty();
}

module.exports = {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  clearAllOrders,
  seedIfEmpty,
};
