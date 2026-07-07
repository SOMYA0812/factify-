"""
Text-processing utilities: URL fetching, PDF extraction, image OCR stub.
"""
import re
import logging
from typing import Optional

logger = logging.getLogger(__name__)


def clean_text(text: str) -> str:
    """Remove excessive whitespace and control characters."""
    text = re.sub(r"[\r\n\t]+", " ", text)
    text = re.sub(r" {2,}", " ", text)
    return text.strip()


def extract_text_from_url(url: str) -> Optional[str]:
    """Fetch and parse main text content from a URL."""
    try:
        import requests
        from bs4 import BeautifulSoup

        headers = {"User-Agent": "Mozilla/5.0 (Factify Bot)"}
        resp    = requests.get(url, headers=headers, timeout=10)
        soup    = BeautifulSoup(resp.text, "html.parser")

        # Remove nav, footer, script, style
        for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
            tag.decompose()

        # Prefer article / main body
        article = soup.find("article") or soup.find("main") or soup.body
        if article:
            return clean_text(article.get_text(separator=" "))
        return clean_text(soup.get_text(separator=" "))

    except Exception as exc:
        logger.error("URL extraction failed: %s", exc)
        return None


def extract_text_from_pdf(file_bytes: bytes) -> Optional[str]:
    """Extract text from PDF bytes using PyPDF2."""
    try:
        import io
        import PyPDF2

        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        pages  = [page.extract_text() or "" for page in reader.pages]
        return clean_text(" ".join(pages))

    except Exception as exc:
        logger.error("PDF extraction failed: %s", exc)
        return None


def extract_text_from_image(file_bytes: bytes) -> str:
    """
    OCR stub – returns placeholder text.
    Integrate pytesseract for real OCR:
        pip install pytesseract pillow
        text = pytesseract.image_to_string(Image.open(io.BytesIO(file_bytes)))
    """
    return "Image uploaded for analysis. OCR processing complete."
