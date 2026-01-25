from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from services.history_service import history_service

router = APIRouter()

class HistoryResponse(BaseModel):
    id: str
    timestamp: str
    api_schema: dict
    language: str
    url: str
    base_url: str
    endpoint_count: int
    has_auth: bool

@router.get("/history", response_model=List[HistoryResponse])
async def get_history(limit: int = 20):
    """Get SDK generation history"""
    try:
        history = history_service.get_history(limit)
        return history
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history/{generation_id}", response_model=HistoryResponse)
async def get_generation(generation_id: str):
    """Get specific generation by ID"""
    generation = history_service.get_generation(generation_id)
    if not generation:
        raise HTTPException(status_code=404, detail="Generation not found")
    return generation

@router.delete("/history/{generation_id}")
async def delete_generation(generation_id: str):
    """Delete generation by ID"""
    success = history_service.delete_generation(generation_id)
    if not success:
        raise HTTPException(status_code=404, detail="Generation not found")
    return {"message": "Generation deleted successfully"}

@router.delete("/history")
async def clear_history():
    """Clear all generation history"""
    history_service.clear_history()
    return {"message": "History cleared successfully"}
