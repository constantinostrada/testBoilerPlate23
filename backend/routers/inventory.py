from fastapi import APIRouter, HTTPException, status
from backend.models import InventoryItemCreate, InventoryItemResponse
from backend import database

router = APIRouter(
    prefix="/inventory",
    tags=["inventory"],
)


@router.post(
    "",
    response_model=InventoryItemResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a new inventory item",
    description="Creates a new inventory item. Returns 409 if SKU already exists, 400 if stock is negative.",
)
def create_inventory_item(item: InventoryItemCreate):
    """
    Create a new inventory item.

    - **itemName**: Name of the item (required)
    - **category**: Category of the item (required)
    - **sku**: Unique SKU identifier, e.g. 'LAP-001' (required)
    - **stock**: Initial stock quantity, must be >= 0 (required)
    - **status**: Item status; defaults to 'Disponible' if not provided
    """
    # Check for duplicate SKU
    existing = database.get_item_by_sku(item.sku)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"An inventory item with SKU '{item.sku}' already exists.",
        )

    created = database.create_item(
        item_name=item.itemName,
        category=item.category,
        sku=item.sku,
        stock=item.stock,
        status=item.status,
    )

    return created
