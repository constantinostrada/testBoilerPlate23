const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * GET /api/inventory
 *
 * Lists all inventory items.
 * By default, only non-archived items are returned.
 * Pass ?include_archived=true to include archived items.
 */
router.get('/', (req, res) => {
  const includeArchived = req.query.include_archived === 'true';
  const items = db.getItems(includeArchived);
  return res.status(200).json(items);
});

/**
 * GET /api/inventory/:itemId
 *
 * Returns a single inventory item by id.
 * Returns 404 if the item does not exist.
 */
router.get('/:itemId', (req, res) => {
  const { itemId } = req.params;
  const item = db.getItemById(itemId);

  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  return res.status(200).json(item);
});

/**
 * POST /api/inventory
 *
 * Creates a new inventory item.
 * Body: { name, quantity?, price? }
 */
router.post('/', (req, res) => {
  const { name, quantity, price } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Field "name" is required and must be a non-empty string' });
  }

  const item = db.createItem({ name: name.trim(), quantity, price });
  return res.status(201).json(item);
});

/**
 * DELETE /api/inventory/:itemId
 *
 * Soft-deletes (archives) an inventory item by setting isArchived = true.
 * The record is NOT physically removed from the database.
 *
 * Responses:
 *   200 OK           - item successfully archived (or was already archived - idempotent)
 *   404 Not Found    - no item with the given id exists
 */
router.delete('/:itemId', (req, res) => {
  const { itemId } = req.params;

  const item = db.archiveItem(itemId);

  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  return res.status(200).json({
    message: 'Item archived successfully',
    item,
  });
});

module.exports = router;
