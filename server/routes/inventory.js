const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

/**
 * GET /api/inventory
 * Query params:
 *   - search: filter by name (case-insensitive)
 *   - category: filter by category
 *   - status: filter by status
 *   - page: page number (default: 1)
 *   - limit: items per page (default: 20)
 *   - include_archived: include archived items (default: false)
 */
router.get('/', inventoryController.listInventory);

module.exports = router;
