const express = require('express');
const app = express();
const inventoryRouter = require('./routes/inventory');

app.use(express.json());

// Mount inventory routes
app.use('/api/inventory', inventoryRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Inventory API server running on port ${PORT}`);
});

module.exports = app;
