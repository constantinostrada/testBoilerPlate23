from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field, validator


class StatusEnum(str, Enum):
    disponible = "Disponible"
    en_uso = "En Uso"
    danado = "Dañado"


class InventoryItemCreate(BaseModel):
    itemName: str = Field(..., min_length=1, description="Name of the inventory item")
    category: str = Field(..., min_length=1, description="Category of the item")
    sku: str = Field(..., min_length=1, description="Unique SKU identifier, e.g. LAP-001")
    stock: int = Field(..., description="Current stock quantity (must be >= 0)")
    status: Optional[StatusEnum] = Field(default=StatusEnum.disponible, description="Item status")

    @validator("stock")
    def stock_must_be_non_negative(cls, v):
        if v < 0:
            raise ValueError("stock must be >= 0")
        return v

    class Config:
        schema_extra = {
            "example": {
                "itemName": "Laptop Dell",
                "category": "Electronics",
                "sku": "LAP-001",
                "stock": 10,
                "status": "Disponible"
            }
        }


class InventoryItemResponse(BaseModel):
    id: int
    itemName: str
    category: str
    sku: str
    stock: int
    status: StatusEnum

    class Config:
        orm_mode = True
