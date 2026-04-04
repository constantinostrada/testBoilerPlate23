/**
 * Inventory API Server
 * Provides REST API endpoints for inventory management
 */

const http = require('http');
const { URL } = require('url');

// Named constants
const PORT = process.env.PORT || 3000;
const MAX_BODY_SIZE = 1024 * 1024; // 1 MB

// In-memory inventory store
const inventory = [];
let nextId = 1;

/**
 * Parse JSON body from incoming request
 * @param {http.IncomingMessage} req
 * @returns {Promise<object>}
 */
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
      if (body.length > MAX_BODY_SIZE) {
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Send a JSON response
 * @param {http.ServerResponse} res
 * @param {number} statusCode
 * @param {object} data
 */
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

/**
 * Validate inventory item payload
 * @param {object} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateItem(data) {
  const errors = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    errors.push('"name" is required and must be a non-empty string');
  }

  if (data.quantity === undefined || data.quantity === null) {
    errors.push('"quantity" is required');
  } else if (!Number.isInteger(data.quantity) || data.quantity < 0) {
    errors.push('"quantity" must be a non-negative integer');
  }

  if (data.price === undefined || data.price === null) {
    errors.push('"price" is required');
  } else if (typeof data.price !== 'number' || isNaN(data.price) || data.price < 0) {
    errors.push('"price" must be a non-negative number');
  }

  if (data.description !== undefined && typeof data.description !== 'string') {
    errors.push('"description" must be a string if provided');
  }

  if (data.category !== undefined && typeof data.category !== 'string') {
    errors.push('"category" must be a string if provided');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * POST /api/items — Add a new inventory item
 */
async function handleAddItem(req, res) {
  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    const status = err.message === 'Request body too large' ? 413 : 400;
    return sendJSON(res, status, { success: false, error: err.message });
  }

  const validation = validateItem(body);
  if (!validation.valid) {
    return sendJSON(res, 400, {
      success: false,
      error: 'Validation failed',
      details: validation.errors,
    });
  }

  const now = new Date().toISOString();
  const newItem = {
    id: nextId++,
    name: body.name.trim(),
    quantity: body.quantity,
    price: body.price,
    description: typeof body.description === 'string' ? body.description.trim() : '',
    category: typeof body.category === 'string' ? body.category.trim() : 'Uncategorized',
    createdAt: now,
    updatedAt: now,
  };

  inventory.push(newItem);

  return sendJSON(res, 201, {
    success: true,
    message: 'Item added successfully',
    item: newItem,
  });
}

/**
 * GET /api/items — List all inventory items
 */
function handleGetItems(req, res) {
  return sendJSON(res, 200, {
    success: true,
    count: inventory.length,
    items: inventory,
  });
}

/**
 * Main request router
 */
async function requestHandler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method.toUpperCase();

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (pathname === '/api/items') {
    if (method === 'POST') return handleAddItem(req, res);
    if (method === 'GET') return handleGetItems(req, res);
  }

  return sendJSON(res, 404, {
    success: false,
    error: `Cannot ${method} ${pathname}`,
  });
}

// Create and start the server
const server = http.createServer(async (req, res) => {
  try {
    await requestHandler(req, res);
  } catch (err) {
    console.error('Unhandled server error:', err);
    sendJSON(res, 500, { success: false, error: 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log(`Inventory API server running on http://localhost:${PORT}`);
  console.log(`  POST http://localhost:${PORT}/api/items  - Add new inventory item`);
  console.log(`  GET  http://localhost:${PORT}/api/items  - List all inventory items`);
});

module.exports = { server, validateItem };
