'use strict';

const request = require('supertest');
const { app, server } = require('../server');

afterAll((done) => {
  server.close(done);
});

// Reset inventory to known state before each test
beforeEach(async () => {
  await request(app).patch('/api/items/item-1/stock').send({ operation: 'set', amount: 100 });
  await request(app).patch('/api/items/item-2/stock').send({ operation: 'set', amount: 50 });
  await request(app).patch('/api/items/item-3/stock').send({ operation: 'set', amount: 0 });
});

describe('PATCH /api/items/:id/stock', () => {

  // ---------------------------------------------------------------------------
  // increment
  // ---------------------------------------------------------------------------
  describe('operation: increment', () => {
    it('should increment stock by the given amount', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment', amount: 10 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(110);
      expect(res.body.previousStock).toBe(100);
      expect(res.body.item.stock).toBe(110);
    });

    it('should allow incrementing by 0 (no-op)', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment', amount: 0 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(100);
    });

    it('should increment stock that is currently at zero', async () => {
      const res = await request(app)
        .patch('/api/items/item-3/stock')
        .send({ operation: 'increment', amount: 5 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(5);
    });
  });

  // ---------------------------------------------------------------------------
  // decrement
  // ---------------------------------------------------------------------------
  describe('operation: decrement', () => {
    it('should decrement stock by the given amount', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'decrement', amount: 30 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(70);
      expect(res.body.previousStock).toBe(100);
    });

    it('should allow decrementing to exactly 0', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'decrement', amount: 100 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(0);
    });

    it('should return 422 when decrement would produce negative stock', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'decrement', amount: 200 });

      expect(res.status).toBe(422);
      expect(res.body.error).toBe('Unprocessable Entity');
    });

    it('should return 422 when decrementing from zero', async () => {
      const res = await request(app)
        .patch('/api/items/item-3/stock')
        .send({ operation: 'decrement', amount: 1 });

      expect(res.status).toBe(422);
    });

    it('should allow decrementing by 0 (no-op)', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'decrement', amount: 0 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(100);
    });
  });

  // ---------------------------------------------------------------------------
  // set
  // ---------------------------------------------------------------------------
  describe('operation: set', () => {
    it('should set stock to the absolute value provided', async () => {
      const res = await request(app)
        .patch('/api/items/item-2/stock')
        .send({ operation: 'set', amount: 200 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(200);
    });

    it('should allow setting stock to 0', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'set', amount: 0 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(0);
    });

    it('should overwrite any existing non-zero stock', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'set', amount: 999 });

      expect(res.status).toBe(200);
      expect(res.body.newStock).toBe(999);
    });
  });

  // ---------------------------------------------------------------------------
  // 404 – item not found
  // ---------------------------------------------------------------------------
  describe('item not found', () => {
    it('should return 404 for a non-existent item', async () => {
      const res = await request(app)
        .patch('/api/items/does-not-exist/stock')
        .send({ operation: 'increment', amount: 1 });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Not Found');
    });
  });

  // ---------------------------------------------------------------------------
  // Validation – operation
  // ---------------------------------------------------------------------------
  describe('validation: operation', () => {
    it('should return 400 when operation is missing', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ amount: 5 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Bad Request');
    });

    it('should return 400 for an unrecognised operation', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'multiply', amount: 5 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Bad Request');
    });

    it('should return 400 when operation is null', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: null, amount: 5 });

      expect(res.status).toBe(400);
    });
  });

  // ---------------------------------------------------------------------------
  // Validation – amount
  // ---------------------------------------------------------------------------
  describe('validation: amount', () => {
    it('should return 400 when amount is missing', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Bad Request');
    });

    it('should return 400 when amount is negative', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment', amount: -5 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Bad Request');
    });

    it('should return 400 when amount is a float', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment', amount: 1.5 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Bad Request');
    });

    it('should return 400 when amount is a string', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment', amount: 'ten' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Bad Request');
    });

    it('should return 400 when amount is null', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment', amount: null });

      expect(res.status).toBe(400);
    });
  });

  // ---------------------------------------------------------------------------
  // Response shape
  // ---------------------------------------------------------------------------
  describe('response shape', () => {
    it('should include message, item, previousStock, newStock, operation and amount', async () => {
      const res = await request(app)
        .patch('/api/items/item-1/stock')
        .send({ operation: 'increment', amount: 5 });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('message');
      expect(res.body).toHaveProperty('item');
      expect(res.body).toHaveProperty('previousStock');
      expect(res.body).toHaveProperty('newStock');
      expect(res.body).toHaveProperty('operation', 'increment');
      expect(res.body).toHaveProperty('amount', 5);
    });
  });
});

// ---------------------------------------------------------------------------
// GET /api/items
// ---------------------------------------------------------------------------
describe('GET /api/items', () => {
  it('should return a list of all inventory items', async () => {
    const res = await request(app).get('/api/items');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('stock');
  });
});
