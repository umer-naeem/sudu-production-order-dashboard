require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const { db } = require('./connection');
const { computePriorityScore } = require('../utils/priority');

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

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function seed({ reset = true } = {}) {
  if (reset) {
    db.prepare('DELETE FROM orders').run();
  }

  const insert = db.prepare(`
    INSERT INTO orders
      (id, product_name, quantity, status, due_date, priority_score, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = new Date().toISOString();

  const tx = db.transaction((rows) => {
    for (const row of rows) {
      const priorityScore = computePriorityScore(row.quantity, row.dueDate);
      insert.run(
        uuidv4(),
        row.productName,
        row.quantity,
        row.status,
        row.dueDate,
        priorityScore,
        now,
        now
      );
    }
  });

  tx(samples);
  console.log(`Seeded ${samples.length} production orders.`);
}

function seedIfEmpty() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM orders').get();
  if (Number(count) === 0) {
    seed({ reset: false });
  }
}

if (require.main === module) {
  seed({ reset: true });
}

module.exports = { seed, seedIfEmpty };
