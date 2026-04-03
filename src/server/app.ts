import express, { Request, Response } from 'express';

const app = express();
app.use(express.json());

// Mock Database
interface InventoryItem {
  id: string;
  name: string;
  stock: number;
}

let inventory: InventoryItem[] = [
  { id: '1', name: 'Widget A', stock: 10 },
  { id: '2', name: 'Gadget B', stock: 5 },
];

/**
 * PATCH /api/inventory/{itemId}/stock
 * Updates the stock level of a specific item.
 */
app.patch('/api/inventory/:itemId/stock', (req: Request, res: Response) => {
  const { itemId } = req.params;
  const { operation, amount } = req.body;

  // 1. Basic validation
  if (!operation || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ message: 'Invalid payload. operation ("add"|"subtract") and positive amount are required.' });
  }

  // 2. Find the item
  const item = inventory.find(i => i.id === itemId);
  if (!item) {
    return res.status(404).json({ message: 'Item not found' });
  }

  // 3. Apply operation
  if (operation === 'add') {
    item.stock += amount;
  } else if (operation === 'subtract') {
    if (item.stock < amount) {
      return res.status(400).json({ message: 'Stock insuficiente' });
    }
    item.stock -= amount;
  } else {
    return res.status(400).json({ message: 'Invalid operation. Use "add" or "subtract".' });
  }

  // 4. Persist (in this mock, the item object is updated by reference)
  return res.status(200).json({
    message: 'Stock updated successfully',
    item: item
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});