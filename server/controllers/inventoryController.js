const inventoryService = require('../services/inventoryService');

/**
 * GET /api/inventory
 * Returns a paginated list of inventory items with optional filters.
 */
async function listInventory(req, res) {
  try {
    const {
      search = '',
      category = '',
      status = '',
      page = '1',
      limit = '20',
      include_archived = 'false',
    } = req.query;

    // Parse and validate pagination params
    const parsedPage = parseInt(page, 10);
    const parsedLimit = parseInt(limit, 10);

    if (isNaN(parsedPage) || parsedPage < 1) {
      return res.status(400).json({ error: 'Invalid page parameter. Must be a positive integer.' });
    }

    if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
      return res.status(400).json({ error: 'Invalid limit parameter. Must be between 1 and 100.' });
    }

    const includeArchived = include_archived === 'true';

    const filters = {
      search: search.trim(),
      category: category.trim(),
      status: status.trim(),
      includeArchived,
    };

    const result = inventoryService.getInventory(filters, parsedPage, parsedLimit);

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error listing inventory:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { listInventory };
