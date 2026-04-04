/**
 * Tests for POST /api/items endpoint
 * Run with: node tests/items.test.js
 * (requires server to be running: node server.js)
 */

const http = require('http');

const SERVER_PORT = 3000;
let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ ${message}`);
    failed++;
  }
}

function makeRequest(method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port: SERVER_PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (_) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('Running POST /api/items tests...\n');

  // Test 1: Add a valid item with all fields
  console.log('Test 1: Add a valid inventory item (all fields)');
  try {
    const res = await makeRequest('POST', '/api/items', {
      name: 'Widget A',
      quantity: 100,
      price: 9.99,
      description: 'A standard widget',
      category: 'Widgets',
    });
    assert(res.status === 201, 'Returns HTTP 201 Created');
    assert(res.body.success === true, 'Response has success: true');
    assert(res.body.item !== undefined, 'Response includes the created item');
    assert(typeof res.body.item.id === 'number', 'Item has a numeric id');
    assert(res.body.item.name === 'Widget A', 'Item name matches input');
    assert(res.body.item.quantity === 100, 'Item quantity matches input');
    assert(res.body.item.price === 9.99, 'Item price matches input');
    assert(res.body.item.category === 'Widgets', 'Item category matches input');
    assert(typeof res.body.item.createdAt === 'string', 'Item has createdAt timestamp');
    assert(typeof res.body.item.updatedAt === 'string', 'Item has updatedAt timestamp');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 2: Add item with only required fields — check defaults
  console.log('\nTest 2: Add item with only required fields (defaults applied)');
  try {
    const res = await makeRequest('POST', '/api/items', {
      name: 'Widget B',
      quantity: 50,
      price: 4.99,
    });
    assert(res.status === 201, 'Returns HTTP 201 Created');
    assert(res.body.item.category === 'Uncategorized', 'Defaults category to Uncategorized');
    assert(res.body.item.description === '', 'Defaults description to empty string');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 3: Missing required field — name
  console.log('\nTest 3: Reject item missing required field "name"');
  try {
    const res = await makeRequest('POST', '/api/items', { quantity: 10, price: 1.99 });
    assert(res.status === 400, 'Returns HTTP 400 Bad Request');
    assert(res.body.success === false, 'Response has success: false');
    assert(Array.isArray(res.body.details), 'Response includes validation details array');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 4: Missing required field — quantity
  console.log('\nTest 4: Reject item missing required field "quantity"');
  try {
    const res = await makeRequest('POST', '/api/items', { name: 'No Qty Item', price: 1.99 });
    assert(res.status === 400, 'Returns HTTP 400 Bad Request');
    assert(res.body.success === false, 'Response has success: false');
    assert(Array.isArray(res.body.details), 'Response includes validation details array');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 5: Missing required field — price
  console.log('\nTest 5: Reject item missing required field "price"');
  try {
    const res = await makeRequest('POST', '/api/items', { name: 'No Price Item', quantity: 5 });
    assert(res.status === 400, 'Returns HTTP 400 Bad Request');
    assert(res.body.success === false, 'Response has success: false');
    assert(Array.isArray(res.body.details), 'Response includes validation details array');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 6: Negative quantity
  console.log('\nTest 6: Reject item with negative quantity');
  try {
    const res = await makeRequest('POST', '/api/items', { name: 'Bad Qty', quantity: -5, price: 1.99 });
    assert(res.status === 400, 'Returns HTTP 400 Bad Request');
    assert(res.body.success === false, 'Response has success: false');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 7: Float quantity (non-integer)
  console.log('\nTest 7: Reject item with float quantity (must be integer)');
  try {
    const res = await makeRequest('POST', '/api/items', { name: 'Float Qty', quantity: 2.5, price: 1.99 });
    assert(res.status === 400, 'Returns HTTP 400 Bad Request');
    assert(res.body.success === false, 'Response has success: false');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 8: Negative price
  console.log('\nTest 8: Reject item with negative price');
  try {
    const res = await makeRequest('POST', '/api/items', { name: 'Bad Price', quantity: 5, price: -1.99 });
    assert(res.status === 400, 'Returns HTTP 400 Bad Request');
    assert(res.body.success === false, 'Response has success: false');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 9: Empty body returns validation errors
  console.log('\nTest 9: Empty body returns 400 with validation errors');
  try {
    const res = await makeRequest('POST', '/api/items', null);
    assert(res.status === 400, 'Returns HTTP 400 for empty body');
    assert(res.body.success === false, 'Response has success: false');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 10: GET /api/items returns list
  console.log('\nTest 10: GET /api/items returns all items');
  try {
    const res = await makeRequest('GET', '/api/items', null);
    assert(res.status === 200, 'Returns HTTP 200 OK');
    assert(res.body.success === true, 'Response has success: true');
    assert(Array.isArray(res.body.items), 'Response includes items array');
    assert(typeof res.body.count === 'number', 'Response includes count');
    assert(res.body.count >= 2, 'At least 2 items were added in previous tests');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 11: 404 for unknown route
  console.log('\nTest 11: Returns 404 for unknown routes');
  try {
    const res = await makeRequest('POST', '/api/unknown', { name: 'test' });
    assert(res.status === 404, 'Returns HTTP 404 for unknown route');
    assert(res.body.success === false, 'Response has success: false');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  // Test 12: IDs are unique and auto-incrementing
  console.log('\nTest 12: IDs are unique and auto-incrementing');
  try {
    const res1 = await makeRequest('POST', '/api/items', { name: 'Item X', quantity: 1, price: 1.0 });
    const res2 = await makeRequest('POST', '/api/items', { name: 'Item Y', quantity: 2, price: 2.0 });
    assert(res1.status === 201 && res2.status === 201, 'Both items created successfully');
    assert(res1.body.item.id !== res2.body.item.id, 'Items have unique IDs');
    assert(res2.body.item.id === res1.body.item.id + 1, 'IDs are sequential');
  } catch (err) {
    console.error('  ERROR:', err.message);
    failed++;
  }

  console.log(`\n${'='.repeat(40)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Test runner error:', err.message);
  console.error('Make sure the server is running: node server.js');
  process.exit(1);
});
