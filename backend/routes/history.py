from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from services.history_service import history_service

router = APIRouter()


class GenerationRecord(BaseModel):
    id: str
    timestamp: str
    api_schema: dict
    language: str
    url: str
    base_url: str
    endpoint_count: int
    has_auth: bool


@router.get("/history", response_model=List[GenerationRecord])
async def get_generations(limit: int = 20):
    try:
        return history_service.get_history(limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history/{generation_id}", response_model=GenerationRecord)
async def get_generation(generation_id: str):
    generation = history_service.get_generation(generation_id)
    if not generation:
        raise HTTPException(status_code=404, detail="Generation not found")
    return generation


@router.delete("/history/{generation_id}")
async def delete_generation(generation_id: str):
    if not history_service.delete_generation(generation_id):
        raise HTTPException(status_code=404, detail="Generation not found")
    return {"message": "Generation deleted"}


@router.delete("/history")
async def clear_generations():
    history_service.clear_history()
    return {"message": "History cleared"}
