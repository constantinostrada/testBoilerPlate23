'use strict';

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON request bodies
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

// Mount inventory API routes
const itemsRouter = require('./src/api/items');
app.use('/api/items', itemsRouter);

// Fallback: serve index.html for any non-API GET
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Only start listening when run directly (not when required in tests)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Inventory API server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
