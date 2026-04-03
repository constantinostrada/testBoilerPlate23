/**
 * Integration tests for /api/inventory routes.
 *
 * Run with: npx jest server/routes/inventory.test.js
 * (requires jest and supertest to be installed)
 */

const request = require('supertest');
const express = require('express');

// ---- Build a fresh app + db for each test suite ----

function buildApp() {
  // Re-require with cache busted so each suite gets a fresh db
  jest.resetModules();
  const app = express();
  app.use(express.json());
  const router = require('./inventory');
  app.use('/api/inventory', router);
  return app;
}

describe('GET /api/inventory', () => {
  let app;
  beforeEach(() => { app = buildApp(); });

  it('returns 200 and only non-archived items by default', async () => {
    const res = await request(app).get('/api/inventory');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    res.body.forEach((item) => {
      expect(item.isArchived).toBe(false);
    });
  });

  it('includes archived items when ?include_archived=true', async () => {
    // Archive one item first
    await request(app).delete('/api/inventory/1');
    const res = await request(app).get('/api/inventory?include_archived=true');
    expect(res.status).toBe(200);
    const archived = res.body.filter((i) => i.isArchived);
    expect(archived.length).toBeGreaterThan(0);
  });

  it('excludes archived items when ?include_archived=false (explicit)', async () => {
    await request(app).delete('/api/inventory/1');
    const res = await request(app).get('/api/inventory?include_archived=false');
    expect(res.status).toBe(200);
    res.body.forEach((item) => {
      expect(item.isArchived).toBe(false);
    });
  });
});

describe('DELETE /api/inventory/:itemId', () => {
  let app;
  beforeEach(() => { app = buildApp(); });

  it('returns 200 and sets isArchived=true for existing item', async () => {
    const res = await request(app).delete('/api/inventory/1');
    expect(res.status).toBe(200);
    expect(res.body.item.isArchived).toBe(true);
    expect(res.body.item.id).toBe('1');
  });

  it('returns a success message in the response body', async () => {
    const res = await request(app).delete('/api/inventory/1');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Item archived successfully');
  });

  it('does NOT physically remove the record from the database', async () => {
    await request(app).delete('/api/inventory/1');
    // Still accessible via ?include_archived=true
    const res = await request(app).get('/api/inventory?include_archived=true');
    const found = res.body.find((i) => i.id === '1');
    expect(found).toBeDefined();
    expect(found.isArchived).toBe(true);
  });

  it('archived item no longer appears in default GET /api/inventory', async () => {
    await request(app).delete('/api/inventory/1');
    const res = await request(app).get('/api/inventory');
    const found = res.body.find((i) => i.id === '1');
    expect(found).toBeUndefined();
  });

  it('returns 404 when itemId does not exist', async () => {
    const res = await request(app).delete('/api/inventory/9999');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  it('is idempotent - archiving an already-archived item returns 200', async () => {
    await request(app).delete('/api/inventory/1');
    const res = await request(app).delete('/api/inventory/1');
    expect(res.status).toBe(200);
    expect(res.body.item.isArchived).toBe(true);
  });

  it('updatedAt is set when archiving', async () => {
    const res = await request(app).delete('/api/inventory/2');
    expect(res.status).toBe(200);
    expect(res.body.item.updatedAt).toBeDefined();
  });
});

describe('GET /api/inventory/:itemId', () => {
  let app;
  beforeEach(() => { app = buildApp(); });

  it('returns 200 and the item when it exists', async () => {
    const res = await request(app).get('/api/inventory/1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('1');
  });

  it('returns 404 when item does not exist', async () => {
    const res = await request(app).get('/api/inventory/9999');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/inventory', () => {
  let app;
  beforeEach(() => { app = buildApp(); });

  it('creates a new item and returns 201', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .send({ name: 'New Widget', quantity: 10, price: 5.99 });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('New Widget');
    expect(res.body.isArchived).toBe(false);
  });

  it('returns 400 when name is missing', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .send({ quantity: 10 });
    expect(res.status).toBe(400);
  });

  it('returns 400 when name is an empty string', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .send({ name: '   ' });
    expect(res.status).toBe(400);
  });

  it('new items default to isArchived=false and appear in default listing', async () => {
    await request(app)
      .post('/api/inventory')
      .send({ name: 'Brand New Item' });
    const listRes = await request(app).get('/api/inventory');
    const found = listRes.body.find((i) => i.name === 'Brand New Item');
    expect(found).toBeDefined();
    expect(found.isArchived).toBe(false);
  });
});
