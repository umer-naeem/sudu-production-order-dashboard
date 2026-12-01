require('dotenv').config();
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DEMO_USER = 'manager';
process.env.DEMO_PASSWORD = 'sudu2026';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { createApp } = require('../src/app');
const { clearAllOrders } = require('../src/services/orderService');
const { computePriorityScore } = require('../src/utils/priority');

const app = createApp();

function authHeader() {
  const token = jwt.sign({ sub: 'manager', role: 'manager' }, 'test-secret', {
    expiresIn: '1h',
  });
  return `Bearer ${token}`;
}

function futureDate(days = 5) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

beforeEach(() => {
  clearAllOrders();
});

describe('POST /api/orders', () => {
  it('creates a production order with a computed priority score', async () => {
    const dueDate = futureDate(3);
    const payload = {
      productName: 'Test Widget',
      quantity: 100,
      dueDate,
    };

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', authHeader())
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      productName: 'Test Widget',
      quantity: 100,
      status: 'Pending',
      dueDate,
    });
    expect(res.body.data.id).toBeDefined();
    expect(res.body.data.priorityScore).toBe(
      computePriorityScore(100, dueDate)
    );
  });

  it('rejects non-positive quantity', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', authHeader())
      .send({
        productName: 'Bad Qty',
        quantity: 0,
        dueDate: futureDate(),
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(
      res.body.details.some((d) => d.path.includes('quantity'))
    ).toBe(true);
  });

  it('rejects an invalid due date', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', authHeader())
      .send({
        productName: 'Bad Date',
        quantity: 10,
        dueDate: 'not-a-date',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });
});

describe('PATCH /api/orders/:id', () => {
  it('updates order status', async () => {
    const createRes = await request(app)
      .post('/api/orders')
      .set('Authorization', authHeader())
      .send({
        productName: 'Status Toggle Part',
        quantity: 25,
        dueDate: futureDate(),
      });

    const id = createRes.body.data.id;

    const res = await request(app)
      .patch(`/api/orders/${id}`)
      .set('Authorization', authHeader())
      .send({ status: 'In Progress' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('In Progress');
  });

  it('returns 404 for unknown order', async () => {
    const res = await request(app)
      .patch('/api/orders/nonexistent-id')
      .set('Authorization', authHeader())
      .send({ status: 'Completed' });

    expect(res.status).toBe(404);
  });
});

describe('GET /api/orders', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(401);
  });

  it('lists orders sorted by priority', async () => {
    await request(app)
      .post('/api/orders')
      .set('Authorization', authHeader())
      .send({
        productName: 'Low Priority',
        quantity: 10,
        dueDate: futureDate(30),
      });

    await request(app)
      .post('/api/orders')
      .set('Authorization', authHeader())
      .send({
        productName: 'High Priority',
        quantity: 500,
        dueDate: futureDate(1),
      });

    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0].productName).toBe('High Priority');
  });
});

describe('POST /api/auth/login', () => {
  it('returns a JWT for valid demo credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'manager', password: 'sudu2026' });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });
});
