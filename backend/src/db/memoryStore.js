const { v4: uuidv4 } = require('uuid');
const { computePriorityScore } = require('../utils/priority');

/** In-memory order store for serverless hosts where native SQLite cannot build. */
let orders = [];

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

const samples = [
  {
    productName: 'Aluminum Housing A12',
    quantity: 250,
    status: 'In Progress',
    dueDate: daysFromNow(3),
  },
  {
    productName: 'PCB Assembly Board X3',
    quantity: 1000,
    status: 'Pending',
    dueDate: daysFromNow(7),
  },
  {
    productName: 'Steel Bracket Kit',
    quantity: 80,
    status: 'Pending',
    dueDate: daysFromNow(1),
  },
  {
    productName: 'Gearbox Module M2',
    quantity: 40,
    status: 'Completed',
    dueDate: daysFromNow(14),
  },
  {
    productName: 'Sensor Mount Plate',
    quantity: 500,
    status: 'In Progress',
    dueDate: daysFromNow(5),
  },
];

function seedIfEmpty() {
  if (orders.length > 0) return;
  const now = new Date().toISOString();
  orders = samples.map((row) => ({
    id: uuidv4(),
    productName: row.productName,
    quantity: row.quantity,
    status: row.status,
    dueDate: row.dueDate,
    priorityScore: computePriorityScore(row.quantity, row.dueDate),
    createdAt: now,
    updatedAt: now,
  }));
}

function listOrders({ status } = {}) {
  let rows = [...orders];
  if (status) {
    rows = rows.filter((o) => o.status === status);
  }
  return rows.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return a.dueDate.localeCompare(b.dueDate);
  });
}

function getOrderById(id) {
  return orders.find((o) => o.id === id) || null;
}

function createOrder({ productName, quantity, dueDate }) {
  const now = new Date().toISOString();
  const order = {
    id: uuidv4(),
    productName,
    quantity,
    status: 'Pending',
    dueDate: new Date(dueDate).toISOString().slice(0, 10),
    priorityScore: computePriorityScore(quantity, dueDate),
    createdAt: now,
    updatedAt: now,
  };
  orders.push(order);
  return order;
}

function updateOrderStatus(id, status) {
  const order = getOrderById(id);
  if (!order) return null;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
}

function clearAllOrders() {
  orders = [];
}

module.exports = {
  seedIfEmpty,
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  clearAllOrders,
};
