import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend import database

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_database():
    """Reset in-memory DB before each test."""
    database.reset_db()
    yield
    database.reset_db()


VALID_PAYLOAD = {
    "itemName": "Laptop Dell",
    "category": "Electronics",
    "sku": "LAP-001",
    "stock": 10,
    "status": "Disponible",
}


class TestCreateInventoryItem:

    def test_create_item_returns_201(self):
        response = client.post("/api/inventory", json=VALID_PAYLOAD)
        assert response.status_code == 201

    def test_create_item_returns_created_object(self):
        response = client.post("/api/inventory", json=VALID_PAYLOAD)
        data = response.json()
        assert data["itemName"] == VALID_PAYLOAD["itemName"]
        assert data["category"] == VALID_PAYLOAD["category"]
        assert data["sku"] == VALID_PAYLOAD["sku"]
        assert data["stock"] == VALID_PAYLOAD["stock"]
        assert data["status"] == VALID_PAYLOAD["status"]
        assert "id" in data

    def test_create_item_default_status_disponible(self):
        payload = {
            "itemName": "Mouse",
            "category": "Peripherals",
            "sku": "MOU-001",
            "stock": 5,
        }
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 201
        assert response.json()["status"] == "Disponible"

    def test_duplicate_sku_returns_409(self):
        client.post("/api/inventory", json=VALID_PAYLOAD)
        response = client.post("/api/inventory", json=VALID_PAYLOAD)
        assert response.status_code == 409
        assert "LAP-001" in response.json()["detail"]

    def test_negative_stock_returns_400(self):
        payload = {**VALID_PAYLOAD, "stock": -1}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 422  # Pydantic validation error maps to 422

    def test_missing_required_field_item_name_returns_422(self):
        payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "itemName"}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 422

    def test_missing_required_field_category_returns_422(self):
        payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "category"}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 422

    def test_missing_required_field_sku_returns_422(self):
        payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "sku"}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 422

    def test_missing_required_field_stock_returns_422(self):
        payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "stock"}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 422

    def test_invalid_status_value_returns_422(self):
        payload = {**VALID_PAYLOAD, "status": "InvalidStatus"}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 422

    def test_valid_status_en_uso(self):
        payload = {**VALID_PAYLOAD, "status": "En Uso"}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 201
        assert response.json()["status"] == "En Uso"

    def test_valid_status_danado(self):
        payload = {**VALID_PAYLOAD, "status": "Dañado", "sku": "LAP-002"}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 201
        assert response.json()["status"] == "Dañado"

    def test_zero_stock_is_valid(self):
        payload = {**VALID_PAYLOAD, "stock": 0}
        response = client.post("/api/inventory", json=payload)
        assert response.status_code == 201
        assert response.json()["stock"] == 0
