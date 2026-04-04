'use strict';

const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = __dirname;

const inventoryItems = [
  {
    id: 1,
    name: 'Laptop Pro 14',
    category: 'electronics',
    status: 'available',
    stock: 12,
    price: 1499.99,
    archived: false
  },
  {
    id: 2,
    name: 'Office Chair',
    category: 'furniture',
    status: 'available',
    stock: 4,
    price: 249.5,
    archived: false
  },
  {
    id: 3,
    name: 'Wireless Mouse',
    category: 'electronics',
    status: 'out_of_stock',
    stock: 0,
    price: 39.99,
    archived: false
  },
  {
    id: 4,
    name: 'Notebook Pack',
    category: 'stationery',
    status: 'available',
    stock: 30,
    price: 12.99,
    archived: false
  },
  {
    id: 5,
    name: 'Legacy Monitor',
    category: 'electronics',
    status: 'discontinued',
    stock: 0,
    price: 199.99,
    archived: true
  },
  {
    id: 6,
    name: 'Standing Desk',
    category: 'furniture',
    status: 'reserved',
    stock: 2,
    price: 599.0,
    archived: false
  }
];

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case '.html':
      return 'text/html; charset=utf-8';
    case '.css':
      return 'text/css; charset=utf-8';
    case '.js':
      return 'application/javascript; charset=utf-8';
    case '.json':
      return 'application/json; charset=utf-8';
    case '.svg':
      return 'image/svg+xml';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    default:
      return 'application/octet-stream';
  }
}

function isArchived(item) {
  return item.archived === true;
}

function isPriced(item) {
  return typeof item.price === 'number' && Number.isFinite(item.price);
}

function getStock(item) {
  return typeof item.stock === 'number' && Number.isFinite(item.stock) ? item.stock : 0;
}

function buildInventorySummary(items) {
  const summary = {
    totalActiveItems: 0,
    totalArchivedItems: 0,
    countByCategory: {},
    countByStatus: {},
    lowStockItems: 0,
    totalStockValue: 0
  };

  items.forEach((item) => {
    const archived = isArchived(item);
    const stock = getStock(item);

    if (archived) {
      summary.totalArchivedItems += 1;
    } else {
      summary.totalActiveItems += 1;

      if (typeof item.category === 'string' && item.category.trim()) {
        const category = item.category.trim();
        summary.countByCategory[category] = (summary.countByCategory[category] || 0) + 1;
      }

      if (typeof item.status === 'string' && item.status.trim()) {
        const status = item.status.trim();
        summary.countByStatus[status] = (summary.countByStatus[status] || 0) + 1;
      }

      if (stock < 5) {
        summary.lowStockItems += 1;
      }

      if (isPriced(item)) {
        summary.totalStockValue += item.price * stock;
      }
    }
  });

  summary.totalStockValue = Number(summary.totalStockValue.toFixed(2));

  return summary;
}

function serveStaticFile(req, res, pathname) {
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, requestedPath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        sendJson(res, 404, { error: 'Not Found' });
        return;
      }

      sendJson(res, 500, { error: 'Internal Server Error' });
      return;
    }

    res.writeHead(200, {
      'Content-Type': getContentType(filePath)
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (method === 'GET' && pathname === '/api/inventory/stats/summary') {
    const summary = buildInventorySummary(inventoryItems);
    sendJson(res, 200, summary);
    return;
  }

  if (method === 'GET') {
    serveStaticFile(req, res, pathname);
    return;
  }

  sendJson(res, 405, { error: 'Method Not Allowed' });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
