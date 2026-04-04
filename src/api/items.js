'use strict';

const express = require('express');

const router = express.Router();

// ── Pagination constants ────────────────────────────────────────────────────
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

// ── In-memory inventory dataset ─────────────────────────────────────────────
// In a production application this would be backed by a database.
const inventoryItems = [
  { id: 'itm-001', name: 'Wireless Mouse',              category: 'electronics', description: 'Ergonomic wireless mouse with adjustable DPI.',               price: 24.99,  stock: 42  },
  { id: 'itm-002', name: 'Mechanical Keyboard',          category: 'electronics', description: 'Compact mechanical keyboard with blue switches.',             price: 79.99,  stock: 18  },
  { id: 'itm-003', name: 'USB-C Hub',                   category: 'electronics', description: '7-in-1 USB-C hub with HDMI and USB 3.0 ports.',              price: 39.99,  stock: 30  },
  { id: 'itm-004', name: 'Webcam HD',                   category: 'electronics', description: '1080p USB webcam with built-in microphone.',                  price: 49.99,  stock: 22  },
  { id: 'itm-005', name: 'Portable SSD',                category: 'electronics', description: '1 TB USB-C portable solid-state drive.',                      price: 119.99, stock: 14  },
  { id: 'itm-006', name: 'Bluetooth Speaker',           category: 'electronics', description: 'Portable speaker with 12-hour battery life.',                 price: 59.99,  stock: 27  },
  { id: 'itm-007', name: 'Noise-Cancelling Headphones', category: 'electronics', description: 'Over-ear ANC headphones with 30-hour battery.',               price: 149.99, stock: 10  },
  { id: 'itm-008', name: 'Laptop Stand',                category: 'electronics', description: 'Aluminium foldable laptop stand for better ergonomics.',       price: 24.99,  stock: 16  },
  { id: 'itm-009', name: 'Office Chair',                category: 'furniture',   description: 'Adjustable ergonomic chair with lumbar support.',              price: 199.00, stock: 12  },
  { id: 'itm-010', name: 'Standing Desk',               category: 'furniture',   description: 'Electric height-adjustable standing desk.',                   price: 329.00, stock: 6   },
  { id: 'itm-011', name: 'Desk Lamp',                   category: 'furniture',   description: 'LED desk lamp with adjustable colour temperature and dimmer.', price: 29.50,  stock: 25  },
  { id: 'itm-012', name: 'Monitor Stand',               category: 'furniture',   description: 'Aluminium monitor stand with cable management drawer.',        price: 39.00,  stock: 20  },
  { id: 'itm-013', name: 'Whiteboard',                  category: 'furniture',   description: 'Magnetic dry-erase whiteboard, 90 × 60 cm.',                  price: 89.00,  stock: 7   },
  { id: 'itm-014', name: 'Filing Cabinet',              category: 'furniture',   description: 'Two-drawer metal filing cabinet with lock.',                   price: 159.00, stock: 4   },
  { id: 'itm-015', name: 'Notebook Pack',               category: 'stationery',  description: 'Set of 3 A5 dotted hardcover notebooks.',                     price: 11.99,  stock: 80  },
  { id: 'itm-016', name: 'Gel Pens',                    category: 'stationery',  description: 'Pack of 12 assorted colour gel pens.',                        price: 7.49,   stock: 120 },
  { id: 'itm-017', name: 'Sticky Notes',                category: 'stationery',  description: 'Assorted multicolour sticky notes, 400 sheets.',              price: 5.25,   stock: 200 },
  { id: 'itm-018', name: 'Printer Paper',               category: 'stationery',  description: '500 sheets of A4 80 gsm printer paper.',                     price: 6.00,   stock: 150 },
  { id: 'itm-019', name: 'Desk Organiser',              category: 'stationery',  description: 'Mesh desk organiser for pens, scissors, and supplies.',       price: 12.00,  stock: 60  },
  { id: 'itm-020', name: 'Cable Clips',                 category: 'stationery',  description: 'Set of 20 self-adhesive cable management clips.',             price: 4.50,   stock: 300 }
];

// ── Helper: parse and validate a positive integer query param ───────────────
function parsePositiveInt(raw, defaultValue) {
  if (raw === undefined || raw === null || raw === '') {
    return defaultValue;
  }
  const parsed = parseInt(raw, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return null; // signals a validation error
  }
  return parsed;
}

/**
 * GET /api/items
 *
 * Query parameters:
 *   search   {string}  Case-insensitive substring match against name and description.
 *   category {string}  Case-insensitive exact match against category.
 *   page     {number}  1-based page number (default: 1).
 *   limit    {number}  Items per page, 1–100 (default: 10).
 *
 * Response shape:
 *   {
 *     data: Item[],
 *     pagination: { page, limit, totalItems, totalPages, hasNextPage, hasPrevPage },
 *     filters:    { search, category }
 *   }
 */
router.get('/', (req, res) => {
  try {
    // ── Parse & validate pagination params ──────────────────────────────────
    const rawPage  = req.query.page;
    const rawLimit = req.query.limit;

    const page  = parsePositiveInt(rawPage,  DEFAULT_PAGE);
    const limit = parsePositiveInt(rawLimit, DEFAULT_LIMIT);

    if (page === null) {
      return res.status(400).json({
        error: '"page" must be a positive integer.'
      });
    }
    if (limit === null) {
      return res.status(400).json({
        error: '"limit" must be a positive integer.'
      });
    }

    const safeLimitNum = Math.min(limit, MAX_LIMIT);

    // ── Parse filter params ──────────────────────────────────────────────────
    const rawSearch   = typeof req.query.search   === 'string' ? req.query.search.trim()   : '';
    const rawCategory = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const searchTerm  = rawSearch.toLowerCase();
    const categoryKey = rawCategory.toLowerCase();

    // ── Apply filters ────────────────────────────────────────────────────────
    let results = inventoryItems;

    if (categoryKey) {
      results = results.filter(
        (item) => item.category.toLowerCase() === categoryKey
      );
    }

    if (searchTerm) {
      results = results.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm) ||
          item.description.toLowerCase().includes(searchTerm)
      );
    }

    // ── Paginate ─────────────────────────────────────────────────────────────
    const totalItems = results.length;
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / safeLimitNum);
    const startIndex = (page - 1) * safeLimitNum;
    const pageItems  = results.slice(startIndex, startIndex + safeLimitNum);

    // ── Respond ──────────────────────────────────────────────────────────────
    return res.status(200).json({
      data: pageItems,
      pagination: {
        page,
        limit:       safeLimitNum,
        totalItems,
        totalPages,
        hasNextPage: totalPages > 0 && page < totalPages,
        hasPrevPage: page > 1
      },
      filters: {
        search:   rawSearch   || null,
        category: rawCategory || null
      }
    });
  } catch (err) {
    console.error('GET /api/items error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
module.exports.inventoryItems = inventoryItems; // exported for testing
