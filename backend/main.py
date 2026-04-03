from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import inventory

app = FastAPI(
    title="Inventory API",
    description="API for managing inventory items",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(inventory.router, prefix="/api")


@app.get("/")
def root():
    return {"message": "Inventory API is running"}
