from fastapi import APIRouter
from pydantic import BaseModel
from services.scraper import scrape_url

router = APIRouter()

class URLRequest(BaseModel):
    url: str

@router.post("/ingest")
async def ingest(request: URLRequest):
    text = scrape_url(request.url)
    return {"text": text}
