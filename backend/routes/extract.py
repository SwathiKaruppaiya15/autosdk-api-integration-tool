from fastapi import APIRouter
from pydantic import BaseModel
from services.extractor import extract_api_schema

router = APIRouter()


class CleanTextRequest(BaseModel):
    clean_text: str 


@router.post("/extract")
async def extract(request: CleanTextRequest):
    return extract_api_schema(request.clean_text)
