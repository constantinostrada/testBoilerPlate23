'use strict';

/**
 * Tests for GET /api/items
 *
 * Run with: node --test src/api/items.test.js
 * (requires Node.js >= 18)
 */

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../../server');

// ── Test helpers ────────────────────────────────────────────────────────────

let server;
let baseUrl;

before((done) => {
  server = app.listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
    done();
  });
});

after((done) => {
  server.close(done);
});

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`${baseUrl}${path}`, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('GET /api/items', () => {

  describe('default response (no filters)', () => {
    it('returns HTTP 200', async () => {
      const { status } = await get('/api/items');
      assert.equal(status, 200);
    });

    it('returns a data array', async () => {
      const { body } = await get('/api/items');
      assert.ok(Array.isArray(body.data), 'body.data should be an array');
    });

    it('returns at most 10 items by default', async () => {
      const { body } = await get('/api/items');
      assert.ok(body.data.length <= 10);
    });

    it('includes pagination metadata', async () => {
      const { body } = await get('/api/items');
      const p = body.pagination;
      assert.equal(typeof p.page,       'number');
      assert.equal(typeof p.limit,      'number');
      assert.equal(typeof p.totalItems, 'number');
      assert.equal(typeof p.totalPages, 'number');
      assert.equal(typeof p.hasNextPage,'boolean');
      assert.equal(typeof p.hasPrevPage,'boolean');
    });

    it('defaults to page 1', async () => {
      const { body } = await get('/api/items');
      assert.equal(body.pagination.page, 1);
    });

    it('defaults to limit 10', async () => {
      const { body } = await get('/api/items');
      assert.equal(body.pagination.limit, 10);
    });

    it('includes a filters object', async () => {
      const { body } = await get('/api/items');
      assert.ok(body.filters !== undefined);
    });
  });

  describe('category filter', () => {
    it('filters by category (electronics)', async () => {
      const { body } = await get('/api/items?category=electronics&limit=100');
      assert.ok(body.data.length > 0, 'should find some electronics');
      body.data.forEach((item) => {
        assert.equal(item.category.toLowerCase(), 'electronics');
      });
    });

    it('filters by category (furniture)', async () => {
      const { body } = await get('/api/items?category=furniture&limit=100');
      assert.ok(body.data.length > 0, 'should find some furniture');
      body.data.forEach((item) => {
        assert.equal(item.category.toLowerCase(), 'furniture');
      });
    });

    it('is case-insensitive (ELECTRONICS matches electronics)', async () => {
      const { body: lower } = await get('/api/items?category=electronics&limit=100');
      const { body: upper } = await get('/api/items?category=ELECTRONICS&limit=100');
      assert.equal(lower.pagination.totalItems, upper.pagination.totalItems);
    });

    it('returns empty data for unknown category', async () => {
      const { body } = await get('/api/items?category=nonexistent');
      assert.equal(body.data.length, 0);
      assert.equal(body.pagination.totalItems, 0);
    });

    it('reflects the category filter in the filters object', async () => {
      const { body } = await get('/api/items?category=stationery');
      assert.equal(body.filters.category, 'stationery');
    });
  });

  describe('search filter', () => {
    it('matches items by name (case-insensitive)', async () => {
      const { body } = await get('/api/items?search=keyboard&limit=100');
      assert.ok(body.data.length > 0, 'should find keyboard-related items');
      body.data.forEach((item) => {
        const haystack = (item.name + ' ' + item.description).toLowerCase();
        assert.ok(haystack.includes('keyboard'), `item "${item.name}" should match search`);
      });
    });

    it('matches items by description', async () => {
      const { body } = await get('/api/items?search=lumbar&limit=100');
      assert.ok(body.data.length > 0, 'should find items with "lumbar" in description');
    });

    it('is case-insensitive', async () => {
      const { body: lower } = await get('/api/items?search=mouse&limit=100');
      const { body: upper } = await get('/api/items?search=MOUSE&limit=100');
      assert.equal(lower.pagination.totalItems, upper.pagination.totalItems);
    });

    it('returns empty data for a search with no matches', async () => {
      const { body } = await get('/api/items?search=xyzzy_no_match_ever');
      assert.equal(body.data.length, 0);
      assert.equal(body.pagination.totalItems, 0);
    });

    it('reflects the search term in the filters object', async () => {
      const { body } = await get('/api/items?search=lamp');
      assert.equal(body.filters.search, 'lamp');
    });
  });

  describe('combined search + category filter', () => {
    it('applies both filters together', async () => {
      const { body } = await get('/api/items?category=electronics&search=keyboard&limit=100');
      assert.ok(body.data.length > 0);
      body.data.forEach((item) => {
        assert.equal(item.category.toLowerCase(), 'electronics');
        const haystack = (item.name + ' ' + item.description).toLowerCase();
        assert.ok(haystack.includes('keyboard'));
      });
    });

    it('returns empty when search matches items outside the filtered category', async () => {
      // "cable" appears in electronics (USB-C Hub) and stationery (Cable Clips);
      // filtering to furniture should yield nothing for "cable" (no furniture with cable in name/desc).
      const { body } = await get('/api/items?category=furniture&search=gel+pens&limit=100');
      assert.equal(body.data.length, 0);
    });
  });

  describe('pagination', () => {
    it('respects custom limit', async () => {
      const { body } = await get('/api/items?limit=5');
      assert.ok(body.data.length <= 5);
      assert.equal(body.pagination.limit, 5);
    });

    it('returns the second page', async () => {
      const { body: page1 } = await get('/api/items?limit=5&page=1');
      const { body: page2 } = await get('/api/items?limit=5&page=2');
      // IDs on page 2 should not appear on page 1
      const ids1 = new Set(page1.data.map((i) => i.id));
      page2.data.forEach((item) => {
        assert.ok(!ids1.has(item.id), `item ${item.id} should not appear on both pages`);
      });
    });

    it('hasNextPage is true when more pages exist', async () => {
      const { body } = await get('/api/items?limit=1&page=1');
      assert.equal(body.pagination.hasNextPage, true);
    });

    it('hasPrevPage is false on first page', async () => {
      const { body } = await get('/api/items?page=1');
      assert.equal(body.pagination.hasPrevPage, false);
    });

    it('hasPrevPage is true on subsequent pages', async () => {
      const { body } = await get('/api/items?limit=5&page=2');
      assert.equal(body.pagination.hasPrevPage, true);
    });

    it('caps limit at 100', async () => {
      const { body } = await get('/api/items?limit=500');
      assert.equal(body.pagination.limit, 100);
    });

    it('returns empty data array for out-of-range page', async () => {
      const { body } = await get('/api/items?page=9999');
      assert.equal(body.data.length, 0);
    });
  });

  describe('input validation', () => {
    it('returns 400 for non-integer page', async () => {
      const { status } = await get('/api/items?page=abc');
      assert.equal(status, 400);
    });

    it('returns 400 for zero page', async () => {
      const { status } = await get('/api/items?page=0');
      assert.equal(status, 400);
    });

    it('returns 400 for negative page', async () => {
      const { status } = await get('/api/items?page=-1');
      assert.equal(status, 400);
    });

    it('returns 400 for non-integer limit', async () => {
      const { status } = await get('/api/items?limit=abc');
      assert.equal(status, 400);
    });

    it('returns 400 for zero limit', async () => {
      const { status } = await get('/api/items?limit=0');
      assert.equal(status, 400);
    });
  });
});
