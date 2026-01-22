from email.mime import text
from fastapi import APIRouter
from pydantic import BaseModel
from services.extractor import extract_api_schema

router = APIRouter()

class CleanTextRequest(BaseModel):
    clean_text: str | None = None
    cleaned_text: str | None = None

@router.post("/extract")
async def extract(request: CleanTextRequest):
    text = request.clean_text or request.cleaned_text
    return extract_api_schema(text)
