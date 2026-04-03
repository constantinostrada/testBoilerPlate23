const request = require('supertest');
const app = require('../index');

describe('GET /api/inventory', () => {
  describe('Default behavior', () => {
    it('should return a paginated list with default limit of 20', async () => {
      const res = await request(app).get('/api/inventory');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('pagination');
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeLessThanOrEqual(20);
    });

    it('should not include archived items by default', async () => {
      const res = await request(app).get('/api/inventory');
      expect(res.status).toBe(200);
      const hasArchived = res.body.data.some((item) => item.isArchived === true);
      expect(hasArchived).toBe(false);
    });

    it('should include pagination metadata', async () => {
      const res = await request(app).get('/api/inventory');
      expect(res.status).toBe(200);
      expect(res.body.pagination).toHaveProperty('total');
      expect(res.body.pagination).toHaveProperty('page');
      expect(res.body.pagination).toHaveProperty('limit');
      expect(res.body.pagination).toHaveProperty('totalPages');
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.limit).toBe(20);
    });
  });

  describe('Search filter', () => {
    it('should filter by name case-insensitively with ?search=macbook', async () => {
      const res = await request(app).get('/api/inventory?search=macbook');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      res.body.data.forEach((item) => {
        expect(item.name.toLowerCase()).toContain('macbook');
      });
    });

    it('should return empty results when search term has no matches', async () => {
      const res = await request(app).get('/api/inventory?search=xyznonexistent123');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
      expect(res.body.pagination.total).toBe(0);
    });

    it('should handle case-insensitive search (uppercase)', async () => {
      const res = await request(app).get('/api/inventory?search=MACBOOK');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('Category filter', () => {
    it('should filter by category with ?category=laptops', async () => {
      const res = await request(app).get('/api/inventory?category=laptops');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      res.body.data.forEach((item) => {
        expect(item.category.toLowerCase()).toBe('laptops');
      });
    });

    it('should return empty results for a non-existent category', async () => {
      const res = await request(app).get('/api/inventory?category=nonexistentcategory');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
    });
  });

  describe('Status filter', () => {
    it('should filter by status with ?status=disponible', async () => {
      const res = await request(app).get('/api/inventory?status=disponible');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      res.body.data.forEach((item) => {
        expect(item.status.toLowerCase()).toBe('disponible');
      });
    });

    it('should filter by status agotado', async () => {
      const res = await request(app).get('/api/inventory?status=agotado');
      expect(res.status).toBe(200);
      res.body.data.forEach((item) => {
        expect(item.status.toLowerCase()).toBe('agotado');
      });
    });
  });

  describe('Archived items', () => {
    it('should include archived items when ?include_archived=true', async () => {
      const res = await request(app).get('/api/inventory?include_archived=true');
      expect(res.status).toBe(200);
      const hasArchived = res.body.data.some((item) => item.isArchived === true);
      expect(hasArchived).toBe(true);
    });

    it('should NOT include archived items when include_archived is not set', async () => {
      const res = await request(app).get('/api/inventory');
      expect(res.status).toBe(200);
      const archivedItems = res.body.data.filter((item) => item.isArchived === true);
      expect(archivedItems.length).toBe(0);
    });

    it('should NOT include archived items when ?include_archived=false', async () => {
      const res = await request(app).get('/api/inventory?include_archived=false');
      expect(res.status).toBe(200);
      const archivedItems = res.body.data.filter((item) => item.isArchived === true);
      expect(archivedItems.length).toBe(0);
    });
  });

  describe('Pagination', () => {
    it('should return correct page 1 with limit 5', async () => {
      const res = await request(app).get('/api/inventory?page=1&limit=5');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(5);
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.limit).toBe(5);
    });

    it('should return correct page 2 with limit 5', async () => {
      const res = await request(app).get('/api/inventory?page=2&limit=5');
      expect(res.status).toBe(200);
      expect(res.body.pagination.page).toBe(2);
    });

    it('should return totalPages correctly', async () => {
      const res = await request(app).get('/api/inventory?limit=5');
      expect(res.status).toBe(200);
      const { total, limit, totalPages } = res.body.pagination;
      expect(totalPages).toBe(Math.ceil(total / limit));
    });

    it('should return 400 for invalid page parameter', async () => {
      const res = await request(app).get('/api/inventory?page=0');
      expect(res.status).toBe(400);
    });

    it('should return 400 for non-numeric page', async () => {
      const res = await request(app).get('/api/inventory?page=abc');
      expect(res.status).toBe(400);
    });

    it('should return 400 for limit exceeding 100', async () => {
      const res = await request(app).get('/api/inventory?limit=101');
      expect(res.status).toBe(400);
    });
  });

  describe('Combined filters', () => {
    it('should combine search and category filters', async () => {
      const res = await request(app).get('/api/inventory?search=macbook&category=laptops');
      expect(res.status).toBe(200);
      res.body.data.forEach((item) => {
        expect(item.name.toLowerCase()).toContain('macbook');
        expect(item.category.toLowerCase()).toBe('laptops');
      });
    });

    it('should combine category and status filters', async () => {
      const res = await request(app).get('/api/inventory?category=laptops&status=disponible');
      expect(res.status).toBe(200);
      res.body.data.forEach((item) => {
        expect(item.category.toLowerCase()).toBe('laptops');
        expect(item.status.toLowerCase()).toBe('disponible');
      });
    });
  });
});
