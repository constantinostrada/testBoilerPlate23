'use strict';

const express = require('express');

const app = express();

// Named constants
const PORT = process.env.PORT || 3000;
const VALID_OPERATIONS = ['increment', 'decrement', 'set'];
const MIN_STOCK_LEVEL = 0;
const MAX_BODY_SIZE = '1mb';

app.use(express.json({ limit: MAX_BODY_SIZE }));

// In-memory inventory store
const inventory = {
  'item-1': { id: 'item-1', name: 'Widget A', stock: 100 },
  'item-2': { id: 'item-2', name: 'Gadget B', stock: 50 },
  'item-3': { id: 'item-3', name: 'Component C', stock: 0 },
};

/**
 * Validates that a value is a non-negative integer.
 * @param {*} value
 * @returns {boolean}
 */
function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= MIN_STOCK_LEVEL;
}

/**
 * Computes the new stock level based on the operation and amount.
 * Returns an object with { newStock } on success or { error, statusCode } on failure.
 * @param {number} currentStock
 * @param {string} operation
 * @param {number} amount
 * @returns {{ newStock: number } | { error: string, statusCode: number }}
 */
function computeNewStock(currentStock, operation, amount) {
  let newStock;

  switch (operation) {
    case 'increment':
      newStock = currentStock + amount;
      break;
    case 'decrement':
      newStock = currentStock - amount;
      if (newStock < MIN_STOCK_LEVEL) {
        return {
          error: `Decrement of ${amount} would result in negative stock (current stock: ${currentStock}).`,
          statusCode: 422,
        };
      }
      break;
    case 'set':
      newStock = amount;
      break;
    default:
      return {
        error: `Invalid operation. Supported operations: ${VALID_OPERATIONS.join(', ')}.`,
        statusCode: 400,
      };
  }

  return { newStock };
}

/**
 * PATCH /api/items/:id/stock
 *
 * Update the stock level of an inventory item.
 *
 * Request body:
 *   { "operation": "increment" | "decrement" | "set", "amount": <non-negative integer> }
 *
 * Responses:
 *   200 - Updated successfully
 *   400 - Validation error
 *   404 - Item not found
 *   422 - Operation would result in negative stock
 */
app.patch('/api/items/:id/stock', (req, res) => {
  const { id } = req.params;
  const { operation, amount } = req.body || {};

  // 1. Item existence check
  const item = inventory[id];
  if (!item) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Inventory item with id '${id}' was not found.`,
    });
  }

  // 2. Validate operation
  if (!operation || !VALID_OPERATIONS.includes(operation)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: `'operation' must be one of: ${VALID_OPERATIONS.join(', ')}.`,
    });
  }

  // 3. Validate amount
  if (amount === undefined || amount === null) {
    return res.status(400).json({
      error: 'Bad Request',
      message: "'amount' is required.",
    });
  }

  if (!isNonNegativeInteger(amount)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: "'amount' must be a non-negative integer.",
    });
  }

  // 4. Compute new stock level
  const result = computeNewStock(item.stock, operation, amount);

  if (result.error) {
    return res.status(result.statusCode).json({
      error: result.statusCode === 422 ? 'Unprocessable Entity' : 'Bad Request',
      message: result.error,
    });
  }

  // 5. Persist and respond
  const previousStock = item.stock;
  item.stock = result.newStock;

  return res.status(200).json({
    message: 'Stock level updated successfully.',
    item: { ...item },
    previousStock,
    newStock: item.stock,
    operation,
    amount,
  });
});

/**
 * GET /api/items
 * List all inventory items (utility endpoint).
 */
app.get('/api/items', (req, res) => {
  return res.status(200).json(Object.values(inventory).map((item) => ({ ...item })));
});

// 404 fallback for unmatched routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', message: 'Route not found.' });
});

const server = app.listen(PORT, () => {
  console.log(`Inventory API server running on port ${PORT}`);
});

module.exports = { app, server };
