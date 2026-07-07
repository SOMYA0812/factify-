"""
Bookmarks route – in-memory store.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List

router = APIRouter()

_bookmarks: List[dict] = []


class Bookmark(BaseModel):
    id:         str
    text:       str
    verdict:    str
    confidence: float
    analysed_at: str
    note:       str = ""


@router.get("/bookmarks", response_model=List[dict])
async def get_bookmarks():
    return _bookmarks


@router.post("/bookmarks")
async def add_bookmark(bm: Bookmark):
    if any(b["id"] == bm.id for b in _bookmarks):
        raise HTTPException(status_code=409, detail="Already bookmarked.")
    _bookmarks.insert(0, bm.dict())
    return {"bookmarked": True}


@router.delete("/bookmarks/{item_id}")
async def remove_bookmark(item_id: str):
    global _bookmarks
    before = len(_bookmarks)
    _bookmarks = [b for b in _bookmarks if b["id"] != item_id]
    if len(_bookmarks) == before:
        raise HTTPException(status_code=404, detail="Bookmark not found.")
    return {"removed": item_id}
