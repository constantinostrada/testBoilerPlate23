from typing import Dict, List, Optional
from backend.models import StatusEnum


# In-memory database simulation
_inventory_db: Dict[str, dict] = {}
_id_counter: int = 0


def get_item_by_sku(sku: str) -> Optional[dict]:
    """Return an inventory item by SKU, or None if not found."""
    return _inventory_db.get(sku)


def create_item(item_name: str, category: str, sku: str, stock: int, status: StatusEnum) -> dict:
    """Insert a new inventory item and return the created object."""
    global _id_counter
    _id_counter += 1
    new_item = {
        "id": _id_counter,
        "itemName": item_name,
        "category": category,
        "sku": sku,
        "stock": stock,
        "status": status,
    }
    _inventory_db[sku] = new_item
    return new_item


def get_all_items() -> List[dict]:
    """Return all inventory items."""
    return list(_inventory_db.values())


def reset_db():
    """Reset the in-memory DB (useful for testing)."""
    global _id_counter
    _inventory_db.clear()
    _id_counter = 0
