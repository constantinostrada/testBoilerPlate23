import { Request, Response } from 'express';
import { InventoryService } from './inventory.service';

/**
 * Constant threshold for low stock alerts
 */
const LOW_STOCK_THRESHOLD = 5;

export class AlertsController {
  constructor(private inventoryService: InventoryService) {}

  /**
   * GET /api/inventory/alerts/low-stock
   * Returns items with stock levels below the defined threshold
   */
  async getLowStockAlerts(req: Request, res: Response) {
    try {
      const lowStockItems = await this.inventoryService.findLowStockItems(LOW_STOCK_THRESHOLD);
      
      // Map to simplified response: only itemName, sku, and stock
      const simplifiedItems = lowStockItems.map(item => ({
        itemName: item.itemName,
        sku: item.sku,
        stock: item.stock
      }));

      return res.status(200).json(simplifiedItems);
    } catch (error) {
      console.error('Error fetching low stock alerts:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }
}