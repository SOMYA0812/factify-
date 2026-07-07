"""
History route – in-memory store (swap for a real DB in production).
"""
import datetime
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

_history: List[dict] = []


class HistoryEntry(BaseModel):
    id:         str
    text:       str
    verdict:    str
    confidence: float
    analysed_at: str


@router.get("/history", response_model=List[dict])
async def get_history(verdict: Optional[str] = None):
    if verdict:
        return [h for h in _history if h["verdict"] == verdict.upper()]
    return _history


@router.delete("/history/{item_id}")
async def delete_history(item_id: str):
    global _history
    _history = [h for h in _history if h["id"] != item_id]
    return {"deleted": item_id}


@router.delete("/history")
async def clear_history():
    _history.clear()
    return {"cleared": True}


def append_history(entry: dict):
    """Called by the verify service to persist results."""
    _history.insert(0, entry)
    if len(_history) > 200:
        _history.pop()
