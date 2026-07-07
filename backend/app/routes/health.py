"""
Health check route.
"""
from fastapi import APIRouter
from app.models.lstm_model import factify_model

router = APIRouter()


@router.get("/health")
async def health():
    factify_model.initialise()
    return {"status": "ok", "model": "LSTM", "version": "1.0.0"}
