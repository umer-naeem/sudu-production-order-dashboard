const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const dataDir = isServerless
  ? path.join('/tmp', 'sudu-orders-data')
  : path.join(__dirname, '../../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbFile =
  process.env.NODE_ENV === 'test'
    ? path.join(dataDir, 'orders.test.db')
    : path.join(dataDir, 'orders.db');

const db = new Database(dbFile);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      status TEXT NOT NULL CHECK (status IN ('Pending', 'In Progress', 'Completed')),
      due_date TEXT NOT NULL,
      priority_score REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_priority ON orders(priority_score DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_due_date ON orders(due_date);
  `);
}

initSchema();

module.exports = { db, initSchema, dbFile };
