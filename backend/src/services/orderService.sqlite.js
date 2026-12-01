const { v4: uuidv4 } = require('uuid');
const { db } = require('../db/connection');
const { computePriorityScore } = require('../utils/priority');
const { notFound } = require('../utils/errors');

function mapRow(row) {
  return {
    id: row.id,
    productName: row.product_name,
    quantity: row.quantity,
    status: row.status,
    dueDate: row.due_date,
    priorityScore: row.priority_score,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function listOrders({ status } = {}) {
  let sql = 'SELECT * FROM orders';
  const params = [];

  if (status) {
    sql += ' WHERE status = ?';
    params.push(status);
  }

  sql += ' ORDER BY priority_score DESC, due_date ASC';

  const rows = db.prepare(sql).all(...params);
  return rows.map(mapRow);
}

function getOrderById(id) {
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  return row ? mapRow(row) : null;
}

function createOrder({ productName, quantity, dueDate }) {
  const id = uuidv4();
  const now = new Date().toISOString();
  const priorityScore = computePriorityScore(quantity, dueDate);
  const normalizedDue = new Date(dueDate).toISOString().slice(0, 10);

  db.prepare(
    `INSERT INTO orders
      (id, product_name, quantity, status, due_date, priority_score, created_at, updated_at)
     VALUES (?, ?, ?, 'Pending', ?, ?, ?, ?)`
  ).run(id, productName, quantity, normalizedDue, priorityScore, now, now);

  return getOrderById(id);
}

function updateOrderStatus(id, status) {
  const existing = getOrderById(id);
  if (!existing) {
    throw notFound(`Order ${id} not found`);
  }
  const now = new Date().toISOString();

  db.prepare(
    'UPDATE orders SET status = ?, updated_at = ? WHERE id = ?'
  ).run(status, now, id);

  return getOrderById(id);
}

function clearAllOrders() {
  db.prepare('DELETE FROM orders').run();
}

function seedIfEmpty() {
  const { seedIfEmpty: seedDb } = require('../db/seed');
  seedDb();
}

module.exports = {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  clearAllOrders,
  seedIfEmpty,
  mapRow,
};
