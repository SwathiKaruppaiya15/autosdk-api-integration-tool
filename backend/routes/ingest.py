from fastapi import APIRouter
from pydantic import BaseModel
from services.scraper import scrape_api_docs

router = APIRouter()

class URLRequest(BaseModel):
    url: str

@router.post("/ingest")
async def ingest(request: URLRequest):
    cleaned_text = scrape_api_docs(request.url)
    return {"text": cleaned_text}