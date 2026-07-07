"""
Verify routes – text, URL, file (image/PDF) fact-checking endpoints.
"""
import logging
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional

from app.services.fact_checker import check_fact
from app.utils.text_processor import (
    extract_text_from_url,
    extract_text_from_pdf,
    extract_text_from_image,
)
from app.models.lstm_model import factify_model

logger = logging.getLogger(__name__)
router = APIRouter()


class TextVerifyRequest(BaseModel):
    text: str
    source_url: Optional[str] = None


class URLVerifyRequest(BaseModel):
    url: str


@router.on_event("startup")
async def startup():
    factify_model.initialise()


# ── POST /api/verify/text ─────────────────────────────────────────────────────
@router.post("/text")
async def verify_text(body: TextVerifyRequest):
    if len(body.text.strip()) < 20:
        raise HTTPException(status_code=422, detail="Text too short (min 20 chars).")
    result = check_fact(body.text, body.source_url)
    return result


# ── POST /api/verify/url ──────────────────────────────────────────────────────
@router.post("/url")
async def verify_url(body: URLVerifyRequest):
    text = extract_text_from_url(body.url)
    if not text:
        raise HTTPException(status_code=400, detail="Could not extract text from URL.")
    result = check_fact(text, source_url=body.url)
    return result


# ── POST /api/verify/file ─────────────────────────────────────────────────────
@router.post("/file")
async def verify_file(file: UploadFile = File(...)):
    content = await file.read()
    ctype   = file.content_type or ""

    if "pdf" in ctype:
        text = extract_text_from_pdf(content)
        if not text:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF.")
    elif ctype.startswith("image/"):
        text = extract_text_from_image(content)
    else:
        raise HTTPException(status_code=415, detail="Unsupported file type. Use PDF or image.")

    result = check_fact(text)
    return result
